const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const out = {};
  for (const a of argv) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

function regionLabel(regions) {
  return regions.length === 1 ? regions[0].name : 'Europe';
}

// True for a region made up of one pseudo-"country" that isn't a real place
// (currently just the Online/Remote block, code "online" -- see FLAGS.online,
// the one hand-drawn non-flag pictogram). The cover slide phrases its
// headline/subline differently for this case: no "N countries" claim, since
// there are none.
function isNonCountryRegion(regions) {
  return regions.length === 1 && regions[0].countries.length === 1 && regions[0].countries[0].code === 'online';
}

// A themed multi-region post (e.g. "NASA Space Apps Challenge", "Hacktoberfest
// Hack Day") replaces the generic "hackathons" word in the cover headline with
// "<theme> events", matching the wording pattern the text-post skills' title
// line already uses for the same case.
function headlineWords(theme) {
  return theme ? `${theme} events` : 'hackathons';
}

const escNode = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// data.js holds long-form tags verbatim from the raw source (the shared
// representation the text-post skills also consume); the carousel is the
// only consumer that needs the short form, so the mapping is applied here at
// render time rather than baked into data.js. Add a row when a new tag
// appears in a raw paste with no entry here yet.
const LONG_TO_SHORT_TAGS = {
  'Artificial Intelligence (AI)': 'AI',
  'Developer Tools / DX': 'Dev Tools',
  'Internet of Things (IoT)': 'IoT',
  'Data Science & Analytics': 'Data Science',
  'Robotics & Autonomous Systems': 'Robotics',
  'HealthTech / Digital Health': 'HealthTech',
  'Industry 4.0 / Smart Manufacturing': 'Industry 4.0',
  'API & Platform Engineering': 'API & Platform Eng',
  'DevOps & Cloud Computing': 'DevOps & Cloud',
  'SpaceTech / Aerospace': 'SpaceTech',
  'NeuroTech / Neuroinformatics': 'NeuroTech',
  'Accessibility & Assistive Tech': 'Accessibility',
  'GovTech / Public Sector': 'GovTech',
  'MarTech / AdTech': 'MarTech',
  'Mobility & Transportation': 'Mobility',
  'Digital Identity & Privacy': 'Digital Identity',
  'Gaming & Game Development': 'Gaming',
  'Life Sciences & Biotechnology': 'Life Sciences',
  'Hardware & Embedded Systems': 'Hardware',
  'HCI / UX Innovation': 'HCI',
  'Supply Chain & Logistics': 'Supply Chain',
  'LegalTech / Legal AI': 'LegalTech',
  'Women in Tech / Diversity': 'Women in Tech',
  'Retail & E-Commerce': 'Retail',
  'EdTech / Education Technology': 'EdTech',
};

function shortTag(tag) {
  return LONG_TO_SHORT_TAGS[tag] || tag;
}

function bareLen(s) {
  return s.replace(/[^A-Za-z]/g, '').length;
}

// Heuristic bucket, not a pixel-perfect fit -- glance at the published
// artifact to confirm the headline still fits on one/two lines as intended.
function headlineFontSize(label) {
  const n = bareLen(label);
  if (n <= 6) return 112;
  if (n <= 12) return 104;
  if (n <= 20) return 100;
  return 92;
}
function headlineLabelHtml(label) {
  if (bareLen(label) <= 12) return escNode(label);
  const idx = label.lastIndexOf(' ');
  if (idx === -1) return escNode(label);
  return `${escNode(label.slice(0, idx))}<br>${escNode(label.slice(idx + 1))}`;
}
function joinWithAnd(list) {
  if (list.length === 0) return '';
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
}
function sinceDateFromWeek(week) {
  const m = week.match(/SINCE\s+(\d{1,2})\s+([A-Za-z]+)/i);
  if (!m) return week;
  const month = m[2][0].toUpperCase() + m[2].slice(1, 3).toLowerCase();
  return `${m[1]} ${month}`;
}
function buildExtraFlagsScript(extraFlags, baseDir) {
  return Object.entries(extraFlags).map(([code, svgPath]) => {
    const resolved = path.isAbsolute(svgPath) ? svgPath : path.join(baseDir, svgPath);
    const svg = fs.readFileSync(resolved, 'utf-8');
    const b64 = Buffer.from(svg, 'utf-8').toString('base64');
    return `FLAGS.${code} = '<image x="0" y="0" width="3" height="2" preserveAspectRatio="none" href="data:image/svg+xml;base64,${b64}"/>';`;
  }).join('\n');
}

function extractLayoutParts(src) {
  const lines = src.split('\n');

  // Extract the card CSS block (".card{...}" through ".foot-mono{...}")
  const cssStart = lines.findIndex(l => l.includes('/* ---- shared card'));
  const cssEnd = lines.findIndex(l => l.includes('.foot-mono{'));
  const cardCss = lines.slice(cssStart, cssEnd + 1).join('\n');

  // Extract logo line (the brand() function line with <img class="logo" ...)
  const logoLineIdx = lines.findIndex(l => l.includes('<img class="logo"'));
  const logoLine = lines[logoLineIdx];

  // Extract FLAGS object line
  const flagsLineIdx = lines.findIndex(l => l.startsWith('const FLAGS ='));
  const flagsLine = lines[flagsLineIdx];

  return { cardCss, logoLine, flagsLine };
}

function buildRoundupHtml({ regions, week, period = 'this week', theme = null, single = null, cover = 'square', extraFlags = {}, layoutsHtml, baseDir }) {
  const REGIONS = regions;
  const WEEK = week;
  const LABEL = regionLabel(REGIONS);

  const SINCE_DATE = sinceDateFromWeek(WEEK);
  // "online" is a pseudo-country (the Online/Remote block): never count or list it as a country,
  // unless it's the only thing in the data (online-only run), so the list is never empty.
  const ALL_COUNTRIES = REGIONS.flatMap(r => r.countries);
  const REAL_COUNTRIES = ALL_COUNTRIES.filter(c => c.code !== 'online');
  const COUNTRY_LIST = joinWithAnd((REAL_COUNTRIES.length ? REAL_COUNTRIES : ALL_COUNTRIES).map(c => c.name));
  const NON_COUNTRY = isNonCountryRegion(REGIONS);
  const NON_COUNTRY_WORD = NON_COUNTRY ? REGIONS[0].countries[0].name : '';
  const DISPLAY_LABEL = NON_COUNTRY ? NON_COUNTRY_WORD : LABEL;
  const HEADLINE_SIZE = headlineFontSize(NON_COUNTRY ? NON_COUNTRY_WORD : (theme || DISPLAY_LABEL));
  const PLACE = NON_COUNTRY ? NON_COUNTRY_WORD.toLowerCase() : `in ${DISPLAY_LABEL}`;
  const TITLE_PLACE = NON_COUNTRY ? NON_COUNTRY_WORD : `in ${DISPLAY_LABEL}`;
  const HEADLINE_LABEL_HTML = headlineLabelHtml(LABEL);
  const HEADLINE_HTML = NON_COUNTRY
    ? `<span style="color:#1e96f0">\${TOTAL}</span> new ${escNode(NON_COUNTRY_WORD)} hackathons<br><span style="color:#1e96f0">${escNode(period)}</span>`
    : `<span style="color:#1e96f0">\${TOTAL}</span> new ${escNode(headlineWords(theme))}<br>in ${HEADLINE_LABEL_HTML} <span style="color:#1e96f0">${escNode(period)}</span>`;
  // Portrait cover (--cover=portrait): 1350x2025 (2:3), the shape of LinkedIn's big left tile in a
  // multi-image post, so the cover is never cropped. Headline gets more lines and a bigger size.
  const PORTRAIT_HEADLINE_SIZE = Math.round(HEADLINE_SIZE * (bareLen(NON_COUNTRY ? NON_COUNTRY_WORD : LABEL) <= 12 ? 1.4 : 1.15));
  const PORTRAIT_HEADLINE_HTML = NON_COUNTRY
    ? HEADLINE_HTML
    : `<span style="color:#1e96f0">\${TOTAL}</span> new<br>${escNode(headlineWords(theme))}<br>in ${HEADLINE_LABEL_HTML}<br><span style="color:#1e96f0">${escNode(period)}</span>`;
  const SUBLINE_HTML = NON_COUNTRY
    ? `Swipe through the cards →`
    : (REAL_COUNTRIES.length <= 4
      ? `Across ${escNode(COUNTRY_LIST)}.<br>Swipe for the full list →`
      : `Across \${NCOUNTRIES} countries in ${escNode(LABEL)}.<br>Swipe for the full list →`);

  const extraFlagsScript = buildExtraFlagsScript(extraFlags, baseDir);
  const { cardCss, logoLine, flagsLine } = extractLayoutParts(layoutsHtml);

  const out = `<title>New Hackathons ${TITLE_PLACE}: Weekly Roundup</title>
<meta name="description" content="Carousel graphic: new hackathons published ${PLACE} since ${SINCE_DATE}, in the Hackathon Spotlight visual language.">
<style>
  :root{
    --page-bg:#f3f4f7; --page-panel:#ffffff; --ink:#1b1d21; --ink-soft:#565a63;
    --hair:#e2e4ea; --accent:#0f7bd4;
  }
  @media (prefers-color-scheme:dark){
    :root:not([data-theme="light"]){
      --page-bg:#0e1013; --page-panel:#16191e; --ink:#e7e8ec; --ink-soft:#9aa0aa;
      --hair:#262a31; --accent:#3a9ae0;
    }
  }
  :root[data-theme="dark"]{
    --page-bg:#0e1013; --page-panel:#16191e; --ink:#e7e8ec; --ink-soft:#9aa0aa;
    --hair:#262a31; --accent:#3a9ae0;
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--page-bg);color:var(--ink);
    font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}
  .wrap{max-width:1180px;margin:0 auto;padding:40px 24px 100px}
  header.intro h1{font-size:26px;font-weight:800;letter-spacing:-.02em;margin:0 0 8px}
  header.intro p{margin:0;max-width:60ch;color:var(--ink-soft);font-size:15px;line-height:1.55}
  .controls{position:sticky;top:0;z-index:20;display:flex;gap:8px;flex-wrap:wrap;align-items:center;
    background:var(--page-bg);padding:14px 0;margin:22px 0 6px;border-bottom:1px solid var(--hair)}
  .controls button{font:600 13px/1 'Inter',sans-serif;color:var(--ink);background:var(--page-panel);
    border:1px solid var(--hair);border-radius:7px;padding:9px 13px;cursor:pointer}
  .controls button.on{background:var(--accent);border-color:var(--accent);color:#fff}
  .controls .sep{flex:1}
  .controls .note{font-size:12px;color:var(--ink-soft)}
  section.variant{margin-top:40px}
  .variant h2{font-size:15px;font-weight:700;margin:0 0 4px;display:flex;align-items:baseline;gap:10px}
  .variant h2 span{font:600 11px/1 'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;
    color:#fff;background:var(--accent);padding:4px 7px;border-radius:5px}
  .variant .desc{margin:0 0 16px;color:var(--ink-soft);font-size:13.5px;line-height:1.5;max-width:70ch}
  .stage{overflow:auto;border:1px solid var(--hair);border-radius:12px;background:
    repeating-conic-gradient(#0000 0% 25%, color-mix(in srgb,var(--hair) 45%, transparent) 0% 50%) 0 0/22px 22px;
    padding:22px}
  .slides{display:flex;gap:22px;align-items:flex-start;width:max-content}
  .scaler{zoom:var(--z,.42)}
  @supports not (zoom:1){.scaler{transform:scale(var(--z,.42));transform-origin:top left}}

  ${cardCss}
</style>

<div class="wrap">
  <header class="intro">
    <h1>New hackathons ${NON_COUNTRY ? NON_COUNTRY_WORD : `in ${DISPLAY_LABEL}`}: weekly roundup</h1>
    <p>Cover + region slides in the Hackathon Spotlight visual language (Option A carousel), covering
    hackathons published since ${SINCE_DATE} across ${COUNTRY_LIST}.</p>
  </header>

  <div class="controls">
    <button data-z=".30" class="on">Fit</button>
    <button data-z=".5">50%</button>
    <button data-z="1">100%</button>
    <span class="sep"></span>
    <button id="theme">Toggle page theme</button>
    <span class="note">Cards are intentionally dark (they're image assets).</span>
  </div>

  <section class="variant">
    <h2><span>Option A</span> Carousel: one slide per region</h2>
    <p class="desc">${cover === 'portrait' ? 'Portrait 1350×2025 cover (2:3, shown uncropped as the first image of a LinkedIn multi-image post) + 1350×1350 region slides.' : 'Cover + region slides, each a native 1350×1350 LinkedIn square.'}</p>
    <div class="stage"><div class="slides" id="slidesA"></div></div>
  </section>
</div>

<script>
const REGIONS = ${JSON.stringify(REGIONS)};
const WEEK = ${JSON.stringify(WEEK)};
const LABEL = ${JSON.stringify(LABEL)};
const NON_COUNTRY = ${JSON.stringify(NON_COUNTRY)};
const NON_COUNTRY_WORD = ${JSON.stringify(NON_COUNTRY_WORD)};
const SHORT_TAGS = ${JSON.stringify(LONG_TO_SHORT_TAGS)};
const COVER = ${JSON.stringify(cover)};
const TOTAL = REGIONS.reduce((n,r)=>n+r.countries.reduce((m,c)=>m+c.events.length,0),0);
const NCOUNTRIES = REGIONS.reduce((n,r)=>n+r.countries.filter(c=>c.code!=='online').length,0);
const NREGIONS = REGIONS.length;

const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const deco = \`<div class="grain"></div><div class="stars"></div>\`;
${flagsLine}
FLAGS.online = '<rect width="3" height="2" fill="#0f2942"/><circle cx="1.5" cy="1" r="0.75" fill="none" stroke="#8ad4ff" stroke-width="0.06"/><ellipse cx="1.5" cy="1" rx="0.3" ry="0.75" fill="none" stroke="#8ad4ff" stroke-width="0.05"/><line x1="0.75" y1="1" x2="2.25" y2="1" stroke="#8ad4ff" stroke-width="0.05"/>';
${extraFlagsScript}
function flag(code,h){const w=(h*1.5).toFixed(1);return \`<svg viewBox="0 0 3 2" width="\${w}" height="\${h}" preserveAspectRatio="none" style="border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.22);display:inline-block;vertical-align:middle">\${FLAGS[code]||''}</svg>\`;}
function flagRow(codes,h){return \`<span style="display:inline-flex;gap:6px;vertical-align:middle">\`+codes.map(c=>flag(c,h)).join('')+\`</span>\`;}
function regionDisplayName(r){return (r.countries.length===1 && r.countries[0].code==='online') ? r.countries[0].name : r.name;}

function brand(right){
  return \`<div class="brand">
${logoLine}
    <div class="kicker">\${right}</div>
  </div>\`;
}
function priceTag(price){
  if(!price) return "";
  return \`<span class="tag" style="font-size:17px;padding:4px 10px;color:#ffd76a;border-color:rgba(255,215,106,.35);background:rgba(255,215,106,.06)">💰 \${esc(price)}</span>\`;
}
function perkTag(perk){
  return \`<span class="tag" style="font-size:17px;padding:4px 10px;color:#9ad9ff;border-color:rgba(154,217,255,.35);background:rgba(154,217,255,.06)">\${esc(perk)}</span>\`;
}
function tags(list, sz, price, perks){
  const items = [];
  if(price) items.push(priceTag(price));
  (perks||[]).forEach(p=>items.push(perkTag(p)));
  (list||[]).forEach(t=>items.push(\`<span class="tag" style="font-size:\${sz}px;padding:\${sz<14?'3px 8px':'4px 10px'}">\${esc(SHORT_TAGS[t]||t)}</span>\`));
  if(!items.length) return "";
  return \`<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">\${items.join("")}</div>\`;
}

/* ---------- Option A : carousel ---------- */
function slideCoverPortrait(){
  const rows = REGIONS.map(r=>{
    const n = r.countries.reduce((m,c)=>m+c.events.length,0);
    return \`<div style="display:flex;align-items:center;gap:26px;padding:20px 0;border-top:1px solid rgba(255,255,255,.12)">
      <div style="width:240px;flex:none">\${flagRow(r.countries.filter(c=>c.events.length).map(c=>c.code),34)}</div>
      <div style="flex:1;font-size:38px;font-weight:700;line-height:1.15">\${esc(regionDisplayName(r))}</div>
      <div style="font-size:38px;font-weight:800;color:#1e96f0;font-variant-numeric:tabular-nums">\${n}</div></div>\`;
  }).join("");
  return \`<div class="card" style="height:2025px;padding:100px 96px">\${deco}<div class="inner">
    \${brand(\`NEW HACKATHONS · ${DISPLAY_LABEL.toUpperCase()}\`)}
    <div style="margin-top:110px">
      <div class="foot-mono" style="font-size:26px">PUBLISHED · \${WEEK}</div>
      <div style="font-size:${PORTRAIT_HEADLINE_SIZE}px;line-height:1.0;font-weight:900;letter-spacing:-.03em;margin:24px 0 0">${PORTRAIT_HEADLINE_HTML}</div>
      <div style="font-size:36px;font-weight:600;color:#c7cad0;margin-top:40px;line-height:1.4">
        ${SUBLINE_HTML}</div>
    </div>
    <div style="flex:1"></div>
    <div style="border-bottom:1px solid rgba(255,255,255,.12)">\${rows}</div>
    <div class="foot-mono" style="font-size:20px;margin-top:40px">→ ALL EVENTS + FILTER · LINK IN COMMENTS</div>
  </div></div>\`;
}
function slideCover(){
  if (COVER === 'portrait') return slideCoverPortrait();
  return \`<div class="card" style="height:1350px;padding:92px 96px">\${deco}<div class="inner">
    \${brand(\`NEW HACKATHONS · ${DISPLAY_LABEL.toUpperCase()}\`)}
    <div style="flex:1;display:flex;flex-direction:column;justify-content:center">
      <div class="foot-mono" style="font-size:22px">PUBLISHED · \${WEEK}</div>
      <div style="font-size:${HEADLINE_SIZE}px;line-height:1.0;font-weight:900;letter-spacing:-.03em;margin:18px 0 0">${HEADLINE_HTML}</div>
      <div style="font-size:30px;font-weight:600;color:#c7cad0;margin-top:34px;max-width:900px;line-height:1.4">
        ${SUBLINE_HTML}</div>
    </div>
    <div style="display:flex;gap:34px;flex-wrap:wrap">
      \${REGIONS.map(r=>\`<div><div style="font-size:34px">\${flagRow(r.countries.filter(c=>c.events.length).map(c=>c.code),30)}</div>
        <div style="font-size:24px;font-weight:700;margin-top:6px">\${esc(regionDisplayName(r))}</div>
        <div class="foot-mono" style="font-size:16px;margin-top:2px">\${(x=>x+(x===1?" event":" events"))(r.countries.reduce((m,c)=>m+c.events.length,0))}</div></div>\`).join("")}
    </div>
    <div class="foot-mono" style="font-size:16px;margin-top:40px">→ ALL EVENTS + FILTER · LINK IN COMMENTS</div>
  </div></div>\`;
}
const PAGE_BUDGET = 5, HEADER_COST = 0.5; // event = 1 unit; a country header costs HEADER_COST

function regionPages(r){
  const pages = [];
  let cur = [], used = 0, curCode = null;
  r.countries.forEach(c=>{
    c.events.forEach((e, ei)=>{
      const cost = 1 + (curCode !== c.code ? HEADER_COST : 0);
      if(used > 0 && used + cost > PAGE_BUDGET){ pages.push(cur); cur = []; used = 0; curCode = null; }
      if(curCode !== c.code){
        cur.push({ code:c.code, name:c.name, cont: ei > 0, events:[] });
        curCode = c.code;
        used += HEADER_COST;
      }
      cur[cur.length-1].events.push(e);
      used += 1;
    });
  });
  if(cur.length) pages.push(cur);
  return pages;
}

function slideRegionPage(r, regionNo, chunk, pageNo, pageCount){
  const n = r.countries.reduce((m,c)=>m+c.events.length,0);
  const body = chunk.map(c=>\`
    <div style="margin-top:26px">
      <div style="display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.14)">
        \${flag(c.code,30)}
        <span style="font-size:26px;font-weight:800;letter-spacing:.01em">\${esc(c.name)}\${c.cont?\` <span style="color:#8a8f98;font-weight:600;font-size:20px">cont.</span>\`:""}</span>
      </div>
      \${c.events.map(e=>\`<div style="padding:18px 0;border-bottom:1px solid rgba(255,255,255,.07)">
        <div class="ev-name" style="font-size:30px">\${esc(e.name)}</div>
        <div class="ev-meta" style="font-size:21px;margin-top:6px">\${esc(e.loc)} · <b>\${esc(e.date)}</b></div>
        \${tags(e.tags,17,e.price,e.perks)}
      </div>\`).join("")}
    </div>\`).join("");
  return \`<div class="card" style="height:1350px;padding:88px 92px">\${deco}<div class="inner">
    \${brand(\`\${WEEK}\`)}
    <div style="margin-top:40px">
      \${NREGIONS>1?\`<div class="foot-mono" style="font-size:20px">REGION \${regionNo} / \${NREGIONS}</div>\`:""}
      <div style="display:flex;align-items:baseline;gap:20px;margin-top:8px">
        <div style="font-size:76px;font-weight:900;letter-spacing:-.03em">\${esc(regionDisplayName(r))}</div>
        <div style="font-size:30px;font-weight:800;color:#1e96f0">\${n} new</div>
      </div>
      \${NON_COUNTRY?"":\`<div class="flags" style="margin-top:12px">\${flagRow(r.codes,26)}</div>\`}
    </div>
    <div class="rbody" style="flex:1;overflow:hidden"><div class="rbody-in">\${body}</div></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:24px">
      <div class="foot-mono" style="font-size:15px">→ ALL EVENTS + FILTER · LINK IN COMMENTS</div>
      \${pageCount>1?\`<div class="foot-mono" style="font-size:15px">\${pageNo}/\${pageCount}</div>\`:""}
    </div>
  </div></div>\`;
}
// Multi-region carousel: the footer counter runs across the whole carousel; single region: per region.
const ALL_PAGES = REGIONS.map(regionPages);
const TOTAL_PAGES = ALL_PAGES.reduce((m,p)=>m+p.length,0);
let pageOffset = 0;
document.getElementById("slidesA").innerHTML =
  \`<div class="scaler">\${slideCover()}</div>\` +
  REGIONS.map((r,i)=>{
    const pages = ALL_PAGES[i];
    const off = NREGIONS>1 ? pageOffset : 0, total = NREGIONS>1 ? TOTAL_PAGES : pages.length;
    pageOffset += pages.length;
    return pages.map((chunk,pi)=>\`<div class="scaler">\${slideRegionPage(r,i+1,chunk,off+pi+1,total)}</div>\`).join("");
  }).join("");

function slugify(name){
  return name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
}
(function(){
  const names = ['00-cover'];
  let counter = 0;
  REGIONS.forEach(r=>{
    const pages = regionPages(r);
    const slug = slugify(r.name);
    pages.forEach((_,pi)=>{
      counter++;
      const nn = String(counter).padStart(2,'0');
      names.push(pages.length>1 ? \`\${nn}-\${slug}-\${pi+1}\` : \`\${nn}-\${slug}\`);
    });
  });
  window.__slideNames = names;
})();

/* ---------- Single-slide mode (small regions: cover + events on one card) ---------- */
const PERIOD = ${JSON.stringify(period)};
function singleHeadline(size){
  const s = TOTAL===1 ? "" : "s";
  const l1 = '<span style="color:#1e96f0">'+TOTAL+'</span> new '+(NON_COUNTRY ? esc(NON_COUNTRY_WORD)+' ' : '')+'hackathon'+s;
  const l2 = (NON_COUNTRY ? '' : 'in '+esc(LABEL)+' ')+'<span style="color:#1e96f0">'+esc(PERIOD)+'</span>';
  return '<div style="font-size:'+size+'px;line-height:1.02;font-weight:900;letter-spacing:-.03em">'+l1+'<br>'+l2+'</div>';
}
function singleFoot(){
  return '<div class="foot-mono" style="font-size:16px;margin-top:24px">→ ALL EVENTS + FILTER · LINK IN COMMENTS</div>';
}
function singleShell(r, headHtml, bodyHtml, pad){
  return '<div class="card" style="height:1350px;padding:'+(pad||'88px 92px')+'">'+deco+'<div class="inner">'
    + brand("NEW HACKATHONS · "+(NON_COUNTRY?NON_COUNTRY_WORD:LABEL).toUpperCase())
    + headHtml
    + '<div class="rbody" style="flex:1;overflow:hidden;display:flex;flex-direction:column;justify-content:center"><div class="rbody-in">'+bodyHtml+'</div></div>'
    + singleFoot()+'</div></div>';
}
function singleFlat(r){ return r.countries.flatMap(c=>c.events.map(e=>Object.assign({code:c.code,cname:c.name},e))); }
// A: headline on top, country-grouped list below (closest to the regular region page)
function slideSingleA(r){
  const head = '<div style="margin-top:44px"><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="margin-top:16px">'+singleHeadline(70)+'</div>'
    + '</div>';
  const body = r.countries.map(c=>'<div style="margin-top:30px">'
    + (NON_COUNTRY?'':'<div style="display:flex;align-items:center;gap:14px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,.14)">'+flag(c.code,34)+'<span style="font-size:30px;font-weight:800">'+esc(c.name)+'</span></div>')
    + c.events.map(e=>'<div style="padding:26px 0;border-bottom:1px solid rgba(255,255,255,.07)"><div class="ev-name" style="font-size:40px;line-height:1.15">'+esc(e.name)+'</div><div class="ev-meta" style="font-size:26px;margin-top:10px">'+esc(e.loc)+' · <b>'+esc(e.date)+'</b></div>'+tags(e.tags,20,e.price,e.perks)+'</div>').join("")
    + '</div>').join("");
  return singleShell(r, head, body);
}
// B: giant count + rounded event cards
function slideSingleB(r){
  const s = TOTAL===1 ? "" : "s";
  const head = '<div style="margin-top:36px;display:flex;align-items:center;gap:36px"><div style="font-size:300px;line-height:.82;font-weight:900;letter-spacing:-.05em;color:#1e96f0">'+TOTAL+'</div>'
    + '<div><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="font-size:58px;line-height:1.05;font-weight:900;letter-spacing:-.03em;margin-top:12px">new '+(NON_COUNTRY?esc(NON_COUNTRY_WORD)+' ':'')+'hackathon'+s+'<br>'+(NON_COUNTRY?'':'in '+esc(LABEL)+'<br>')+'<span style="color:#1e96f0">'+esc(PERIOD)+'</span></div></div></div>';
  const body = singleFlat(r).map(e=>'<div style="margin-top:20px;padding:26px 30px;border:1px solid rgba(255,255,255,.16);border-radius:20px;background:rgba(255,255,255,.035)">'
    + '<div style="display:flex;align-items:center;gap:14px">'+(NON_COUNTRY?'':flag(e.code,26))+'<span class="ev-meta" style="font-size:24px">'+esc(e.loc)+' · <b>'+esc(e.date)+'</b></span></div>'
    + '<div class="ev-name" style="font-size:38px;line-height:1.15;margin-top:12px">'+esc(e.name)+'</div>'+tags(e.tags,19,e.price,e.perks)+'</div>').join("");
  return singleShell(r, head, body);
}
// C: compact headline + timeline (date column on the left)
function slideSingleC(r){
  const head = '<div style="margin-top:44px"><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="margin-top:16px">'+singleHeadline(66)+'</div></div>';
  const body = '<div style="margin:34px 0 0 16px;border-left:3px solid rgba(30,150,240,.55)">'+singleFlat(r).map(e=>'<div style="display:flex;gap:34px;padding:30px 0 30px 34px;position:relative;border-bottom:1px solid rgba(255,255,255,.07)">'
    + '<div style="position:absolute;left:-12px;top:44px;width:21px;height:21px;border-radius:50%;background:#1e96f0;box-shadow:0 0 0 6px rgba(30,150,240,.2)"></div>'
    + '<div class="foot-mono" style="width:230px;flex:none;font-size:36px;font-weight:600;color:#c7cad0;letter-spacing:0;line-height:1.2">'+esc(e.date)+'</div>'
    + '<div style="flex:1"><div class="ev-name" style="font-size:36px;line-height:1.15">'+esc(e.name)+'</div><div class="ev-meta" style="font-size:24px;margin-top:10px;display:flex;align-items:center;gap:12px">'+(NON_COUNTRY?'':flag(e.code,24))+esc(e.loc)+'</div>'+tags(e.tags,19,e.price,e.perks)+'</div></div>').join("")+'</div>';
  return singleShell(r, head, body);
}
// D: compact headline + two-column event cards (fits ~6-9 events on one slide)
function slideSingleD(r){
  const head = '<div style="margin-top:30px"><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="margin-top:14px">'+singleHeadline(62)+'</div></div>';
  const body = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px">'+singleFlat(r).map(e=>'<div style="padding:20px 22px;border:1px solid rgba(255,255,255,.16);border-radius:16px;background:rgba(255,255,255,.035)">'
    + '<div style="display:flex;align-items:center;gap:12px">'+(NON_COUNTRY?'':flag(e.code,20))+'<span class="ev-meta" style="font-size:20px">'+esc(e.loc)+' · <b>'+esc(e.date)+'</b></span></div>'
    + '<div class="ev-name" style="font-size:27px;line-height:1.15;margin-top:8px">'+esc(e.name)+'</div>'+tags(e.tags,15,e.price,e.perks)+'</div>').join("")+'</div>';
  return singleShell(r, head, body, '80px 88px');
}
// E: giant count (as in B) + two-column event cards (as in D) - for 6-10 events
function slideSingleE(r){
  const s = TOTAL===1 ? "" : "s";
  const head = '<div style="margin-top:26px;display:flex;align-items:center;gap:32px"><div style="font-size:270px;line-height:.82;font-weight:900;letter-spacing:-.05em;color:#1e96f0">'+TOTAL+'</div>'
    + '<div><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="font-size:52px;line-height:1.05;font-weight:900;letter-spacing:-.03em;margin-top:12px">new '+(NON_COUNTRY?esc(NON_COUNTRY_WORD)+' ':'')+'hackathon'+s+'<br>'+(NON_COUNTRY?'':'in '+esc(LABEL)+'<br>')+'<span style="color:#1e96f0">'+esc(PERIOD)+'</span></div></div></div>';
  const body = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px">'+singleFlat(r).map(e=>'<div style="padding:20px 22px;border:1px solid rgba(255,255,255,.16);border-radius:16px;background:rgba(255,255,255,.035)">'
    + '<div style="display:flex;align-items:center;gap:12px">'+(NON_COUNTRY?'':flag(e.code,20))+'<span class="ev-meta" style="font-size:20px">'+esc(e.loc)+' · <b>'+esc(e.date)+'</b></span></div>'
    + '<div class="ev-name" style="font-size:27px;line-height:1.15;margin-top:8px">'+esc(e.name)+'</div>'+tags(e.tags,15,e.price,e.perks)+'</div>').join("")+'</div>';
  return singleShell(r, head, body, '80px 88px');
}
/* ---------- Multi-region compact modes (--single=dense|top|summary): fewer slides for big pan-Europe posts ---------- */
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function dateKey(d){ const t=d.split(' '); const day=parseInt(t[0],10); let mo=0; for(const x of t){ const i=MONTHS.indexOf(x); if(i>=0){ mo=i; break; } } return (mo<3?mo+12:mo)*100+day; }
function priceVal(p){ if(!p) return -1; const n=parseInt(p.replace(/[^0-9]/g,''),10)||0; return p.indexOf('SEK')===0 ? n*0.09 : n; }
function rankCmp(a,b){ return (priceVal(b.price)-priceVal(a.price)) || ((b.perks||[]).length-(a.perks||[]).length) || (dateKey(a.date)-dateKey(b.date)); }
function regionEvents(r){ return r.countries.flatMap(c=>c.events.map(e=>Object.assign({code:c.code,cname:c.name,rname:r.name},e))); }
function cardCompact(e, rank){
  return '<div style="padding:20px 22px;border:1px solid rgba(255,255,255,.16);border-radius:16px;background:rgba(255,255,255,.035)">'
    + '<div style="display:flex;align-items:center;gap:12px">'+(rank?'<span style="font-size:30px;font-weight:900;color:#1e96f0;min-width:44px">'+rank+'</span>':'')+flag(e.code,20)+'<span class="ev-meta" style="font-size:20px">'+esc(e.loc)+' · <b>'+esc(e.date)+'</b></span></div>'
    + '<div class="ev-name" style="font-size:27px;line-height:1.15;margin-top:8px">'+esc(e.name)+'</div>'+tags(e.tags,15,e.price,e.perks)+'</div>';
}
function cardWide(e){
  return '<div style="margin-top:20px;padding:26px 30px;border:1px solid rgba(255,255,255,.16);border-radius:20px;background:rgba(255,255,255,.035)">'
    + '<div style="display:flex;align-items:center;gap:14px">'+flag(e.code,26)+'<span class="ev-meta" style="font-size:24px">'+esc(e.loc)+' · <b>'+esc(e.date)+'</b></span></div>'
    + '<div class="ev-name" style="font-size:38px;line-height:1.15;margin-top:12px">'+esc(e.name)+'</div>'+tags(e.tags,19,e.price,e.perks)+'</div>';
}
function regionHead(r, i, tail){
  return '<div style="margin-top:30px"><div class="foot-mono" style="font-size:20px">REGION '+(i+1)+' / '+NREGIONS+'</div>'
    + '<div style="display:flex;align-items:baseline;gap:20px;margin-top:6px"><div style="font-size:64px;font-weight:900;letter-spacing:-.03em">'+esc(regionDisplayName(r))+'</div><div style="font-size:28px;font-weight:800;color:#1e96f0">'+tail+'</div></div>'
    + (NON_COUNTRY?'':'<div style="margin-top:10px">'+flagRow(r.codes,24)+'</div>')+'</div>';
}
function pageShell(head, body, pageNo, pageCount){
  return '<div class="card" style="height:1350px;padding:80px 88px">'+deco+'<div class="inner">'+brand(esc(WEEK))+head
    + '<div class="rbody" style="flex:1;overflow:hidden"><div class="rbody-in">'+body+'</div></div>'
    + '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:20px"><div class="foot-mono" style="font-size:15px">→ ALL EVENTS + FILTER · LINK IN COMMENTS</div>'
    + (pageCount>1?'<div class="foot-mono" style="font-size:15px">'+pageNo+'/'+pageCount+'</div>':'')+'</div></div></div>';
}
// dense: cover + region pages of up to 10 two-column cards (evenly split)
function buildDense(){
  const pages = [];
  // rough card-height estimate (px at 1350): meta row + title lines + tag rows; a grid row is as tall as its taller card
  function estH(e){
    const lines = e.name.length>34 ? 2 : 1; let rows = 1, w = 0;
    const items = []; if(e.price) items.push(e.price.length*10+60); (e.perks||[]).forEach(p=>items.push(p.length*10+60)); (e.tags||[]).forEach(t=>items.push((SHORT_TAGS[t]||t).length*9.5+34));
    items.forEach(x=>{ if(w+x>560 && w>0){ rows++; w=0; } w += x+8; });
    return 86 + lines*33 + rows*42;
  }
  REGIONS.forEach((r,i)=>{
    const ev = regionEvents(r), n = ev.length; let cur = [], used = 0;
    for(let k=0;k<ev.length;k+=2){
      const pair = ev.slice(k,k+2), h = Math.max.apply(null, pair.map(estH));
      const add = h + (cur.length?16:0);
      if(cur.length && used+add>900){ pages.push({r:r,i:i,ev:cur,n:n}); cur = []; used = 0; }
      used += h + (cur.length?16:0); cur = cur.concat(pair);
    }
    if(cur.length) pages.push({r:r,i:i,ev:cur,n:n});
  });
  const slides = [slideCover()], names = ['00-cover'];
  pages.forEach((pg,k)=>{
    slides.push(pageShell(regionHead(pg.r,pg.i,pg.n+' new'),'<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:26px">'+pg.ev.map(e=>cardCompact(e)).join('')+'</div>',k+1,pages.length));
    names.push(String(k+1).padStart(2,'0')+'-'+slugify(pg.r.name)+'-dense');
  });
  return {slides:slides, names:names};
}
// top: cover + one slide per region with its 5 best events (prize, perks, soonest date)
function buildTop(){
  const slides = [slideCover()], names = ['00-cover'];
  REGIONS.forEach((r,i)=>{
    const ev = regionEvents(r).sort(rankCmp), top = ev.slice(0,5);
    const tail = ev.length>5 ? 'top 5 of '+ev.length : (ev.length===1?'1 event':'all '+ev.length);
    slides.push(pageShell(regionHead(r,i,tail), '<div style="display:flex;flex-direction:column;gap:14px;margin-top:22px">'+top.map(e=>cardWide(e).replace('margin-top:20px;padding:26px 30px','padding:18px 28px').replace('font-size:38px','font-size:33px')).join('')+'</div>', 0, 0));
    names.push(String(i+1).padStart(2,'0')+'-'+slugify(r.name)+'-top');
  });
  return {slides:slides, names:names};
}
// summary: slide 1 = giant total + counts per region/country, slide 2 = top 10 overall by prize
function buildSummary(){
  const blocks = REGIONS.map(r=>{
    const n = r.countries.reduce((m,c)=>m+c.events.length,0);
    const lines = r.countries.filter(c=>c.events.length).slice().sort((a,b)=>b.events.length-a.events.length).map(c=>esc(c.name)+' <b>'+c.events.length+'</b>').join(' · ');
    return '<div style="padding:22px 26px;border:1px solid rgba(255,255,255,.16);border-radius:18px;background:rgba(255,255,255,.035)">'
      + '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:30px;font-weight:800">'+esc(regionDisplayName(r))+'</div><div style="font-size:44px;font-weight:900;color:#1e96f0">'+n+'</div></div>'
      + (NON_COUNTRY?'':'<div style="margin-top:8px">'+flagRow(r.countries.filter(c=>c.events.length).map(c=>c.code),20)+'</div>')
      + (r.countries.length>1 ? '<div class="ev-meta" style="font-size:19px;line-height:1.5;margin-top:10px">'+lines+'</div>' : '')
      + '</div>';
  }).join('');
  const s1 = '<div class="card" style="height:1350px;padding:80px 88px">'+deco+'<div class="inner">'+brand('NEW HACKATHONS · '+esc(LABEL.toUpperCase()))
    + '<div style="margin-top:34px;display:flex;align-items:center;gap:36px"><div style="font-size:300px;line-height:.82;font-weight:900;letter-spacing:-.05em;color:#1e96f0">'+TOTAL+'</div>'
    + '<div><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="font-size:58px;line-height:1.05;font-weight:900;letter-spacing:-.03em;margin-top:12px">new hackathons<br>in '+esc(LABEL)+'</div></div></div>'
    + '<div class="rbody" style="flex:1;overflow:hidden;margin-top:34px"><div class="rbody-in" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">'+blocks+'</div></div>'
    + '<div class="foot-mono" style="font-size:16px;margin-top:20px">→ ALL EVENTS + FILTER · LINK IN COMMENTS</div></div></div>';
  const seen = {}, top = REGIONS.flatMap(regionEvents).sort(rankCmp).filter(e=>{ if(seen[e.name]) return false; seen[e.name]=1; return true; }).slice(0,10);
  const head2 = '<div style="margin-top:30px"><div class="foot-mono" style="font-size:20px">PUBLISHED · '+esc(WEEK)+'</div><div style="font-size:64px;line-height:1.02;font-weight:900;letter-spacing:-.03em;margin-top:12px">Top 10 <span style="color:#1e96f0">by prize</span></div></div>';
  const s2 = pageShell(head2,'<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:26px">'+top.map((e,k)=>cardCompact(e,k+1)).join('')+'</div>',0,0);
  return {slides:[s1,s2], names:['00-summary','01-top10']};
}
const SINGLE = ${JSON.stringify(single || null)};
const MULTI_BUILD = {dense:buildDense, top:buildTop, summary:buildSummary};
if(SINGLE && MULTI_BUILD[SINGLE]){
  const res = MULTI_BUILD[SINGLE]();
  document.getElementById("slidesA").innerHTML = res.slides.map(h=>'<div class="scaler">'+h+'</div>').join('');
  window.__slideNames = res.names;
} else if(SINGLE){
  document.getElementById("slidesA").innerHTML = '<div class="scaler">'+({a:slideSingleA,b:slideSingleB,c:slideSingleC,d:slideSingleD,e:slideSingleE})[SINGLE](REGIONS[0])+'</div>';
  window.__slideNames = ['00-'+slugify(REGIONS[0].name)];
}

function fitRegionBodies(){
  document.querySelectorAll("#slidesA .card .rbody").forEach(box=>{
    const inner = box.querySelector(".rbody-in");
    inner.style.zoom = "1";
    const avail = box.clientHeight, need = inner.scrollHeight;
    if(need > avail + 1){
      inner.style.zoom = String(Math.max(0.7, (avail / need) - 0.01));
    }
  });
}
fitRegionBodies();
if(document.fonts && document.fonts.ready) document.fonts.ready.then(fitRegionBodies);
addEventListener("load", fitRegionBodies);

document.querySelectorAll(".controls button[data-z]").forEach(b=>{
  b.addEventListener("click", ()=>{
    document.querySelectorAll(".controls button[data-z]").forEach(x=>x.classList.remove("on"));
    b.classList.add("on");
    document.documentElement.style.setProperty("--z", b.dataset.z);
  });
});
document.getElementById("theme").addEventListener("click", ()=>{
  const r = document.documentElement;
  r.setAttribute("data-theme", r.getAttribute("data-theme")==="dark" ? "light" : "dark");
});
</script>
`;

  return out;
}

module.exports = {
  parseArgs,
  regionLabel,
  isNonCountryRegion,
  headlineWords,
  bareLen,
  headlineFontSize,
  headlineLabelHtml,
  joinWithAnd,
  sinceDateFromWeek,
  escNode,
  LONG_TO_SHORT_TAGS,
  shortTag,
  buildExtraFlagsScript,
  extractLayoutParts,
  buildRoundupHtml,
};

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  if (!args.data || !args.out) {
    console.error('Usage: node build-new-roundup.js --data=<path> --out=<path>');
    process.exit(1);
  }

  const data = require(path.resolve(args.data));
  const layoutsHtml = fs.readFileSync(path.join(__dirname, 'weekly-roundup-layouts.html'), 'utf-8');
  const out = buildRoundupHtml({
    regions: data.regions,
    week: data.week,
    period: data.period || undefined,
    theme: data.theme || null,
    single: args.single || null,
    cover: args.cover || 'square',
    extraFlags: data.extraFlags || {},
    layoutsHtml,
    baseDir: __dirname,
  });

  fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
  fs.writeFileSync(path.resolve(args.out), out, 'utf-8');
  console.log('done', out.length);
}
