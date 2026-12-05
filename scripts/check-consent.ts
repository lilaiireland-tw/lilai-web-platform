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
    document: { cookie: `lilai_consent_v1=${encodeConsent(preferences)}` },
    __lilaiGoogleSend: (...args: unknown[]) => { calls.push(args); return true; } } as unknown as Window;
  assert.equal(sendGoogleEvent("analytics", "test", {}, browser), analytics);
  assert.equal(sendGoogleEvent("advertising", "test", {}, browser), advertising);
  browser.document.cookie = "lilai_consent_v1=v1.111";
  assert.equal(sendGoogleEvent("analytics", "test", {}, browser), false);
}
for (const path of ["/api/consult/unsubscribe?token=secret", "/consult?email=private%40example.test", "/consult#secret", "/my-account", "/consult?utm_campaign=private%40example.test", "/consult?unknown=secret"]) {
  assert.equal(googlePageContext(`https://lilaiireland.com${path}`), null, path);
}
assert.deepEqual(googlePageContext("https://lilaiireland.com/consult?utm_source=google&gclid=synthetic"), {
  page_location: "https://lilaiireland.com/consult", page_referrer: "", page_title: "/consult",
});
console.log("PASS v2 purpose matrix, v1 denied, personalization dependency, sensitive URL blocking and stripped URL context");
