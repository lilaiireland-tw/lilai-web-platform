import assert from "node:assert/strict";
import { encodeConsent, parseConsent, readCurrentConsentCookie, toGoogleConsent, DENIED_CONSENT, REJECTED_PREFERENCES } from "../src/lib/analytics/consent";
import { googlePageContext, sendGoogleEvent } from "../src/lib/analytics/google-measurement";
assert.equal(parseConsent("v1.abc"), null);
assert.equal(readCurrentConsentCookie("lilai_consent_v1=v1.111"), null);
assert.deepEqual(toGoogleConsent(REJECTED_PREFERENCES), DENIED_CONSENT);
for (const analytics of [false, true]) for (const advertising of [false, true]) for (const personalization of [false, true]) {
  const preferences = { analytics, advertising, personalization };
  const state = toGoogleConsent(preferences);
  assert.equal(state.ad_personalization, advertising && personalization ? "granted" : "denied");
  const calls: unknown[] = [];
  const browser = { location: { href: "https://lilaiireland.com/consult" },
    document: { cookie: `lilai_consent_v1=${encodeConsent(preferences)}; lilai_google_consent=${encodeConsent(parseConsent(encodeConsent(preferences))!).replace("v2.","v3.")}` },
    __lilaiGoogleSend: (...args: unknown[]) => { calls.push(args); return true; } } as unknown as Window;
  assert.equal(sendGoogleEvent("analytics", "test", {}, browser), analytics);
  assert.equal(sendGoogleEvent("advertising", "test", {}, browser), advertising);
  browser.document.cookie = "lilai_consent_v1=v1.111";
  assert.equal(sendGoogleEvent("analytics", "test", {}, browser), false);
}
for (const path of ["/consult?preview=true", "/?rest_route=/private", "/api/consult/unsubscribe?token=secret", "/wp-json/wp/v2/posts", "/my-account", "/students/jane-smith", "/private-token", "/checkout/order", "/consult/%40private.example"]) {
  assert.equal(googlePageContext(`https://lilaiireland.com${path}`), null, path);
}
for (const path of ["/consult?email=private%40example.test&utm_source=google", "/consult#secret", "/consult?utm_campaign=private%40example.test", "/consult?unknown=secret", "/2026/12/公開文章/?fbclid=unknown"]) {
  assert.ok(googlePageContext(`https://lilaiireland.com${path}`), path);
}
assert.deepEqual(googlePageContext("https://lilaiireland.com/consult?utm_source=google&gclid=synthetic", "", "", true), {
  page_location: "https://lilaiireland.com/consult?utm_source=google&gclid=synthetic", page_referrer: "", page_title: "/consult",
});

assert.deepEqual(googlePageContext("https://lilaiireland.com/consult?utm_source=google&gclid=synthetic", "", "", false), {
  page_location: "https://lilaiireland.com/consult?utm_source=google", page_referrer: "", page_title: "/consult",
});
assert.equal(googlePageContext("https://lilaiireland.com/consult?token=secret", "https://www.google.com/search?q=private")?.page_referrer, "https://www.google.com/search?q=private");
assert.equal(googlePageContext("https://lilaiireland.com/consult", "https://lilaiireland.com/other?token=secret")?.page_referrer, "");
assert.equal(googlePageContext("https://lilaiireland.com/consult", "https://private.example.com/person")?.page_referrer, "");
console.log("PASS Google v3 purpose matrix, preserved CRM v2 and public URL/referrer guards");
