// Turns a Buffer list_posts dump (with includeMetrics: true) into the LinkedIn stats log.
// Usage: node export-post-stats.js --in=<buffer dump .json/.txt> --out=../.agents/linkedin-post-stats.csv
// The dump is either the raw list_posts JSON ({edges,pageInfo}) or the MCP wrapper [{type,text}].
const fs = require('fs');
const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=').slice(1).join('=');
const inPath = arg('in'), outPath = arg('out');
if (!inPath || !outPath) { console.error('need --in and --out'); process.exit(1); }

let raw = JSON.parse(fs.readFileSync(inPath, 'utf8'));
if (Array.isArray(raw) && raw[0] && raw[0].text) raw = JSON.parse(raw[0].text);
const posts = raw.edges.map((e) => e.node || e).filter((p) => p.status === 'sent');

// Bold-unicode headlines -> plain ASCII so the log is searchable.
const plain = (s) => s.normalize('NFKC').replace(/\s+/g, ' ').trim();

function category(t) {
  if (/weekly hackathon spotlight/i.test(t)) return 'weekly-spotlight';
  if (/new hackathons|just got \d+|best picks|hackathons you should|standout hackathons|new online hackathon|hack day events|we have published|we have \d+ new/i.test(t)) return 'roundup';
  if (/followers/i.test(t)) return 'milestone';
  if (/ambassador|online community|joining hackathon hub|teaming up|hackathon hub network/i.test(t)) return 'community';
  return 'event-promo';
}
function scope(t) {
  if (category(t) !== 'roundup') return '';
  const m = t.match(/DACH|German|Western Europe|France or UK|Northern Europe|Southern Europe|Central & Eastern Europe|online|Hacktoberfest/i);
  if (!m) return 'Europe';
  const k = m[0].toLowerCase();
  return { german: 'DACH', 'france or uk': 'Western Europe', online: 'Online' }[k] || m[0];
}

const METRICS = ['impressions', 'reach', 'reactions', 'comments', 'shares', 'engagementRate', 'views', 'viewers', 'totalTimeWatched'];
const cols = ['sent_at_utc', 'weekday', 'category', 'roundup_scope', 'format', 'images', ...METRICS, 'headline', 'buffer_post_id', 'metrics_updated_at'];
const esc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

const rows = posts
  .sort((a, b) => a.sentAt.localeCompare(b.sentAt))
  .map((p) => {
    const t = plain(p.text);
    const headline = plain(p.text.split('\n').find((l) => l.trim()) || '').slice(0, 120);
    const assets = p.assets || [];
    const video = assets.some((a) => a.type === 'video');
    const m = Object.fromEntries((p.metrics || []).map((x) => [x.type, x.value]));
    if (m.engagementRate != null) m.engagementRate = m.engagementRate.toFixed(2);
    return {
      sent_at_utc: p.sentAt.slice(0, 16).replace('T', ' '),
      weekday: new Date(p.sentAt).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'Europe/Paris' }),
      category: category(t),
      roundup_scope: scope(t),
      format: video ? 'video' : assets.length > 1 ? 'multi-image' : assets.length ? 'image' : 'text',
      images: video ? 0 : assets.length,
      ...m,
      headline,
      buffer_post_id: p.id,
      metrics_updated_at: (p.metricsUpdatedAt || '').slice(0, 10),
    };
  });

fs.writeFileSync(outPath, [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n') + '\n');
console.log(`${rows.length} posts -> ${outPath}`);
