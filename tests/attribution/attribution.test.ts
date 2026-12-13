import assert from "node:assert/strict";
import test from "node:test";
import { APPROVED_ATTRIBUTION_POLICY, ATTRIBUTION_STORAGE_KEY, CLICK_FIELDS, UTM_FIELDS, createAttributionTracker, legacySignupAttribution, readAttributionConsent, captureAttributionEntry } from "../../src/lib/analytics/attribution";
import { DISCOVERY_CODES } from "../../src/lib/discovery";

const policy = { consentVersion: "v2", retentionMs: 180 * 86400000 };
const landing = "https://lilaiireland.com/ireland-25-plus-8?utm_source=google&utm_medium=cpc&utm_campaign=25plus8&utm_content=ad_a&utm_term=ireland&gclid=click_a&gbraid=braid_a&wbraid=web_a";
function fixture() {
  const values = new Map<string, string>();
  let cookie = "lilai_consent_v1=v2.110";
  let now = Date.parse("2026-12-04T15:00:00Z");
  const environment = {
    storage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } },
    consent: () => readAttributionConsent(cookie), now: () => now,
  };
  const tracker = createAttributionTracker(environment, policy);
  return { values, environment, tracker, consent: (value: string) => { cookie = `lilai_consent_v1=${value}`; tracker.sync(); }, advance: (ms: number) => { now += ms; } };
}

test("production is disabled; legacy consent never authorizes the new purpose", () => {
  assert.equal(APPROVED_ATTRIBUTION_POLICY.retentionMs, 180 * 86400000);
  assert.equal(APPROVED_ATTRIBUTION_POLICY.enabled, false);
  const f = fixture();
  for (const cookie of ["", "v1.111", "v2.000", "bad"]) {
    f.consent(cookie);
    f.tracker.capture(new URL(landing));
    assert.equal(f.tracker.snapshot().data, null);
    assert.equal(f.values.size, 0);
  }
  const disabled = createAttributionTracker(f.environment, null);
  f.consent("v2.111");
  disabled.capture(new URL(landing));
  assert.equal(disabled.snapshot().data, null);
  const legacyPolicy = createAttributionTracker(f.environment, { ...policy, consentVersion: "v1" });
  f.consent("v1.111"); legacyPolicy.capture(new URL(landing));
  assert.equal(legacyPolicy.snapshot().data, null);
});

for (const bits of ["000", "100", "010", "110", "111"]) test(`consent matrix ${bits}`, () => {
  const f = fixture(); f.consent(`v2.${bits}`);
  f.tracker.capture(new URL(landing));
  const data = f.tracker.snapshot().data;
  if (bits === "000") return assert.equal(data, null);
  for (const key of UTM_FIELDS) assert.equal(!!data?.[key], bits[0] === "1");
  for (const key of CLICK_FIELDS) assert.equal(!!data?.[key], bits[1] === "1");
  assert.equal(data?.landing_path, bits[0] === "1" ? "/ireland-25-plus-8" : null);
  assert.equal(!!data?.source_captured_at, true);
});

test("25+8 to both forms and both signup intents: navigation, reload, back and fresh document preserve source", () => {
  const f = fixture();
  assert.equal(f.tracker.capture(new URL(landing)), true);
  const original = f.tracker.snapshot();
  f.advance(1000);
  f.tracker.capture(new URL(landing), true);
  for (const path of ["/", "/wordpress-article/", "/consult", "/language-school-signup/?intent=direct_application", "/language-school-signup/?intent=consultation"]) {
    f.tracker.capture(new URL(path, landing));
    const freshDocument = createAttributionTracker(f.environment, policy);
    assert.deepEqual(freshDocument.snapshot().data, original.data);
  }
});

test("new tagged entrance replaces the whole campaign; missing and invalid fields stay null", () => {
  const f = fixture(); f.tracker.capture(new URL(landing));
  const first = f.tracker.snapshot(); f.advance(1000);
  f.tracker.capture(new URL("https://lilaiireland.com/?utm_source=instagram&wbraid=new_click"));
  const next = f.tracker.snapshot().data!;
  assert.equal(next.utm_source, "instagram"); assert.equal(next.wbraid, "new_click");
  for (const key of ["utm_campaign", "utm_medium", "utm_content", "utm_term", "gclid", "gbraid"] as const) assert.equal(next[key], null);
  assert.notEqual(next.source_captured_at, first.data?.source_captured_at);
  assert.deepEqual(f.tracker.snapshot(first).data, first.data, "same attempt keeps its original campaign");
  f.consent("v2.010");
  f.tracker.capture(new URL("https://lilaiireland.com/?utm_source=another_campaign"));
  assert.equal(f.tracker.snapshot().data?.wbraid, "new_click", "a denied new touch does not destroy earlier lawful history");
});

test("common campaign text survives while personal values and duplicate fields are ignored", () => {
  const f = fixture();
  f.tracker.capture(new URL("https://lilaiireland.com/consult?utm_source=google&utm_campaign=Winter%20Sale%20%E6%84%9B%E7%88%BE%E8%98%AD&email=private%40example.test&utm_term=private%40example.test&utm_medium=cpc&utm_medium=duplicate"));
  const data = f.tracker.snapshot().data;
  assert.equal(data?.utm_source, "google");
  assert.equal(data?.utm_campaign, "Winter Sale 愛爾蘭");
  assert.equal(data?.utm_term, null);
  assert.equal(data?.utm_medium, null);
});

test("withdrawal clears storage and retry snapshots, regrant does not resurrect denied fields", () => {
  const f = fixture(); f.tracker.capture(new URL(landing)); const attempt = f.tracker.snapshot();
  f.consent("v2.010");
  assert.equal(attempt.data?.utm_source, null, "withdrawal immediately erases the pending snapshot");
  f.consent("v2.110");
  const retry = f.tracker.snapshot(attempt);
  assert.equal(retry.data?.utm_source, null); assert.equal(retry.data?.gclid, "click_a");
  f.consent("v2.000"); f.consent("v2.110");
  assert.equal(f.tracker.snapshot(attempt).data, null);
  assert.equal(f.values.size, 0);
  assert.equal(f.tracker.capture(new URL(landing), true), true);
  assert.equal(f.tracker.snapshot().data, null);
});

test("fixed expiry does not slide; analytics and advertising-only snapshots expire", () => {
  for (const bits of ["110", "010"]) {
    const f = fixture(); f.consent(`v2.${bits}`); f.tracker.capture(new URL(landing));
    const first = f.tracker.snapshot();
    f.advance(policy.retentionMs - 1); assert.ok(f.tracker.snapshot(first).data);
    f.advance(1); assert.equal(f.tracker.snapshot().data, null);
    assert.equal(f.tracker.snapshot(first).data, null); assert.equal(f.values.size, 0);
  }
});

test("expired consent cookie clears stored data and retry metadata without restoration", () => {
  const f = fixture(); f.tracker.capture(new URL(landing)); const attempt = f.tracker.snapshot();
  f.consent("");
  assert.equal(f.values.size, 0);
  assert.equal(f.tracker.snapshot(attempt).capturedAt, null);
  f.consent("v2.110");
  assert.equal(f.tracker.snapshot(attempt).data, null);
});

test("no tags remains unknown, bad input is ignored, raw URL/referrer/PII/token is never copied", () => {
  const f = fixture(); f.tracker.capture(new URL("https://lilaiireland.com/consult?email=private%40example.test&token=secret"));
  assert.equal(f.tracker.snapshot().data, null);
  f.tracker.capture(new URL("https://lilaiireland.com/consult/unsubscribe?utm_source=private%40example.test&utm_medium=%3DIMPORTXML&gclid=" + "a".repeat(257)));
  assert.equal(f.values.size, 0);
  f.tracker.capture(new URL("https://lilaiireland.com/consult/unsubscribe?utm_source=google&utm_medium=a&utm_medium=b&token=private"));
  const data = f.tracker.snapshot().data!;
  assert.equal(data.utm_medium, null); assert.equal(data.landing_path, null);
  assert.deepEqual(Object.keys(data).sort(), [...UTM_FIELDS, ...CLICK_FIELDS, "landing_path", "source_captured_at"].sort());
  assert.ok(!JSON.stringify(data).includes("private"));
});

test("malformed/future/obsolete storage and blocked browser storage fail closed", () => {
  const f = fixture();
  for (const raw of ["{", "null", JSON.stringify({ version: "old" }), JSON.stringify({ version: policy.consentVersion, capturedAt: Date.now() + 1e12, data: {} })]) {
    f.values.set(ATTRIBUTION_STORAGE_KEY, raw); assert.equal(f.tracker.snapshot().data, null); assert.equal(f.values.size, 0);
  }
  const blocked = createAttributionTracker({ ...f.environment, storage: { getItem() { throw Error(); }, setItem() { throw Error(); }, removeItem() { throw Error(); } } }, policy);
  assert.doesNotThrow(() => blocked.capture(new URL(landing)));
  assert.equal(blocked.snapshot().data, null);
});

test("candidate fixtures keep Dcard independent from real source; Signup payload preserves all supported tracking fields", () => {
  const f = fixture(); f.tracker.capture(new URL(landing));
  for (const formType of ["free_assessment", "direct_application", "consultation"]) for (const discoveryChannels of [[], ["instagram", "dcard", "google_ads"], DISCOVERY_CODES]) {
    const candidate = { submission_id: "synthetic-id", form_type: formType, attribution: f.tracker.snapshot().data, discoveryChannels, discoveryOther: "" };
    assert.equal(candidate.attribution?.utm_source, "google"); assert.deepEqual(candidate.discoveryChannels, discoveryChannels);
  }
  assert.deepEqual(Object.keys(legacySignupAttribution(f.tracker.snapshot())).sort(), ["utmSource", "utmMedium", "utmCampaign", "utmContent", "utmTerm", "gclid", "gbraid", "wbraid", "sourceCapturedAt", "landingPageUrl", "attributionHistory"].sort());
  assert.equal(legacySignupAttribution(f.tracker.snapshot()).landingPageUrl, "https://lilaiireland.com/ireland-25-plus-8");
  f.consent("v2.000");
  assert.ok(Object.entries(legacySignupAttribution(f.tracker.snapshot())).every(([key, value]) => key === "attributionHistory" || value === ""));
});


for (const source of ["facebook", "instagram", "meta", "fb", "ig"]) test(`existing UTM accepts ${source} paid social through campaign to assessment`, () => {
  const f = fixture();
  f.tracker.capture(new URL(`https://lilaiireland.com/december-departure-2026/?utm_source=${source}&utm_medium=paid_social&utm_campaign=123456789012&utm_content=234567890123&utm_term=345678901234&fbclid=excluded`));
  const original = f.tracker.snapshot();
  assert.equal(original.data?.utm_source, source);
  assert.equal(original.data?.utm_medium, "paid_social");
  assert.equal(original.data?.utm_campaign, "123456789012");
  assert.equal(original.data?.utm_content, "234567890123");
  assert.equal(original.data?.utm_term, "345678901234");
  f.tracker.capture(new URL("https://lilaiireland.com/consult/"));
  assert.deepEqual(f.tracker.snapshot().data, original.data);
  assert(!JSON.stringify(original).includes("fbclid"));
  f.advance(181 * 86400000);
  assert.equal(f.tracker.snapshot().data, null);
});


test("same-purpose notice renewal preserves full history, first/last touch and original expiry without another UTM touch", () => {
  const f = fixture();
  f.tracker.capture(new URL(landing));
  f.advance(86400000);
  f.tracker.capture(new URL(landing.replace("ad_a", "ad_b")));
  const original = f.tracker.snapshot();
  const originalStorage = f.values.get(ATTRIBUTION_STORAGE_KEY);
  const history = { state: { lilaiAttributionHandled: true, lilaiAttributionUrl: landing } as object, replaceState(value: object) { this.state = value; } };
  const priorWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { href: landing }, history } });
  try {
    captureAttributionEntry(f.tracker); // Existing document arrival is already marked.
    assert.equal(f.values.get(ATTRIBUTION_STORAGE_KEY), originalStorage);
    const before = f.values.get(ATTRIBUTION_STORAGE_KEY);
    const snapshot = f.tracker.snapshot();
    f.advance(86400000);
    f.consent("v2.110");
    captureAttributionEntry(f.tracker);
    assert.equal(f.values.get(ATTRIBUTION_STORAGE_KEY), before);
    assert.deepEqual(f.tracker.snapshot().history, snapshot.history);
    assert.equal(f.tracker.snapshot().history.touches[0].source_captured_at, original.history.touches[0].source_captured_at);
    f.advance(89 * 86400000);
    assert.equal(f.tracker.snapshot().history.touches[0].gclid, null);
    f.advance(90 * 86400000);
    assert.equal(f.tracker.snapshot().data, null);
  } finally {
    if (priorWindow) Object.defineProperty(globalThis, "window", priorWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
  assert.ok(originalStorage);
});
