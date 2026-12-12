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
// Human-approved FAQ follow-up to PR #110. Only FAQ geometry is adjusted in the
// reference; every other section retains the original selectors and tolerances.
const approvedFaqCss='#faq>.ldc-wrap{max-width:900px}#faq .ldc-sechead{align-items:center;text-align:center}#faq .ldc-faq{margin-inline:auto;text-align:left}';
async function checkFaqMotion(page) {
 await page.emulateMedia({reducedMotion:'no-preference'});
 const samples=await page.evaluate(async()=>{
  const check=(condition,message)=>{if(!condition)throw Error(message);};
  const finish=async animation=>{
   const done=new Promise(resolve=>animation.addEventListener('finish',resolve,{once:true}));
   animation.finish();await done;
  };
  const results=[];
  for(const id of ['ldc-faq-q5','ldc-faq-q4']) {
   const panel=document.getElementById(id),button=document.getElementById(`${id}-btn`);
   let fullHeight=0;
   for(const open of [true,false]) {
    getComputedStyle(button,'::after').backgroundSize;
    button.click();
    check(button.getAttribute('aria-expanded')===String(open),'expanded state');
    check(panel.inert===!open&&panel.getAttribute('aria-hidden')===String(!open),'closing accessibility state');
    check(!panel.hidden,'Closing must stay rendered until animation completes');
    const animation=panel.getAnimations()[0];
    check(animation?.effect.getTiming().duration===300,'300ms panel animation');
    check(animation.effect.getTiming().easing==='ease-in-out','Natural easing');
    if(open)fullHeight=parseFloat(animation.effect.getKeyframes().at(-1).height);
    animation.pause();animation.currentTime=150;
    const middle=panel.getBoundingClientRect().height;
    check(middle>0&&middle<fullHeight,'Both directions need an intermediate height');
    getComputedStyle(button,'::after').backgroundSize;
    const icons=button.getAnimations({subtree:true});
    const size=icons.find(a=>a.effect.getKeyframes().some(frame=>'backgroundSize' in frame));
    check(size?.effect.getTiming().duration===300,'Original plus/minus icon animates');
    icons.forEach(a=>{a.pause();a.currentTime=150;});
    const vertical=parseFloat(getComputedStyle(button,'::after').backgroundSize.split(',')[1].trim().split(' ')[1]);
    check(vertical>0&&vertical<12,'Plus/minus line must change smoothly');
    icons.forEach(a=>a.finish());
    await finish(animation);
    check(panel.hidden===!open,'Animation endpoint visibility');
    check(!panel.getAnimations().length&&!panel.style.height,'Return to natural height after animation');
    if(open) {
     check(panel.scrollHeight<=panel.clientHeight+1,'No clipped answer or fixed-height blank space');
     if(id==='ldc-faq-q4') {
      // Check that links stop accepting focus as soon as closing starts.
      button.click();panel.querySelector('a').focus();
      check(!panel.contains(document.activeElement),'Closing content cannot receive focus');
      await finish(panel.getAnimations()[0]);
      button.click();await finish(panel.getAnimations()[0]);
     }
    }
    results.push({id,direction:open?'open':'close',fullHeight,midpointHeight:middle,iconVertical:vertical});
   }
  }
  const button=document.getElementById('ldc-faq-q4-btn'),panel=document.getElementById('ldc-faq-q4');
  button.click();
  for(const time of [150,100]) {
   const animation=panel.getAnimations()[0];animation.pause();animation.currentTime=time;
   const height=panel.getBoundingClientRect().height;button.click();
   check(Math.abs(parseFloat(panel.getAnimations()[0].effect.getKeyframes()[0].height)-height)<.6,'Rapid reversal must continue from its current height');
  }
  await finish(panel.getAnimations()[0]);
  button.click();await finish(panel.getAnimations()[0]);
  return results;
 });
 // Exercise real keyboard timing and a live responsive height change too.
 await page.locator('#ldc-faq-q4-btn').focus();
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>{const p=document.getElementById('ldc-faq-q4');return !p.hidden&&!p.getAnimations().length;});
 const viewport=page.viewportSize();
 await page.setViewportSize({width:320,height:900});
 assert(await page.locator('#ldc-faq-q4').evaluate(p=>p.scrollHeight<=p.clientHeight+1&&!p.style.height));
 await page.setViewportSize(viewport);
 await page.keyboard.press('Space');
 await page.waitForFunction(()=>document.getElementById('ldc-faq-q4').hidden);
 await page.emulateMedia({reducedMotion:'reduce'});
 const reduced=await page.evaluate(()=>{
  const b=document.getElementById('ldc-faq-q4-btn'),p=document.getElementById('ldc-faq-q4');
  b.click();const opened=!p.hidden&&!p.getAnimations().length;
  b.click();return {opened,hidden:p.hidden,inert:p.inert,duration:getComputedStyle(b,'::after').transitionDuration};
 });
 assert.deepEqual(reduced,{opened:true,hidden:true,inert:true,duration:'0s'});
 return samples;
}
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
   await source.addStyleTag({content:approvedFaqCss});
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
   const faqLayout=await actual.locator('#faq').evaluate(section=>{
    const wrap=section.querySelector('.ldc-wrap'),list=section.querySelector('.ldc-faq'),heading=section.querySelector('.ldc-sechead');
    const r=wrap.getBoundingClientRect(),l=list.getBoundingClientRect(),h=heading.getBoundingClientRect();
    return {width:r.width,left:r.left,right:innerWidth-r.right,listCenter:l.x+l.width/2,headingCenter:h.x+h.width/2,headingAlign:getComputedStyle(heading).textAlign,questionAlign:getComputedStyle(list).textAlign};
   });
   assert(faqLayout.width<=900&&Math.abs(faqLayout.left-faqLayout.right)<.6);
   assert(Math.abs(faqLayout.listCenter-width/2)<.6&&Math.abs(faqLayout.headingCenter-width/2)<.6);
   assert.equal(faqLayout.headingAlign,'center');assert.equal(faqLayout.questionAlign,'left');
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
   const faqMotion=[1440,768,390,375].includes(width)?await checkFaqMotion(actual):null;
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
   if([1440,768,390,375].includes(width)) {
    for(const state of ['collapsed','expanded']) {
     if(state==='expanded')await actual.locator('#ldc-faq-q4-btn').click();
     const height=await actual.locator('#faq').evaluate(e=>Math.ceil(e.getBoundingClientRect().height));
     await actual.setViewportSize({width,height:height+400});
     const shot=await actual.locator('#faq').screenshot({animations:'disabled'});
     await sharp(shot).webp({quality:90}).toFile(`${output}/${width}-faq-${state}.webp`);
    }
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
   report.push({width,approvedFaqAdjustments:{referenceCss:approvedFaqCss,motion:'300ms ease-in-out panel and original plus/minus icon; reduced motion is instant'},faqLayout,faqMotion,sections:expected.map((a,i)=>({id:a.id,sourceHeight:a.height,actualHeight:received[i].height})),comparedNodes:expected.reduce((n,s)=>n+s.nodes.length,0),heroDifferentPixels,overflow,errors,external,differences});
   fs.writeFileSync(`${output}/report.json`,JSON.stringify(report,null,2));
   console.log(JSON.stringify({width,differences:differences.length,heroDifferentPixels,overflow,errors,first:differences.slice(0,3)}));
   await context.close();
  }
  assert(report.every(r=>!r.overflow&&!r.errors.length&&!r.external.length&&!r.differences.length&&r.heroDifferentPixels<0.001),'See report.json for differences (hero permits <0.1% differing pixels)');
 } finally {await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
