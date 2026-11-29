#!/usr/bin/env node
// Read-only QA for a built carousel page (hackathon-roundup-pipeline, Stage 3A).
// Prints the slide names, the card count, and per card: whether the body overflows and the last
// text lines (to spot a country header left at the bottom of a slide with its events on the next).
//
// Usage: node check-carousel.js --html=weekly-roundup-YYYY-MM-DD[/<region-slug>]/carousel.html
const path = require('path'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const arg = process.argv.find(a => a.startsWith('--html='));
if (!arg) { console.error('usage: node check-carousel.js --html=<path to carousel.html>'); process.exit(1); }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.resolve(arg.slice(7))).href);
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.card')];
    return {
      names: window.__slideNames || [],
      cards: cards.map(c => {
        const rb = c.querySelector('.rbody');
        const lines = c.innerText.split('\n').map(s => s.trim()).filter(Boolean);
        return { overflowPx: rb ? rb.scrollHeight - rb.clientHeight : 0, tail: lines.slice(-4).join(' | ') };
      }),
    };
  });
  await browser.close();

  let ok = r.names.length === r.cards.length;
  console.log(`slides: ${r.names.length} names, ${r.cards.length} cards${ok ? '' : '  <-- MISMATCH'}`);
  r.cards.forEach((c, i) => {
    const bad = c.overflowPx > 0;
    if (bad) ok = false;
    console.log(`${(r.names[i] || '?').padEnd(30)} ${bad ? `OVERFLOW ${c.overflowPx}px` : 'ok'}  ...${c.tail}`);
  });
  console.log(ok ? 'PASS' : 'FAIL');
  process.exit(ok ? 0 : 1);
})();
