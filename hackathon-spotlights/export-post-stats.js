// Turns a Buffer export into the LinkedIn stats log. Two input formats:
// - .json/.txt: list_posts dump (with includeMetrics: true). Overwrites --out.
// - .csv: posts.csv from Buffer's Insights export. Merges into --out, because that file has no
//   image data: known rows keep their format/images, new rows get them blank (fill in by hand).
// Usage: node export-post-stats.js --in=<buffer dump .json/.txt/.csv> --out=../.agents/linkedin-post-stats.csv [--date=YYYY-MM-DD]
// --date is the day of the CSV export (default: today).
// The dump is either the raw list_posts JSON ({edges,pageInfo}) or the MCP wrapper [{type,text}].
const fs = require('fs');
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=').slice(1).join('=');
const inPath = arg('in'), outPath = arg('out');
if (!inPath || !outPath) { console.error('need --in and --out'); process.exit(1); }

// Bold-unicode headlines -> plain ASCII so the log is searchable.
const plain = (s) => s.normalize('NFKC').replace(/\s+/g, ' ').trim();

function category(t) {
  if (/hackathon spotlight #?\d/i.test(t)) return 'weekly-spotlight';
  if (/new hackathons|just got \d+|best picks|hackathons you should|standout hackathons|new online hackathon|hack day events|we have published|we have \d+ new/i.test(t)) return 'roundup';
  if (/followers/i.test(t)) return 'milestone';
  if (/ambassador|online community|joining hackathon hub|teaming up|hackathon hub network/i.test(t)) return 'community';
  return 'event-promo';
}
function scope(t) {
  if (category(t) !== 'roundup') return '';
  // A Europe-wide headline wins over regions or "online" mentioned further down the post.
  if (/^Europe just got|new hackathons in Europe\b/i.test(t)) return 'Europe';
  const m = t.match(/DACH|German|Western Europe|France or UK|Northern Europe|Southern Europe|Central & Eastern Europe|online|Hacktoberfest/i);
  if (!m) return 'Europe';
  const k = m[0].toLowerCase();
  return { german: 'DACH', 'france or uk': 'Western Europe', online: 'Online' }[k] || m[0];
}

const METRICS = ['impressions', 'reach', 'reactions', 'comments', 'shares', 'engagementRate', 'views', 'viewers', 'totalTimeWatched'];
const cols = ['sent_at_utc', 'weekday', 'category', 'roundup_scope', 'format', 'images', ...METRICS, 'headline', 'buffer_post_id', 'metrics_updated_at'];
const esc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

const base = (id, sentAt, text) => {
  const t = plain(text);
  return {
    sent_at_utc: sentAt.slice(0, 16).replace('T', ' '),
    weekday: new Date(sentAt).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'Europe/Paris' }),
    category: category(t),
    roundup_scope: scope(t),
    headline: plain(text.split('\n').find((l) => l.trim()) || '').slice(0, 120),
    buffer_post_id: id,
  };
};

function parseCsv(s) {
  const out = []; let row = [], f = '', q = false;
  s = s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c !== '"') f += c; else if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
    else if (c === '"') q = true;
    else if (c === ',' || c === '\n') { row.push(f); f = ''; if (c === '\n') { out.push(row); row = []; } }
    else f += c;
  }
  if (f || row.length) { row.push(f); out.push(row); }
  const head = out.shift();
  return out.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

function fromDump() {
  let raw = JSON.parse(fs.readFileSync(inPath, 'utf8'));
  if (Array.isArray(raw) && raw[0] && raw[0].text) raw = JSON.parse(raw[0].text);
  return raw.edges.map((e) => e.node || e).filter((p) => p.status === 'sent').map((p) => {
    const assets = p.assets || [];
    const video = assets.some((a) => a.type === 'video');
    const m = Object.fromEntries((p.metrics || []).map((x) => [x.type, x.value]));
    if (m.engagementRate != null) m.engagementRate = m.engagementRate.toFixed(2);
    return {
      ...base(p.id, p.sentAt, p.text),
      format: video ? 'video' : assets.length > 1 ? 'multi-image' : assets.length ? 'image' : 'text',
      images: video ? 0 : assets.length,
      ...m,
      metrics_updated_at: (p.metricsUpdatedAt || '').slice(0, 10),
    };
  });
}

function fromInsightsCsv() {
  const NAMES = { impressions: 'Impressions', reach: 'Reach', reactions: 'Reactions', comments: 'Comments', shares: 'Shares', engagementRate: 'Eng. Rate', views: 'Video Views', viewers: 'Unique Viewers', totalTimeWatched: 'Watch Time (min)' };
  const date = arg('date') || new Date().toISOString().slice(0, 10);
  const log = new Map((fs.existsSync(outPath) ? parseCsv(fs.readFileSync(outPath, 'utf8')) : []).map((r) => [r.buffer_post_id, r]));
  // The Insights export mixes every channel (X posts too).
  for (const p of parseCsv(fs.readFileSync(inPath, 'utf8')).filter((r) => r.Network === 'linkedin' && r['Channel Type'] === 'page')) {
    const old = log.get(p['Post Id']);
    const m = Object.fromEntries(METRICS.map((k) => [k, p[NAMES[k]]]));
    // No refresh date in this export: move the date only when a number changed.
    const same = old && METRICS.every((k) => old[k] === m[k]);
    if (!old) console.log(`new, fill in format/images: ${p['Published At'].slice(0, 10)} ${p['Post Id']}`);
    log.set(p['Post Id'], {
      ...base(p['Post Id'], p['Published At'], p['Post Text']),
      format: old ? old.format : '', images: old ? old.images : '',
      ...m,
      metrics_updated_at: same ? old.metrics_updated_at : date,
    });
  }
  return [...log.values()];
}

const rows = (/\.csv$/i.test(inPath) ? fromInsightsCsv() : fromDump()).sort((a, b) => a.sent_at_utc.localeCompare(b.sent_at_utc));

fs.writeFileSync(outPath, [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n') + '\n');
console.log(`${rows.length} posts -> ${outPath}`);
