import { createHash } from "node:crypto";
import { googleScript } from "../google-basic-consent/vendor";
import { ga4Events, type GoogleRequest } from "../google-basic-consent/requests";
import { test, expect, type Page } from "@playwright/test";
const origin="https://lilaiireland.com";
async function commands(page:Page) {
  return page.evaluate(()=>(window.dataLayer??[]).map(c=>Array.from(c as IArguments))) as Promise<[string,string,Record<string,unknown>][]>;
}
for(const intent of ["direct_application","consultation"] as const) test(`Signup ${intent}: valid ACK IDs, invalid ACK, retries and both purposes`,async({page})=>{
  const google:string[]=[];
  const transports:GoogleRequest[]=[];
  const writes:{body:any;key:string}[]=[];
  let valid=false;
  await page.context().addCookies([{name:"lilai_consent_v1",value:"v2.110",url:origin},{name:"lilai_google_consent",value:"v3.110",url:origin}]);
  await page.route("**/*",async route=>{
    const request=route.request(),url=new URL(request.url());
    if(url.hostname==="lilaiireland.com" && url.pathname==="/language-school-signup/api/turnstile-config") await route.fulfill({json:{siteKey:"fixture-site-key"}});
    else if(url.hostname==="lilaiireland.com" && url.pathname==="/language-school-signup/api/applications") {
      writes.push({body:request.postDataJSON(),key:request.headers()["idempotency-key"]});
      await route.fulfill({json:valid?{ok:true,submissionId:"ST-888001"}:{ok:false,submissionId:"ST-888001"}});
    } else if(url.hostname==="challenges.cloudflare.com") await route.fulfill({contentType:"application/javascript",body:`window.turnstile={render(container,options){window.fixtureCallback=options.callback;setTimeout(()=>options.callback('fixture-token'),0);return 'fixture'},remove(){},reset(){setTimeout(()=>window.fixtureCallback('fixture-token'),0)}};window.dispatchEvent(new Event('load'));`});
    else if(url.hostname==="lilaiireland.com") {
      const response=await route.fetch({url:`http://127.0.0.1:3101${url.pathname}${url.search}`,maxRedirects:0});await route.fulfill({response});
    } else {
      const script=googleScript(url);
      if(script!==undefined) await route.fulfill({contentType:"application/javascript",body:script});
      else {transports.push({url:request.url(),method:request.method(),body:request.postData()??""});google.push(request.url()+"&"+(request.postData()??""));await route.abort();}
    }
  });
  await page.goto(`${origin}/language-school-signup/?intent=${intent}#direct-application-form`);
  await page.locator("#chineseName").fill("Synthetic Private Name");
  await page.locator("#email").fill("private@example.test");await page.locator("#phone").fill("+886912345678");
  await page.locator("#currentLocation").selectOption({label:"台灣"});await page.getByRole("button",{name:/下一步/}).click();
  await page.locator("#preferredCity").selectOption({label:intent==="consultation"?"尚未確定":"Dublin"});
  if(intent==="direct_application") await page.locator("#preferredSchool").selectOption({label:"ISI Dublin"});
  await page.locator("#courseType").selectOption({index:1});
  if(intent==="direct_application") await page.locator("#expectedStartMonth").fill("2027-06");else await page.locator("#expectedStartMonth").selectOption({label:"尚未確定"});
  await page.locator("#courseDuration").selectOption({index:1});await page.locator("#accommodationNeeded").selectOption({label:"不需要"});
  await page.getByRole("button",{name:/下一步/}).click();
  await page.locator(`input[name="${intent==="consultation"?"consultationGoal":"decisionStage"}"]`).first().check();
  await page.locator("#budgetRange").selectOption({index:1});
  for(const checkbox of await page.locator('.agreements input[type="checkbox"]').all())await checkbox.check();
  const submit=page.locator('form.application-form button[type="submit"]');await submit.click();
  await expect.poll(()=>writes.length).toBe(1);await expect(submit).toBeEnabled();
  expect((await commands(page)).filter(c=>c[0]==="event" && (c[1]==="conversion" || c[1].endsWith("_submit")))).toHaveLength(0);
  valid=true;await submit.evaluate((button:HTMLButtonElement)=>{button.click();button.click()});
  await expect(page.getByRole("heading",{name:intent==="consultation"?"已收到你的一對一諮詢需求":"已收到你的直接報名需求"})).toBeVisible();
  await expect.poll(async()=>(await commands(page)).filter(c=>c[1]==="conversion").length).toBe(1);
  const recorded=await commands(page),event=recorded.find(c=>c[1]===(intent==="consultation"?"consultation_request_submit":"direct_application_submit"))!;
  expect(event[2].submission_id).toBe("ST-888001");expect(event[2].service_type).toBe(intent);
  expect(recorded.find(c=>c[1]==="conversion")![2]).toMatchObject({transaction_id:`${intent}:ST-888001`,send_to:intent==="consultation"?"AW-17610996814/b4bzCNrO-u0cEM74yc1B":"AW-17610996814/MeKhCKz2-e0cEM74yc1B"});
  if(process.env.GOOGLE_TAG_FIXTURE_DIR) {
    await page.waitForTimeout(6500);
    const successEvents=ga4Events(transports).filter(event=>event.get("en")===(intent==="consultation"?"consultation_request_submit":"direct_application_submit"));
    expect(successEvents.map(event=>event.get("ep.submission_id"))).toEqual(["ST-888001"]);
    expect(google.some(hit=>hit.includes("label="+(intent==="consultation"?"b4bzCNrO-u0cEM74yc1B":"MeKhCKz2-e0cEM74yc1B")) && hit.includes("oid="+encodeURIComponent(intent+":ST-888001")))).toBe(true);
    expect(google.filter(hit=>hit.includes("/pagead/conversion/") && hit.includes("label="+(intent==="consultation"?"b4bzCNrO-u0cEM74yc1B":"MeKhCKz2-e0cEM74yc1B")))).toHaveLength(1);
    expect(google.join(" ")).not.toMatch(/private%40|private@example|Synthetic%20Private|0900000000|attributionHistory/);
    expect.soft(google.filter(hit=>hit.includes("/pagead/")).join(" ")).toContain(createHash("sha256").update("private@example.test").digest("base64url"));
    expect.soft(google.filter(hit=>hit.includes("/pagead/")).join(" ")).toContain(createHash("sha256").update("+886912345678").digest("base64url"));
  }
  expect(writes).toHaveLength(2);expect(writes[1].key).toBe(writes[0].key);
  expect(JSON.stringify(recorded.map(([command,event,{user_data,...parameters} = {}])=>[command,event,parameters]))).not.toMatch(/private@example|Synthetic Private|0900000000|consultationGoal|decisionStage/);
});
