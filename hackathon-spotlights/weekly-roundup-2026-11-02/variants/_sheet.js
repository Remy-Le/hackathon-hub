const {chromium}=require('../../node_modules/playwright');
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const sets={
 'A-retirer-couverture-et-online':{files:fs.readdirSync(root).filter(f=>/^(0[1-9]|1\d|20)-.*\.png$/.test(f)).sort().map(f=>path.join(root,f)),label:'A · 20 slides (sans couverture ni Online)',cols:5},
 'B-dense':{files:fs.readdirSync(path.join(__dirname,'dense')).filter(f=>f.endsWith('.png')).sort().map(f=>path.join(__dirname,'dense',f)),label:'B · dense, 13 slides',cols:4},
 'C-top5-par-region':{files:fs.readdirSync(path.join(__dirname,'top')).filter(f=>f.endsWith('.png')).sort().map(f=>path.join(__dirname,'top',f)),label:'C · top 5 par region, 7 slides',cols:4},
 'D-chiffres-et-top10':{files:fs.readdirSync(path.join(__dirname,'summary')).filter(f=>f.endsWith('.png')).sort().map(f=>path.join(__dirname,'summary',f)),label:'D · chiffres + top 10, 2 slides',cols:2},
};
(async()=>{const b=await chromium.launch();
for(const [k,s] of Object.entries(sets)){
 const w=s.cols===2?560:360;
 const html='<body style="margin:0;background:#1b1d22;font-family:system-ui;color:#fff;padding:24px"><div style="font-size:28px;font-weight:700;margin-bottom:16px">'+s.label+'</div><div style="display:grid;grid-template-columns:repeat('+s.cols+','+w+'px);gap:14px">'+s.files.map(f=>'<img src="file:///'+f.split(path.sep).join('/')+'" style="width:'+w+'px;height:'+w+'px;border-radius:8px">').join('')+'</div></body>';
 const p=await b.newPage({viewport:{width:s.cols*w+(s.cols-1)*14+48,height:800}});
 const hp=path.join(__dirname,'_sheet-'+k+'.html');fs.writeFileSync(hp,html);await p.goto('file:///'+hp.split(path.sep).join('/'));await p.waitForTimeout(1500);
 await p.screenshot({path:path.join(__dirname,'sheet-'+k+'.png'),fullPage:true});await p.close();}
await b.close();})();
