import assert from "node:assert/strict";
import { test } from "node:test";
import { ACCEPTED_PREFERENCES, encodeConsent, parseConsent, readCurrentConsentCookie } from "../../src/lib/analytics/consent";
import { readGoogleConsentCookie, saveGoogleConsentCookie } from "../../src/lib/analytics/google-consent";
import { googlePageContext, googleUserData } from "../../src/lib/analytics/google-measurement";

for (const bits of ["000", "001", "010", "011", "100", "101", "110", "111"]) test(`Google scope v3 requires explicit renewal: ${bits}`, () => {
  const preferences = parseConsent("v2." + bits)!;
  const legacy = "lilai_consent_v1=" + encodeConsent(preferences);
  assert.equal(readGoogleConsentCookie(legacy), null);
  assert.deepEqual(readGoogleConsentCookie(legacy + "; lilai_google_consent=" + encodeConsent(preferences).replace("v2.", "v3.")), preferences);
  assert.equal(readGoogleConsentCookie(legacy + "; lilai_google_consent=v2." + bits), null);
  assert.equal(readGoogleConsentCookie(legacy + "; lilai_google_consent=%ZZ"), null);
});

test("v3 stores a bounded scope receipt and keeps the unchanged v2 CRM projection", () => {
  const jar = new Map<string, string>();
  const writes: string[] = [];
  const document = { get cookie() { return [...jar].map(([key, value]) => key + "=" + value).join("; "); },
    set cookie(value: string) { writes.push(value); const pair=value.split(";")[0]; jar.set(pair.split("=")[0], pair.split("=")[1]); } };
  saveGoogleConsentCookie(document, ACCEPTED_PREFERENCES);
  assert.deepEqual(readCurrentConsentCookie(document.cookie), ACCEPTED_PREFERENCES);
  assert.deepEqual(readGoogleConsentCookie(document.cookie), ACCEPTED_PREFERENCES);
  assert.ok(writes.every(value => value.includes("Max-Age=15552000; SameSite=Lax; Secure")));
  jar.set("lilai_consent_v1", "v2.000");
  assert.equal(readGoogleConsentCookie(document.cookie), null);
  jar.delete("lilai_consent_v1");
  assert.equal(readGoogleConsentCookie(document.cookie), null);
});

test("only valid email and an explicit international phone enter official user_data", () => {
  assert.deepEqual(googleUserData({ email:"  Customer@Example.test ", phone:"+886 (912) 345-678" }), {email:"customer@example.test",phone_number:"+886912345678"});
  assert.deepEqual(googleUserData({ email:"customer@example.test",phone:"0912345678" }), {email:"customer@example.test"});
  assert.deepEqual(googleUserData({ email:"bad\nemail@example.test",phone:"+886912345678" }), {});
  assert.deepEqual(googleUserData({phone:"+886912345678"}), {});
  assert.deepEqual(googleUserData(), {});
});

test("public campaign/linker/referral and WordPress routes survive without private URL data", () => {
  const href="https://lilaiireland.com/article.html?utm_source=google&utm_campaign=Winter%3A+Sale&utm_id=launch&gclid=synthetic&dclid=other&_gl=1*abc&email=private%40example.test&token=secret&unknown=value";
  const context=googlePageContext(href,"https://referral.example.test/article.html?utm_source=social")!;
  const url=new URL(context.page_location);
  for (const key of ["utm_source","utm_campaign","utm_id","gclid","dclid","_gl"]) assert.ok(url.searchParams.has(key),key);
  for (const key of ["email","token","unknown"]) assert.ok(!url.searchParams.has(key),key);
  assert.equal(googlePageContext(href,"","Public article title")?.page_title,"Public article title");
  assert.equal(googlePageContext(href,"","private@example.test")?.page_title,"/article.html");
  assert.equal(context.page_referrer,"https://referral.example.test/article.html?utm_source=social");
  assert.equal(googlePageContext(href,"https://referral.example.test/?gad_campaignid=123456789012")?.page_referrer,"https://referral.example.test/?gad_campaignid=123456789012");
  assert.ok(googlePageContext("https://lilaiireland.com/?utm_id=123456789012")?.page_location.includes("utm_id=123456789012"));
  assert.equal(googlePageContext(href,"http://192.168.1.1/")?.page_referrer,"");
  assert.ok(googlePageContext("https://lilaiireland.com/index.php?p=123"));
  assert.ok(googlePageContext("https://lilaiireland.com/?s=language+school"));
  for (const path of ["/api/consult/unsubscribe?token=secret","/private/customer-record","/my-account","/checkout/order","/wp-login.php"]) {
    assert.equal(googlePageContext("https://lilaiireland.com"+path),null,path);
  }
  assert.equal(googlePageContext("https://lilaiireland.com/consult","https://referral.example.test/?token=secret")?.page_referrer,"");
});
