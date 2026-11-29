#!/usr/bin/env node
// Renders the weekly-roundup text posts from one data.js, into the folder that holds it:
//   post.md                 full post (hackathon-roundup-format-full rules) + "First comment" section
//   post-compact.md         places/dates/chips only (hackathon-roundup-format-compact, Rule 7)
//   post-compact-single.md  only when post-compact.md > 2,900 UTF-16 units (Rule 9)
//   post-regions.md         region -> country counts (hackathon-roundup-format-regions, Rule 8)
//   first-comment.txt       hackathonhub.eu filter links for Buffer's LinkedIn first comment (<= 1,250 chars)
//
// Usage: node render-posts.js --data=weekly-roundup-YYYY-MM-DD[/<region-slug>]/data.js
// Generic and shared like build-new-roundup.js: never edit it per run. The skills above stay the
// source of truth for the rules; change the rule there first, then mirror it here.
const fs = require('fs'), path = require('path');

const arg = process.argv.find(a => a.startsWith('--data='));
if (!arg) { console.error('usage: node render-posts.js --data=<path to data.js>'); process.exit(1); }
const dataPath = path.resolve(arg.slice(7));
const dir = path.dirname(dataPath);
const { week, regions } = require(dataPath);

const POST_BUDGET = 2900;      // LinkedIn post cap is 3,000 UTF-16 units; keep a margin
const COMMENT_CAP = 1250;      // LinkedIn first-comment cap (Buffer rejects anything longer)
const EOL = '\r\n';            // matches the files already committed in earlier weeks

const bold = s => [...s].map(ch => {
  const c = ch.codePointAt(0);
  if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D5D4 + c - 65);
  if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D5EE + c - 97);
  if (c >= 48 && c <= 57) return String.fromCodePoint(0x1D7EC + c - 48);
  return ch;
}).join('');
const isOnline = code => code === 'online';
const flag = code => isOnline(code) ? '🌐' : [...code.toUpperCase()].map(c => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65)).join('');
const count = r => r.countries.reduce((a, c) => a + c.events.length, 0);
const TOTAL = regions.reduce((a, r) => a + count(r), 0);
const label = regions.length === 1 ? regions[0].name : 'Europe';

// "SINCE 23 NOV 2026" -> "23 Nov 2026" (title) and 2026-11-23 .. 2026-11-29 (filter links)
const m = week.match(/SINCE\s+(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4})/i);
if (!m) throw new Error(`week "${week}" is not in the "SINCE D MON YYYY" form`);
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const sinceDate = new Date(Date.UTC(+m[3], MONTHS.indexOf(m[2].toLowerCase()), +m[1]));
const iso = d => d.toISOString().slice(0, 10);
const addedSince = iso(sinceDate);
const addedUntil = iso(new Date(sinceDate.getTime() + 6 * 864e5));
const sinceLabel = `${+m[1]} ${m[2][0].toUpperCase()}${m[2].slice(1).toLowerCase()} ${m[3]}`;

const title = bold(`${TOTAL} new hackathons in ${label} · published since ${sinceLabel}, 00:00`);
const regionHead = r => `${r.codes.map(flag).join('')} ${bold(r.name)} (${bold(String(count(r)))})`;
const countryHead = c => `${flag(c.code)} ${bold(c.name)}`;
const FOOTER = ['All events + filter: link in the first comment 👇', '', '#hackathon #innovation #startups #students'];

const chips = e => [e.price && `💰 ${e.price}`, ...(e.perks || [])].filter(Boolean);
const fullLine = e => [e.loc, e.date, ...chips(e), ...(e.tags || [])].join(' · ');
const compactLine = e => [e.loc, e.date, ...chips(e)].join(' · ');

// keep(e) decides which events appear (post-compact-single cuts the tail); headers only show if
// at least one of their events made it in, and region counts always stay the true weekly totals.
function body(nameFn, lineFn, keep = () => true) {
  const out = [];
  for (const r of regions) {
    if (!r.countries.some(c => c.events.some(keep))) continue;
    out.push(regionHead(r), '');
    for (const c of r.countries) {
      const ev = c.events.filter(keep);
      if (!ev.length) continue;
      if (!isOnline(c.code)) out.push(countryHead(c)); // the Online block has no country sub-header
      ev.forEach((e, i) => { if (i) out.push(''); out.push(`• ${nameFn(e.name)}`, lineFn(e)); });
      out.push('');
    }
  }
  return out;
}
const join = lines => lines.join(EOL) + EOL;
const write = (f, text) => { fs.writeFileSync(path.join(dir, f), text); return text; };

// ---- first comment: master link, then one link per region (multi-region) or per country (single region)
const link = codes => `https://hackathonhub.eu/events?addedSince=${addedSince}&addedUntil=${addedUntil}` +
  (codes && codes.length ? `&country=${codes.map(c => c.toUpperCase()).join('%2C')}` : '');
const real = codes => codes.filter(c => !isOnline(c));
function firstComment(level) {
  const lines = [`All new events: ${link()}`];
  if (level === 'master') return lines;
  if (regions.length > 1 || level === 'regions') {
    for (const r of regions) if (real(r.codes).length) lines.push(`${r.name}: ${link(real(r.codes))}`);
  } else {
    const r = regions[0];
    if (real(r.codes).length > 1) lines.push(`${r.name}: ${link(real(r.codes))}`);
    for (const c of r.countries) if (!isOnline(c.code)) lines.push(`${c.name}: ${link([c.code])}`);
  }
  return lines;
}
let comment = null;
for (const level of ['detailed', 'regions', 'master']) {
  comment = firstComment(level).join('\n');
  if (comment.length <= COMMENT_CAP) break;
}
write('first-comment.txt', comment.replace(/\n/g, EOL));

// ---- post.md (full), with the human-readable first-comment record below the hashtags
write('post.md', join([title, '', ...body(bold, fullLine), ...FOOTER, '', '---', '',
  'First comment (paste in Buffer, not part of the post):', ...comment.split('\n')]));

// ---- post-compact.md (+ post-compact-single.md when over budget)
const plain = s => s;
const compact = write('post-compact.md', join([title, '', ...body(plain, compactLine), ...FOOTER]));
const report = [`post-compact.md: ${compact.length} UTF-16 units`];
const single = path.join(dir, 'post-compact-single.md');
if (compact.length > POST_BUDGET) {
  const all = regions.flatMap(r => r.countries.flatMap(c => c.events));
  const build = kept => join([title, '', ...body(plain, compactLine, e => kept.has(e)),
    `${bold(`+${TOTAL - kept.size} more hackathons`)} in the carousel.`, '', ...FOOTER]);
  const kept = new Set();
  for (const e of all) { kept.add(e); if (build(kept).length > POST_BUDGET) { kept.delete(e); break; } }
  const t = write('post-compact-single.md', build(kept));
  if (t.length > 3000) throw new Error(`post-compact-single.md is ${t.length} units, over LinkedIn's 3,000`);
  report.push(`post-compact-single.md: ${kept.size} of ${TOTAL} events, ${t.length} UTF-16 units`);
} else if (fs.existsSync(single)) {
  fs.unlinkSync(single); // stale from an earlier, longer render of this same data.js
}

// ---- post-regions.md
const reg = [title, ''];
regions.forEach((r, i) => {
  if (i) reg.push('');
  reg.push(regionHead(r));
  if (!r.codes.every(isOnline))
    r.countries.forEach(c => reg.push(`${flag(c.code)} ${bold(c.name)} (${bold(String(c.events.length))})`));
});
write('post-regions.md', join(reg));

report.push(`first-comment.txt: ${comment.length} chars`, `done: ${TOTAL} events, ${regions.length} region(s) -> ${dir}`);
console.log(report.join('\n'));
