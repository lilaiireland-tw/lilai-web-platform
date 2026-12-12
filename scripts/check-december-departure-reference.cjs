// Run a draft-enabled local app on :3100; pass the extracted v1.5.0 directory.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const sharp = require('sharp');
const sourceDir = process.argv[2];
assert(sourceDir, 'Pass the extracted original lilai-dc2026-campaign directory');
const output = process.env.DEPARTURE_QA_DIR || 'artifacts/december-departure';
const previewUrl = process.env.DEPARTURE_PREVIEW_URL || 'http://127.0.0.1:3100';
fs.mkdirSync(output, {recursive:true});
let fontCss = fs.readFileSync('src/components/events/december-departure/december-departure-fonts.css','utf8');
for (const [a,b] of [['Departure Inter','Inter'],['Departure Sans','Noto Sans TC'],['Departure Serif','Noto Serif TC']]) fontCss=fontCss.replaceAll(a,b);
const fragment=fs.readFileSync(path.join(sourceDir,'templates/campaign-content.php'),'utf8').replace(/^<\?php.*?\?>\s*/s,'');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 if(pathname==='/') {
  res.setHeader('Content-Type','text/html; charset=utf-8');
  return res.end(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}${fontCss}</style><link rel="stylesheet" href="/campaign.css"></head><body>${fragment}<script src="/campaign-config.js"></script><script src="/campaign.js"></script></body></html>`);
 }
 const local=pathname.startsWith('/events/')?path.join(process.cwd(),'public',pathname):path.join(sourceDir,pathname);
 if(!fs.existsSync(local)){res.statusCode=404;return res.end();}
 res.setHeader('Content-Type',({'.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'})[path.extname(local)]||'application/octet-stream');
 res.end(fs.readFileSync(local));
});
const properties=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','paddingTop','paddingRight','paddingBottom','paddingLeft','gap','gridTemplateColumns','borderRadius','boxShadow','objectFit','objectPosition'];
async function measure(page) { return page.evaluate(properties=>[...document.querySelectorAll('.ldc-main > section')].map(section=>{
 const base=section.getBoundingClientRect();
 return {id:section.id||'final',height:base.height,nodes:[section,...section.querySelectorAll('*')].filter(el=>el.getClientRects().length&&getComputedStyle(el).display!=='contents').map(el=>{
  const r=el.getBoundingClientRect(),s=getComputedStyle(el);
  return {tag:el.tagName,text:el.childElementCount?'':el.textContent.replace(/\s+/g,' ').trim(),x:r.x,y:r.y-base.y,w:r.width,h:r.height,styles:Object.fromEntries(properties.map(p=>[p,s[p].replaceAll('Departure Inter','Inter').replaceAll('Departure Sans','Noto Sans TC').replaceAll('Departure Serif','Noto Serif TC')]))};
 })};
}),properties); }
(async()=>{
 await new Promise(resolve=>server.listen(3101,'127.0.0.1',resolve));
 const browser=await chromium.launch();
 const report=[];
 try {
  for(const width of [1440,1000,768,760,759,420,390,375,320]){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   const external=[];
   await context.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.hostname==='127.0.0.1')return route.continue();
    external.push(url.origin+url.pathname);return route.abort();
   });
   const source=await context.newPage(),actual=await context.newPage();
   const errors=[];
   for(const page of [source,actual]) {
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
   }
   await source.goto('http://127.0.0.1:3101/',{waitUntil:'networkidle'});
   const response=await actual.goto(`${previewUrl}/december-departure-2026/`,{waitUntil:'networkidle'});
   assert.equal(response.status(),200);
   assert.equal(await actual.locator('link[rel="canonical"]').getAttribute('href'),'https://lilaiireland.com/december-departure-2026/');
   assert.match(await actual.locator('meta[name="robots"]').getAttribute('content'),/noindex, nofollow/);
   const alias=await context.request.get(`${previewUrl}/events/december-departure-2026`,{maxRedirects:0});
   assert.equal(alias.status(),308);
   assert.equal(new URL(alias.headers().location,previewUrl).pathname,'/december-departure-2026/');
   // The existing shell deliberately omits CookieConsent on staging. Exercise the
   // same banner-presence contract locally; do not alter the shared release policy.
   if(await actual.locator('#lilai-cookie-title').count()) {
    await actual.getByRole('button',{name:'拒絕非必要',exact:true}).click();
   } else if(width<=760) {
    await actual.evaluate(()=>{const banner=document.createElement('div');banner.id='lilai-cookie-title';document.body.appendChild(banner);});
    await actual.waitForFunction(()=>document.querySelector('.ldc').classList.contains('is-cookie-open'));
    assert.equal(await actual.locator('.ldc-sticky').isVisible(),false,'Cookie banner presence suppresses sticky');
    await actual.evaluate(()=>document.getElementById('lilai-cookie-title').remove());
    await actual.waitForFunction(()=>!document.querySelector('.ldc').classList.contains('is-cookie-open'));
   }
   for(const page of [source,actual])await page.evaluate(async()=>{
    for(const image of document.querySelectorAll('.ldc img')){image.loading='eager';await image.decode();}
    await document.fonts.ready;
   });
   const expected=await measure(source),received=await measure(actual),differences=[];
   assert.equal(expected.length,11);assert.equal(received.length,11);
   for(let i=0;i<expected.length;i++){
    const a=expected[i],b=received[i];
    if(a.nodes.length!==b.nodes.length)differences.push({section:a.id,nodeCounts:[a.nodes.length,b.nodes.length]});
    for(let j=0;j<Math.min(a.nodes.length,b.nodes.length);j++){
     const x=a.nodes[j],y=b.nodes[j],delta={};
     if(x.text!==y.text)delta.text=[x.text,y.text];
     for(const p of ['x','y','w','h'])if(Math.abs(x[p]-y[p])>.6)delta[p]=[x[p],y[p]];
     for(const p of properties) {
      const normalize=value=>p==='fontFamily'?value.replaceAll('"','').replaceAll("'",''):value;
      if(normalize(x.styles[p])!==normalize(y.styles[p]))delta[p]=[x.styles[p],y.styles[p]];
     }
     if(Object.keys(delta).length)differences.push({section:a.id,index:j,tag:x.tag,delta});
    }
   }
   const overflow=await actual.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
   for(const page of [source,actual]){
    await page.locator('#ldc-faq-q1-btn').click();
    assert.equal(await page.locator('#ldc-faq-q1').isVisible(),true);
    await page.locator('#ldc-faq-q1-btn').press('Space');
    assert.equal(await page.locator('#ldc-faq-q1').isVisible(),false);
    await page.locator('.ldc-faq__more').click();
    assert.equal(await page.locator('#ldc-faq-morelist').isVisible(),true);
    await page.locator('#ldc-faq-q12-btn').click();
    assert.equal(await page.locator('#ldc-faq-q12').isVisible(),true);
    await page.locator('#ldc-faq-q12-btn').click();
    await page.locator('.ldc-faq__more').click();
    await page.locator('#ldc-faq-q1-btn').focus();
    await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
    assert.equal(await page.locator('#ldc-faq-q1-btn').evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
   }
   if(width<=760)assert.equal(await actual.locator('.ldc-sticky').isVisible(),true);
   for(const [page,label] of [[source,'source'],[actual,'actual']]){
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:`${output}/${width}-${label}-full.png`,fullPage:true,animations:'disabled'});
    // Crop the same activity area, excluding shell and draft notices.
    await page.addStyleTag({content:'html{scroll-behavior:auto!important;scroll-padding:0!important}header,[data-site-top-strip],.ldc-sticky,nextjs-portal{visibility:hidden!important}'});
    const height=await page.locator('#top').evaluate(el=>Math.ceil(el.getBoundingClientRect().height));
    await page.setViewportSize({width,height:height+500});
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await page.locator('#top').screenshot({path:`${output}/${width}-${label}-hero.png`,animations:'disabled'});
   }
   if([1440,768,390,375].includes(width)){
    const images=await Promise.all(['source','actual'].map(label=>sharp(`${output}/${width}-${label}-hero.png`).png().toBuffer()));
    const height=Math.max(...await Promise.all(images.map(async b=>(await sharp(b).metadata()).height)));
    await sharp({create:{width:width*2,height,channels:3,background:'#ffffff'}}).composite(images.map((input,i)=>({input,left:i*width,top:0}))).webp({quality:85}).toFile(`${output}/${width}-comparison.webp`);
   }
   const pixels=await Promise.all(['source','actual'].map(label=>sharp(`${output}/${width}-${label}-hero.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true})));
   assert.deepEqual(pixels[0].info,pixels[1].info);
   let different=0;
   for(let i=0;i<pixels[0].data.length;i+=4)if([0,1,2].some(c=>Math.abs(pixels[0].data[i+c]-pixels[1].data[i+c])>2))different++;
   const heroDifferentPixels=different/(pixels[0].info.width*pixels[0].info.height);
   report.push({width,sections:expected.map((a,i)=>({id:a.id,sourceHeight:a.height,actualHeight:received[i].height})),comparedNodes:expected.reduce((n,s)=>n+s.nodes.length,0),heroDifferentPixels,overflow,errors,external,differences});
   fs.writeFileSync(`${output}/report.json`,JSON.stringify(report,null,2));
   console.log(JSON.stringify({width,differences:differences.length,heroDifferentPixels,overflow,errors,first:differences.slice(0,3)}));
   await context.close();
  }
  assert(report.every(r=>!r.overflow&&!r.errors.length&&!r.external.length&&!r.differences.length&&r.heroDifferentPixels<0.001),'See report.json for differences (hero permits <0.1% differing pixels)');
 } finally {await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
