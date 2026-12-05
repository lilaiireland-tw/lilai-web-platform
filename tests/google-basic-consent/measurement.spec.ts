import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
const origin = "https://lilaiireland.com";
const id = "11111111-1111-4111-8111-111111111111";
async function install(page: Page, cookie: string, href = "/consult", real = false) {
  const requests: { url: string; body: string; referrer: string }[] = [];
  await page.context().addCookies([{ name: "lilai_consent_v1", value: cookie, url: origin }]);
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "lilaiireland.com" && url.pathname === "/assets/google-measurement.html") {
      await route.fulfill({ contentType: "text/html", body: readFileSync("public/assets/google-measurement.html","utf8") });
    } else if (url.hostname === "lilaiireland.com") {
      await route.fulfill({ contentType: "text/html", body: '<!doctype html><meta name="referrer" content="no-referrer"><input id="private" value="private@example.test"><script>' + readFileSync(".next/issue80/test.js", "utf8") + '</script><script>measurement.startGoogleMeasurement(true)</script>' });
    } else if (url.hostname === "www.googletagmanager.com" && ["/gtag/js", "/gtag/destination"].includes(url.pathname)) {
      requests.push({url:request.url(),body:"",referrer:request.headers().referer ?? ""});
      const body = real ? readFileSync(join(process.env.GOOGLE_TAG_FIXTURE_DIR!, url.pathname === "/gtag/destination" ? "ga-destination.js" : url.searchParams.get("id")!.startsWith("G-") ? "ga.js" : "ads.js"), "utf8") : `setInterval(()=>{fetch('https://${url.searchParams.get("id")!.startsWith("G-") ? "www.google-analytics.com/g/collect" : "www.googleadservices.com/pagead/conversion/17610996814/"}?test=timer')},100);
const push=dataLayer.push.bind(dataLayer);dataLayer.push=function(command){push(command);if(command[0]==='event')fetch('https://${url.searchParams.get("id")!.startsWith("G-") ? "www.google-analytics.com/g/collect" : "www.googleadservices.com/pagead/conversion/17610996814/"}?test='+encodeURIComponent(JSON.stringify(Array.from(command))))};`;
      await route.fulfill({contentType:"application/javascript",body});
    } else {
      requests.push({ url:request.url(), body:request.postData() ?? "", referrer:request.headers().referer ?? "" });
      await route.abort(); // Includes ALL measurement; never pollute live Google.
    }
  });
  await page.goto(origin + href);
  return requests;
}
async function setConsent(page: Page, value: string) {
  await page.evaluate(value => { document.cookie = `lilai_consent_v1=${value}; Path=/; Secure`; window.dispatchEvent(new Event("lilai:consent-change")); }, value);
}
async function commands(page: Page) {
  return page.evaluate(() => Array.from(document.querySelectorAll<HTMLIFrameElement>("iframe[data-google-purpose]")).flatMap(frame =>
    ((frame.contentWindow as Window)?.dataLayer ?? []).map(command => Array.from(command as IArguments))));
}
for (const cookie of ["", "v1.111", "v2.000", "v2.100", "v2.010", "v2.110", "v2.111", "v2.001"]) {
  test(`Basic purpose loading / withdrawal ${cookie || "unset"}`, async ({page}) => {
    const requests = await install(page,cookie);
    const analytics = cookie === "v2.100" || cookie === "v2.110" || cookie === "v2.111";
    const ads = cookie === "v2.010" || cookie === "v2.110" || cookie === "v2.111";
    await expect(page.locator('iframe[data-google-purpose="analytics"]')).toHaveCount(Number(analytics));
    await expect(page.locator('iframe[data-google-purpose="advertising"]')).toHaveCount(Number(ads));
    await page.waitForTimeout(300);
    expect(requests.filter(r=>r.url.includes("gtag/js")).length).toBe(Number(analytics)+Number(ads));
    if (!analytics) expect(requests.some(r=>r.url.includes("google-analytics"))).toBe(false);
    if (!ads) expect(requests.some(r=>r.url.includes("googleadservices"))).toBe(false);
    await setConsent(page,"v2.000");
    await expect(page.locator("iframe")).toHaveCount(0);
    const before=requests.length;
    await page.waitForTimeout(350);
    expect(requests.length).toBe(before);
    expect(await page.locator("#private").inputValue()).toBe("private@example.test");
  });
}
test("success IDs / three labels / per-purpose permission / dedup / reload", async ({page})=>{
  await install(page,"v2.110","/consult?utm_source=google&gclid=synthetic");
  await expect(page.locator("iframe")).toHaveCount(2);
  await page.waitForTimeout(200);
  const send = () => page.evaluate(id=>{
    const m=(window as any).measurement;
    const track=m.createConsultAnalytics({productionDeployment:true,measurementId:"G-06M3GS0WS0"});
    const guard={sent:false};
    for(let i=0;i<2;i++) { track("consult_submit_success",undefined,id);m.trackConsultationConversion(guard,{productionDeployment:true},id);
      m.trackSignupSuccess("direct_application","ST-123456");m.trackGoogleAdsConversion("direct_application","ST-123456");
      m.trackSignupSuccess("consultation","ST-123457");m.trackGoogleAdsConversion("consultation","ST-123457"); }
  }, id);
  await send();
  const recorded=await commands(page);
  const events=recorded.filter(c=>c[0]==="event");
  expect(events.filter(c=>c[1]==="conversion")).toHaveLength(3);
  expect(events.filter(c=>c[1]==="consult_submit_success")).toHaveLength(1);
  expect(new Set(events.filter(c=>c[1]==="conversion").map(c=>(c[2] as any).send_to)).size).toBe(3);
  expect((events.find(c=>c[1]==="consult_submit_success")![2] as any).submission_id).toBe(id);
  expect(JSON.stringify(events)).not.toMatch(/private@example|gclid|utm_source/);
  await setConsent(page,"v2.100");
  await send();
  expect((await commands(page)).filter(c=>c[1]==="conversion")).toHaveLength(0);
  await page.reload();
  await page.waitForTimeout(200);
  expect((await commands(page)).filter(c=>c[0]==="event" && c[1]!=="page_view")).toHaveLength(0);
});
for(const href of ["/api/consult/unsubscribe?token=private", "/consult?email=private%40example.test", "/consult#private", "/consult?unexpected=private", "/students/jane-smith", "/private-token"]) {
  test(`sensitive URL blocks Google: ${href}`,async({page})=>{
    const requests=await install(page,"v2.111",href);
    await page.waitForTimeout(150);
    expect(requests).toEqual([]);expect(await page.locator("iframe").count()).toBe(0);
  });
}
for (const cookie of ["v2.100","v2.010","v2.110"]) {
  test(`actual vendor network (all collection aborted): ${cookie}`,async({page})=>{
    test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Set GOOGLE_TAG_FIXTURE_DIR to read-only downloaded official gtag fixtures");
    const requests=await install(page,cookie,"/consult?utm_source=google&utm_medium=cpc&utm_campaign=issue80&utm_content=fixture&gclid=synthetic",true);
    await page.waitForTimeout(1500);
    await page.evaluate(id=>{ const m=(window as any).measurement;
      m.createConsultAnalytics({productionDeployment:true,measurementId:"G-06M3GS0WS0"})("consult_submit_success",undefined,id);
      m.trackConsultationConversion({sent:false},{productionDeployment:true},id); },id);
    await page.waitForTimeout(6000);
    console.log(JSON.stringify({cookie,requests},null,2));
    const collection=requests.filter(r=>!r.url.includes("googletagmanager.com"));
    expect(collection.length).toBeGreaterThan(0);
    if(cookie!=="v2.010") expect(collection.some(r=>(r.url+r.body).includes("consult_submit_success") && (r.url+r.body).includes("submission_id"))).toBe(true);
    if(cookie!=="v2.010") expect(collection.some(r=>new URL(r.url).searchParams.get("cs")==="google")).toBe(true);
    for (const request of collection.filter(r => r.url.includes("google-analytics.com"))) {
      const url = new URL(request.url);
      expect(url.searchParams.get("dl")).toBe("https://lilaiireland.com/consult");
      expect(url.searchParams.has("gclid") || url.searchParams.has("gclaw")).toBe(false);
    }
    if(cookie!=="v2.100") expect(collection.some(r=>r.url.includes("oid="+id))).toBe(true);
    if(cookie==="v2.100") expect(collection.every(r=>new URL(r.url).hostname.endsWith("google-analytics.com") || new URL(r.url).hostname==="analytics.google.com")).toBe(true);
    if(cookie==="v2.010") expect(collection.every(r=>!r.url.includes("google-analytics.com"))).toBe(true);
    expect(JSON.stringify(requests)).not.toMatch(/private%40|private@example/);
    expect(requests.every(r=>r.referrer==="")).toBe(true);
    const before=requests.length;
    await setConsent(page,"v2.000");await page.waitForTimeout(1100);expect(requests.length).toBe(before);
  });
}
