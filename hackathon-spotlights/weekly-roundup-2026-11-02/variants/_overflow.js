const {chromium}=require('../../node_modules/playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1500}});
await p.goto('file:///'+path.resolve(process.argv[2]).split(path.sep).join('/'));await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{document.querySelectorAll('.scaler').forEach(s=>s.style.zoom='1');
 return [...document.querySelectorAll('#slidesA .card')].map((c,i)=>{const box=c.querySelector('.rbody');if(!box)return null;const inner=box.querySelector('.rbody-in');inner.style.zoom='1';return {i,need:inner.scrollHeight,avail:box.clientHeight}}).filter(x=>x&&x.need>x.avail+1)});
console.log('overflowing slides:',JSON.stringify(r));await b.close()})();
