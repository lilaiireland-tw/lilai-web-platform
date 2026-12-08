import { test, expect, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { googleScript } from "./vendor";
const origin = "https://lilaiireland.com";
const id = "11111111-1111-4111-8111-111111111111";
function isGa(url: string) {
  const parsed = new URL(url);
  return parsed.pathname === "/g/collect" && (parsed.hostname.endsWith(".google-analytics.com") ||
    parsed.hostname === "analytics.google.com" || parsed.hostname.endsWith(".analytics.google.com"));
}
async function install(page: Page, cookie: string, href = "/consult", real = false, referrer = false) {
  const requests: { url: string; body: string; referrer: string }[] = [];
  await page.context().addCookies([{ name: "lilai_consent_v1", value: cookie, url: origin }, { name:"lilai_google_consent", value:cookie.replace("v2.","v3."), url:origin }]);
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "lilaiireland.com") {
      await route.fulfill({ contentType: "text/html", body: '<!doctype html><meta name="referrer" content="strict-origin-when-cross-origin"><input id="private" value="private@example.test"><section id="direct-application-form"></section><script>' + readFileSync(".next/issue80/test.js", "utf8") + '</script><script>measurement.startGoogleMeasurement(true)</script>' });
    } else if (url.hostname === "www.googletagmanager.com" && ["/gtag/js", "/gtag/destination"].includes(url.pathname)) {
      requests.push({url:request.url(),body:"",referrer:request.headers().referer ?? ""});
      const body = real ? googleScript(url)! : `setInterval(()=>{fetch('https://${url.searchParams.get("id")!.startsWith("G-") ? "www.google-analytics.com/g/collect" : "www.googleadservices.com/pagead/conversion/17610996814/"}?test=timer')},100);
const push=dataLayer.push.bind(dataLayer);dataLayer.push=function(command){push(command);if(command[0]==='event')fetch('https://${url.searchParams.get("id")!.startsWith("G-") ? "www.google-analytics.com/g/collect" : "www.googleadservices.com/pagead/conversion/17610996814/"}?test='+encodeURIComponent(JSON.stringify(Array.from(command))))};`;
      await route.fulfill({contentType:"application/javascript",body});
    } else if (url.hostname === "www.google.com" && url.pathname === "/search") {
      await route.fulfill({ contentType: "text/html", body: `<a href="${origin}${href}">result</a>` });
    } else {
      requests.push({ url:request.url(), body:request.postData() ?? "", referrer:request.headers().referer ?? "" });
      await route.abort(); // Includes ALL measurement; never pollute live Google.
    }
  });
  if (referrer) { await page.goto("https://www.google.com/search?q=private"); await page.getByRole("link",{name:"result"}).click(); }
  else await page.goto(origin + href);
  return requests;
}
async function setConsent(page: Page, value: string) {
  await page.evaluate(value => { document.cookie = `lilai_consent_v1=${value}; Path=/; Secure`; document.cookie = `lilai_google_consent=${value.replace("v2.","v3.")}; Path=/; Secure`; window.dispatchEvent(new Event("lilai:consent-change")); }, value);
}
async function commands(page: Page) {
  return page.evaluate(() => (window.dataLayer ?? []).map(command => Array.from(command as IArguments)));
}
for (const cookie of ["", "v1.111", "v2.000", "v2.100", "v2.010", "v2.110", "v2.111", "v2.001"]) {
  test(`Basic purpose loading / withdrawal ${cookie || "unset"}`, async ({page}) => {
    const requests = await install(page,cookie);
    const analytics = cookie === "v2.100" || cookie === "v2.110" || cookie === "v2.111";
    const ads = cookie === "v2.010" || cookie === "v2.110" || cookie === "v2.111";
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.locator("#lilai-google-gtag")).toHaveCount(Number(analytics || ads));
    await page.waitForTimeout(300);
    expect(requests.filter(r=>r.url.includes("gtag/js")).length).toBe(Number(analytics || ads));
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
  const requests = await install(page,"v2.110","/consult?utm_source=google&gclid=synthetic", !!process.env.GOOGLE_TAG_FIXTURE_DIR);
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(1);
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
  expect(JSON.stringify(events)).not.toMatch(/private@example|attributionHistory/);
  if (process.env.GOOGLE_TAG_FIXTURE_DIR) {
    await page.waitForTimeout(6000);
    for (const label of ["Ynp6CPHkhe4cEM74yc1B", "MeKhCKz2-e0cEM74yc1B", "b4bzCNrO-u0cEM74yc1B"]) {
      expect(requests.some(r => new URL(r.url).searchParams.get("label") === label)).toBe(true);
    }
    for (const event of ["consult_submit_success", "direct_application_submit", "consultation_request_submit"]) {
      expect(requests.some(r => isGa(r.url) && (r.url + r.body).includes(event))).toBe(true);
    }
  }
  await setConsent(page,"v2.100");
  await send();
  expect((await commands(page)).filter(c=>c[1]==="conversion")).toHaveLength(0);
  await page.reload();
  await page.waitForTimeout(200);
  expect((await commands(page)).filter(c=>c[0]==="event" && c[1]!=="page_view")).toHaveLength(0);
});
for(const href of ["/api/consult/unsubscribe?token=private", "/students/jane-smith", "/private-token", "/my-account", "/checkout/order"]) {
  test(`sensitive URL blocks Google: ${href}`,async({page})=>{
    const requests=await install(page,"v2.111",href);
    await page.waitForTimeout(150);
    expect(requests).toEqual([]);expect(await page.locator("iframe").count()).toBe(0);
  });
}
test("unknown and sensitive query values do not suppress valid public page measurement",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,"v2.110","/2026/12/public-article/?utm_source=google&utm_campaign=Winter%20Sale&gclid=synthetic&gad_source=1&gad_campaignid=123456&fbclid=ignored&email=private%40example.test&token=secret#anything",true);
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(1);
  expect(page.url()).toContain("gad_campaignid=123456");
  await page.waitForTimeout(1500);
  expect(requests.some(r=>isGa(r.url) && new URL(r.url).searchParams.get("cn")==="Winter Sale")).toBe(true);
  expect(requests.some(r=>r.url.includes("google.com/ccm/collect") && new URL(r.url).searchParams.get("gclaw")==="synthetic")).toBe(true);
  expect(JSON.stringify(requests)).not.toMatch(/private%40example|private@example|token=secret|fbclid=ignored/);
  expect(requests.some(r=>r.url.includes("gtag/js"))).toBe(true);
});
test("natural search keeps only safe referrer origin",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,"v2.100","/2026/12/public-article/?email=private%40example.test",true,true);
  await page.waitForTimeout(1200);
  const recorded=await commands(page);
  expect(recorded.find(c=>c[0]==="config")?.[2]).toMatchObject({page_referrer:"https://www.google.com/"});
  expect(requests.some(r=>isGa(r.url) && new URL(r.url).searchParams.get("dr")==="https://www.google.com/")).toBe(true);
  expect(JSON.stringify(requests)).not.toMatch(/q=private|private%40example.test/);
});
test("ads-only measures an ordinary public referrer without enabling analytics",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,"v2.010","/2026/12/public-article/",true,true);
  await page.waitForTimeout(1500);
  expect(requests.some(r=>r.url.includes("google.com/ccm/collect"))).toBe(true);
  expect(requests.some(r=>isGa(r.url))).toBe(false);
  expect(JSON.stringify(requests)).not.toMatch(/q=private|private@example/);
  expect((await commands(page)).filter(c=>c[0]==="config").map(c=>c[1])).toEqual(["AW-17610996814"]);
  expect(await page.locator('meta[http-equiv="Content-Security-Policy"]').count()).toBe(0);
});

test("official JS keeps campaign, GA client/session and Ads click across public pages to consult",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,"v2.110","/ireland-25-plus-8?utm_source=google&utm_medium=cpc&utm_campaign=25plus8&gclid=synthetic&fbclid=ignored&token=secret",true);
  await page.waitForTimeout(1400);
  await page.goto(origin+"/2026/12/public-article/?unknown=ignored");await page.waitForTimeout(1000);
  await page.goto(origin+"/consult?email=private%40example.test");await page.waitForTimeout(1000);
  await page.evaluate(id=>{const m=(window as any).measurement;m.createConsultAnalytics({productionDeployment:true,measurementId:"G-06M3GS0WS0"})("consult_submit_success",undefined,id);m.trackConsultationConversion({sent:false},{productionDeployment:true},id)},id);
  await page.waitForTimeout(6000);
  const ga=requests.filter(r=>isGa(r.url)).map(r=>new URL(r.url).searchParams);
  expect(new Set(ga.map(hit=>hit.get("cid"))).size).toBe(1);
  expect(new Set(ga.map(hit=>hit.get("sid"))).size).toBe(1);
  expect(ga.some(hit=>new URL(hit.get("dl")!).pathname==="/ireland-25-plus-8" && hit.get("cs")==="google" && hit.get("cn")==="25plus8")).toBe(true);
  expect(requests.some(r=>isGa(r.url) && (r.url+r.body).includes("en=consult_submit_success") && (r.url+r.body).includes("ep.submission_id="+id))).toBe(true);
  const ads=requests.filter(r=>r.url.includes("/pagead/conversion/")).map(r=>new URL(r.url).searchParams);
  expect(ads.some(hit=>hit.get("oid")===id && hit.get("gclaw")==="synthetic")).toBe(true);
  expect(JSON.stringify(requests)).not.toMatch(/token=secret|private%40example|private@example|fbclid=ignored/);
});
test("official JS measures WordPress article through Signup with separate intent IDs",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,"v2.110","/2026/12/public-article/?utm_source=referral&utm_campaign=article&unexpected=value",true);
  await page.waitForTimeout(1100);
  await page.goto(origin+"/language-school-signup/?intent=direct_application&email=private%40example.test");await page.waitForTimeout(1000);
  await page.evaluate(()=>{const m=(window as any).measurement;m.trackSignupSuccess("direct_application","ST-123456");m.trackGoogleAdsConversion("direct_application","ST-123456");m.trackSignupSuccess("consultation","ST-123457");m.trackGoogleAdsConversion("consultation","ST-123457")});
  await page.waitForTimeout(6000);
  const ga=requests.filter(r=>isGa(r.url)).map(r=>new URL(r.url).searchParams);
  expect(new Set(ga.map(hit=>hit.get("cid"))).size).toBe(1);
  expect(new Set(ga.map(hit=>hit.get("sid"))).size).toBe(1);
  expect(ga.some(hit=>new URL(hit.get("dl")!).pathname==="/2026/12/public-article/" && hit.get("cs")==="referral")).toBe(true);
  expect(requests.some(r=>isGa(r.url) && (r.url+r.body).includes("en=direct_application_submit") && (r.url+r.body).includes("ep.submission_id=ST-123456"))).toBe(true);
  expect(requests.some(r=>isGa(r.url) && (r.url+r.body).includes("en=consultation_request_submit") && (r.url+r.body).includes("ep.submission_id=ST-123457"))).toBe(true);
  const ads=requests.filter(r=>r.url.includes("/pagead/conversion/")).map(r=>new URL(r.url).searchParams);
  expect(ads.some(hit=>hit.get("label")==="MeKhCKz2-e0cEM74yc1B" && hit.get("oid")==="direct_application:ST-123456")).toBe(true);
  expect(ads.some(hit=>hit.get("label")==="b4bzCNrO-u0cEM74yc1B" && hit.get("oid")==="consultation:ST-123457")).toBe(true);
  expect(JSON.stringify(requests)).not.toMatch(/private%40example|private@example|unexpected=value/);
});
for (const cookie of ["v2.100","v2.010","v2.110","v2.111"]) {
  test(`actual vendor network (all collection aborted): ${cookie}`,async({page})=>{
    test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Set GOOGLE_TAG_FIXTURE_DIR to read-only downloaded official gtag fixtures");
    const requests=await install(page,cookie,"/consult?utm_source=google&utm_medium=cpc&utm_campaign=issue80&utm_content=fixture&gclid=synthetic",true);
    await page.waitForTimeout(1500);
    await page.evaluate(id=>{ const m=(window as any).measurement;
      m.createConsultAnalytics({productionDeployment:true,measurementId:"G-06M3GS0WS0"})("consult_submit_success",undefined,id);
      m.trackConsultationConversion({sent:false},{productionDeployment:true},id); },id);
    await page.waitForTimeout(6000);
    console.log(JSON.stringify({cookie,requests},null,2));
    const state=(await commands(page)).filter(c=>c[0]==="consent" && c[1]==="update").at(-1)?.[2];
    expect(state).toEqual({analytics_storage:cookie==="v2.010" ? "denied" : "granted", ad_storage:cookie==="v2.100" ? "denied" : "granted",
      ad_user_data:cookie==="v2.100" ? "denied" : "granted", ad_personalization:cookie==="v2.111" ? "granted" : "denied"});
    const collection=requests.filter(r=>!r.url.includes("googletagmanager.com"));
    expect(collection.length).toBeGreaterThan(0);
    if(cookie!=="v2.010") expect(collection.some(r=>(r.url+r.body).includes("consult_submit_success") && (r.url+r.body).includes("submission_id"))).toBe(true);
    if(cookie!=="v2.010") expect(collection.some(r=>new URL(r.url).searchParams.get("cs")==="google")).toBe(true);
    for (const request of collection.filter(r => isGa(r.url))) {
      const url = new URL(request.url);
      expect(new URL(url.searchParams.get("dl")!).pathname).toBe("/consult");
      expect(url.searchParams.has("gclid") || url.searchParams.has("gclaw")).toBe(false);
    }
    if(cookie!=="v2.100") expect(collection.some(r=>r.url.includes("oid="+id))).toBe(true);
    if(cookie==="v2.100") expect(collection.every(r=>isGa(r.url))).toBe(true);
    if(cookie==="v2.010") expect(collection.every(r=>!isGa(r.url))).toBe(true);
    expect(JSON.stringify(requests)).not.toMatch(/private%40|private@example/);
    expect(requests.every(r=>r.referrer==="" || r.referrer===origin+"/")).toBe(true);
    const before=requests.length;
    await setConsent(page,"v2.000");await page.waitForTimeout(1100);expect(requests.length).toBe(before);
  });
}


test("single main-document owner across remount and SPA navigation; safe URL before Google", async ({page}) => {
  await install(page, "v2.110", "/language-school-signup/?intent=consultation&gtm_debug=x&_dbg=1&email=private%40example.test#direct-application-form");
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(1);
  expect(page.url()).toContain("intent=consultation");
  expect(page.url()).toContain("gtm_debug=x");
  expect(page.url()).toContain("_dbg=1");
  expect(page.url()).toContain("#direct-application-form");
  expect(page.url()).not.toContain("email");
  await page.evaluate(() => {
    const m = (window as any).measurement;
    m.startGoogleMeasurement(true)(); m.startGoogleMeasurement(true);
    history.pushState(history.state, "", "/consult?utm_source=referral");
    dispatchEvent(new Event("lilai:google-context-change"));
    dispatchEvent(new Event("lilai:google-context-change"));
  });
  expect((await commands(page)).filter(c => c[0] === "js")).toHaveLength(1);
  expect((await commands(page)).filter(c => c[0] === "config")).toHaveLength(2);
  expect((await commands(page)).filter(c => c[1] === "page_view")).toHaveLength(2);
  expect(await page.locator("iframe").count()).toBe(0);
});

test("loader failure drops pending events and never automatically retries conversions", async ({page}) => {
  const requests = await install(page, "v2.110");
  await page.route("https://www.googletagmanager.com/**", route => route.abort());
  await page.reload();
  await page.waitForTimeout(200);
  const sent = await page.evaluate(id => (window as any).measurement.trackConsultationConversion({sent:false},{productionDeployment:true},id), id);
  expect(sent).toBe(false);
  expect((await commands(page)).filter(c => c[1] === "conversion")).toHaveLength(0);
  const before = requests.length;
  await setConsent(page, "v2.111"); await page.waitForTimeout(1100);
  expect(requests).toHaveLength(before);
  expect(await page.locator("#private").inputValue()).toBe("private@example.test");
});

test("delayed loader holds only authorized events; withdrawal drops pending events without losing form", async ({page}) => {
  const requests = await install(page, "v2.000");
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route("https://www.googletagmanager.com/**", async route => {
    await delayed;
    await route.fulfill({contentType:"application/javascript",body: process.env.GOOGLE_TAG_FIXTURE_DIR ? googleScript(new URL(route.request().url()))! : ""});
  });
  await setConsent(page, "v2.110");
  await page.evaluate(id => {
    const guard={sent:false}, m=(window as any).measurement;
    m.trackConsultationConversion(guard,{productionDeployment:true},id);
    m.trackConsultationConversion(guard,{productionDeployment:true},id);
  }, id);
  expect((await commands(page)).filter(c=>c[1]==="conversion")).toHaveLength(1);
  await setConsent(page, "v2.000"); release();
  await page.waitForTimeout(6000);
  expect((await commands(page)).filter(c=>c[0]==="event")).toHaveLength(0);
  expect(requests).toHaveLength(0);
  expect(await page.locator("#private").inputValue()).toBe("private@example.test");
});

for (const trigger of ["storage", "expiry"] as const) test(`official JS withdrawal via ${trigger}, regrant waits for full navigation`, async ({page}) => {
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR, "Requires original Google JS fixtures");
  const requests = await install(page, "v2.110", "/consult?utm_source=referral", true);
  await page.waitForTimeout(1200);
  await page.context().clearCookies({name:"lilai_consent_v1"});
  if (trigger === "storage") await page.evaluate(() => dispatchEvent(new StorageEvent("storage",{key:"lilai:consent-change"})));
  await page.waitForTimeout(1100);
  const before = requests.length;
  await page.evaluate(id => (window as any).measurement.trackConsultationConversion({sent:false},{productionDeployment:true},id), id);
  expect(requests).toHaveLength(before);
  expect((await page.context().cookies()).filter(c=>/^_ga|^_gcl_/.test(c.name))).toHaveLength(0);
  await setConsent(page, "v2.110");
  await page.waitForTimeout(1500);
  expect(requests).toHaveLength(before);
  expect(requests.filter(r=>r.url.includes("/gtag/js?id=AW-"))).toHaveLength(1);
  expect(await page.locator("#private").inputValue()).toBe("private@example.test");
  await page.reload();
  await page.waitForTimeout(1500);
  expect(requests.length).toBeGreaterThan(before);
});


for (const referrer of ["/private?token=secret&email=private@example.test", "/private/customer-record"]) test(`private original document referrer blocks Google: ${referrer}`, async ({page}) => {
  const requests = await install(page, "v2.110", "/consult", !!process.env.GOOGLE_TAG_FIXTURE_DIR);
  await page.route("https://referral.example.test/**", route => route.fulfill({contentType:"text/html", body:'<!doctype html><meta name="referrer" content="unsafe-url"><a href="https://lilaiireland.com/consult">continue</a>'}));
  await page.goto("https://referral.example.test"+referrer);
  await page.getByRole("link",{name:"continue"}).click();
  const before = requests.length;
  await page.waitForTimeout(1200);
  expect(requests).toHaveLength(before);
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(0);
  expect(await page.locator("#private").inputValue()).toBe("private@example.test");
  expect(page.url()).toBe(origin+"/consult");
});

for (const consent of ["v2.000", "v2.100", "v2.010"]) test(`official automatic events after withdrawal to ${consent}`, async ({page}) => {
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR, "Requires original Google JS fixtures");
  const requests = await install(page, "v2.110", "/consult", true);
  await page.waitForTimeout(1600);
  const before = requests.length;
  await setConsent(page, consent);
  await page.evaluate(() => {
    history.pushState({}, "", "/ireland-25-plus-8");
    dispatchEvent(new PopStateEvent("popstate"));
    dispatchEvent(new Event("lilai:google-context-change"));
    const form=document.createElement("form"); form.innerHTML='<input name="email" value="private@example.test"><button>test</button>';
    document.body.append(form);
    form.dispatchEvent(new Event("submit", {bubbles:true,cancelable:true}));
    document.querySelector("#private")!.dispatchEvent(new Event("change",{bubbles:true}));
    window.scrollTo(0,document.body.scrollHeight);
  });
  await page.waitForTimeout(6000);
  const after=requests.slice(before);
  expect(after).toEqual([]);
  await expect(page.locator("meta[data-google-withdrawal]")).toHaveCount(1);
  expect(JSON.stringify(after)).not.toMatch(/private@example|private%40example/);
  expect(await page.locator("#private").inputValue()).toBe("private@example.test");
});

for (const initial of ["v2.100", "v2.010"]) test(`official partial-to-both grant resumes immediately from ${initial}`, async ({page}) => {
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR, "Requires original Google JS fixtures");
  const requests=await install(page,initial,"/consult",true);
  await page.waitForTimeout(1500);
  const initialHits=requests.filter(r=>!r.url.includes("googletagmanager.com"));
  expect(initialHits.length).toBeGreaterThan(0);
  expect(initialHits.every(r=>initial==="v2.100" ? isGa(r.url) : !isGa(r.url))).toBe(true);
  await setConsent(page,"v2.110");
  await page.evaluate(id=>{
    const m=(window as any).measurement;
    m.createConsultAnalytics({productionDeployment:true,measurementId:"G-06M3GS0WS0"})("consult_submit_success",undefined,id);
    m.trackConsultationConversion({sent:false},{productionDeployment:true},id);
  },id);
  await page.waitForTimeout(6000);
  expect(requests.some(r=>isGa(r.url) && (r.url+r.body).includes("consult_submit_success"))).toBe(true);
  expect(requests.some(r=>new URL(r.url).searchParams.get("label")==="Ynp6CPHkhe4cEM74yc1B")).toBe(true);
  expect((await commands(page)).filter(c=>c[0]==="js")).toHaveLength(1);
  expect((await commands(page)).filter(c=>c[0]==="config")).toHaveLength(2);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(0);
});

for (const referrer of ["https://lilaiireland.com/ireland-25-plus-8", "https://referral.example.test/public-article/", "https://referral.example.test/article.html?utm_id=123456789012&gad_campaignid=123456789012"]) test(`Ads-only accepts public referrer ${referrer}`, async ({page}) => {
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR, "Requires original Google JS fixtures");
  const requests=await install(page,"v2.010","/consult",true);
  const before=requests.length;
  await page.goto(origin+"/consult",{referer:referrer});
  await page.waitForTimeout(1500);
  expect(requests.slice(before).some(r=>r.url.includes("google.com/ccm/collect"))).toBe(true);
  expect(requests.some(r=>isGa(r.url))).toBe(false);
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(0);
});

for(const consent of ["v2.100","v2.010","v2.110","v2.111"]) test(`official Enhanced Conversions and matching permission ${consent}`, async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,consent,"/consult",true);
  await page.waitForTimeout(1500);
  await page.evaluate(id=>{
    const m=(window as any).measurement,contact={email:"Customer@Example.test",phone:"+886 (912) 345-678"};
    m.createConsultAnalytics({productionDeployment:true,measurementId:"G-06M3GS0WS0"})("consult_submit_success",undefined,id,contact);
    m.trackConsultationConversion({sent:false},{productionDeployment:true},id,contact);
  },id);
  await page.waitForTimeout(6500);
  const recorded=await commands(page),events=recorded.filter(c=>c[0]==="event");
  // The original vendor serializes SHA-256 bytes as Base64URL in its em field.
  const emailHash=createHash("sha256").update("customer@example.test").digest("base64url");
  const phoneHash=createHash("sha256").update("+886912345678").digest("base64url");
  expect(JSON.stringify(requests)).not.toMatch(/customer@example|customer%40example|Customer%40Example|886912345678/);
  expect(requests.some(r=>isGa(r.url) && (r.url+r.body).includes("ep.user_data"))).toBe(false);
  if(consent==="v2.100") {
    expect(JSON.stringify(requests)).not.toContain(emailHash);
    expect(events.every(c=>JSON.stringify((c[2] as any).user_data ?? {})==="{}")).toBe(true);
  } else {
    const ads=requests.filter(r=>r.url.includes("/pagead/")).map(r=>r.url+r.body).join(" ");
    expect.soft(ads).toContain(emailHash); expect.soft(ads).toContain(phoneHash);
    expect(events.find(c=>c[1]==="conversion")?.[2]).toMatchObject({user_data:{email:"customer@example.test",phone_number:"+886912345678"}});
  }
  const flags=recorded.filter(c=>c[0]==="set" && typeof c[1]==="object").map(c=>c[1] as any).find(c=>"allow_enhanced_conversions" in c)!;
  expect(flags.allow_enhanced_conversions).toBe(consent!=="v2.100");
  expect(flags.allow_google_signals).toBe(consent==="v2.111");
  expect(flags.allow_ad_personalization_signals).toBe(consent==="v2.111");
});

test("official history events do not duplicate manually owned page views", async ({page}) => {
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR, "Requires original Google JS fixtures");
  const requests = await install(page, "v2.111", "/consult", true);
  await page.waitForTimeout(2000);
  await page.evaluate(() => {
    history.pushState({}, "", "/ireland-25-plus-8");
    dispatchEvent(new Event("lilai:google-context-change"));
    dispatchEvent(new Event("lilai:google-context-change"));
  });
  await page.waitForTimeout(2500);
  const pageViews = requests.filter(r => isGa(r.url)).flatMap(r =>
    (r.body || "").split("\n").map(line => new URLSearchParams(new URL(r.url).search + "&" + line))
  ).filter(params => params.get("en") === "page_view");
  expect(pageViews).toHaveLength(2);
});

test("official code-only matching does not collect DOM contact before ACK", async ({page}) => {
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR, "Requires original Google JS fixtures");
  const requests = await install(page, "v2.111", "/consult", true);
  await page.evaluate(() => {
    const form = document.createElement("form");
    form.innerHTML = '<input type="email" name="email" value="dom-canary@example.test"><button>Submit</button>';
    form.onsubmit = event => event.preventDefault();
    document.body.append(form);
  });
  await page.waitForTimeout(1500);
  await page.getByRole("button", {name: "Submit"}).click();
  await page.waitForTimeout(2500);
  const outgoing = JSON.stringify(requests);
  expect(outgoing).not.toMatch(/dom-canary|private@example|private%40example/);
  for (const email of ["dom-canary@example.test", "private@example.test"]) {
    expect(outgoing).not.toContain(createHash("sha256").update(email).digest("base64url"));
  }
  expect(requests.some(r => /[?&]label=/.test(r.url))).toBe(false);
});

test("legacy v2 is never silently upgraded to expanded Google purposes",async({page})=>{
  const requests=await install(page,"v2.000");
  await page.context().clearCookies({name:"lilai_google_consent"});
  await page.context().addCookies([{name:"lilai_consent_v1",value:"v2.111",url:origin}]);
  await page.reload();await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(0);
  await setConsent(page,"v2.111");
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(1);
});

test("official Enhanced Conversions reference snippet control",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests:string[]=[];
  await page.route("**/*",async route=>{
    const request=route.request(),url=new URL(request.url());
    if(url.hostname==="lilaiireland.com") await route.fulfill({contentType:"text/html",body:'<!doctype html><title>Official snippet control</title>'});
    else {const script=googleScript(url);if(script!==undefined)await route.fulfill({contentType:"application/javascript",body:script});
      else {requests.push(request.url()+(request.postData()??""));await route.abort();}}
  });
  await page.goto(origin+"/consult");
  await page.evaluate(id=>{
    window.dataLayer=[];window.gtag=function(){window.dataLayer!.push(arguments)};
    window.gtag("consent","default",{ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("consent","update",{ad_storage:"granted",analytics_storage:"granted",ad_user_data:"granted",ad_personalization:"granted"});
    window.gtag("js",new Date());window.gtag("config","AW-17610996814");
    window.gtag("set","user_data",{email:"customer@example.test",phone_number:"+886912345678"});
    window.gtag("event","conversion",{send_to:"AW-17610996814/Ynp6CPHkhe4cEM74yc1B",transaction_id:id});
    const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id=AW-17610996814";document.head.append(script);
  },id);
  await page.waitForTimeout(7000);
  expect(requests.some(r=>r.includes("label=Ynp6CPHkhe4cEM74yc1B"))).toBe(true);
  expect(requests.join(" ")).not.toMatch(/customer@example|customer%40example|886912345678/);
  expect(requests.join(" ")).toContain(createHash("sha256").update("customer@example.test").digest("base64url"));
});

test("loaded official runtime stops on a failed consent save without losing the form",async({page})=>{
  test.skip(!process.env.GOOGLE_TAG_FIXTURE_DIR,"Requires original Google JS fixtures");
  const requests=await install(page,"v2.110","/consult",true);
  await page.waitForTimeout(1600);
  const before=requests.length;
  await page.evaluate(()=>{
    const cookie=document.cookie;
    Object.defineProperty(document,"cookie",{configurable:true,get:()=>cookie,set:()=>{throw new Error("blocked")}});
    dispatchEvent(new Event("lilai:consent-storage-error"));
  });
  await page.waitForTimeout(6000);
  expect(requests).toHaveLength(before);
  expect(await page.locator("#private").inputValue()).toBe("private@example.test");
  await expect(page.locator("meta[data-google-withdrawal]")).toHaveCount(1);
});
