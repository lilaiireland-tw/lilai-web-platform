import assert from "node:assert/strict";
import test from "node:test";
import { createAttributionTracker, ATTRIBUTION_STORAGE_KEY } from "../../src/lib/analytics/attribution";
import { sanitizeAttribution, APPROVED_ATTRIBUTION_POLICY, ATTRIBUTION_RETENTION_MS, CLICK_RETENTION_MS, MAX_HISTORY_BYTES, attributionBytes, cleanAttributionHistory, fitAttributionPayload, submissionAttribution } from "../../src/lib/analytics/attribution-schema";

const policy = { ...APPROVED_ATTRIBUTION_POLICY, enabled: true };
function fixture() {
  let now = Date.parse("2026-01-01T00:00:00.000Z"), analytics = true, advertising = true;
  const store = new Map<string, string>();
  const environment = { storage: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => { store.set(key,value); }, removeItem: (key: string) => { store.delete(key); } },
    now: () => now, consent: () => ({ version: "v2", analytics, advertising }) };
  const tracker = createAttributionTracker(environment, policy);
  const enter = (tags: string, handled = false) => tracker.capture(new URL(`https://lilaiireland.com/ireland-25-plus-8?${tags}`), handled);
  return { tracker, enter, store, environment, advance: (ms: number) => { now += ms; }, now: () => now,
    consent: (a: boolean, d: boolean) => { analytics = a; advertising = d; tracker.sync(); } };
}
test("Google -> Dcard -> IG -> LINE -> direct preserves first/last/history; same-channel new campaigns and real reentries are distinct", () => {
  const f = fixture();
  for (const tags of ["utm_source=google&utm_campaign=a&gclid=RAW_A", "utm_source=dcard&utm_campaign=b", "utm_source=instagram", "utm_source=line", "utm_source=line&utm_campaign=new", "utm_source=line&utm_campaign=new"]) {
    f.enter(tags); f.advance(1000);
  }
  f.enter(""); f.enter("utm_source=google", true);
  const snapshot = f.tracker.snapshot();
  assert.equal(snapshot.history.touches.length, 6); assert.equal(snapshot.history.touches[0].utm_source, "google");
  assert.equal(snapshot.data?.utm_source, "line"); assert.equal(snapshot.data?.gclid, null);
  assert.equal(new Set(snapshot.history.touches.map(touch => touch.touch_id)).size, 6);
  const reload = createAttributionTracker(f.environment, policy);
  assert.deepEqual(reload.snapshot().history, snapshot.history);
  f.enter("utm_source=other");
  assert.deepEqual(f.tracker.snapshot(snapshot).history, snapshot.history, "same attempt never incorporates later observations");
  assert.equal(f.tracker.snapshot().history.touches.length, 7);
});
test("each touch expires at 180 days; raw IDs expire at 90 days while advertising summaries/time survive; new visits never renew old time", () => {
  const f = fixture(); f.enter("utm_source=google&gclid=RAW_FIRST");
  f.advance(86400000); f.enter("utm_source=dcard");
  f.advance(CLICK_RETENTION_MS - 86400000 - 1);
  assert.equal(f.tracker.snapshot().history.touches[0].gclid, "RAW_FIRST");
  f.advance(1); let history = f.tracker.snapshot().history;
  assert.equal(history.touches[0].gclid, null); assert.deepEqual(history.touches[0].click_signals, ["gclid"]);
  assert.equal(history.touches[0].utm_source, "google");
  f.advance(ATTRIBUTION_RETENTION_MS - CLICK_RETENTION_MS);
  history = f.tracker.snapshot().history;
  assert.equal(history.touches.length, 1); assert.equal(history.touches[0].utm_source, "dcard");
  f.advance(86400000); assert.equal(f.tracker.snapshot().history.touches.length, 0);
});
test("purpose withdrawal redacts store and retry history irreversibly; ads-only has mandatory time and no analytics fields", () => {
  const f = fixture(); f.enter("utm_source=google&gclid=RAW_A"); const attempt = f.tracker.snapshot();
  f.consent(false, true); let history = f.tracker.snapshot(attempt).history;
  assert.equal(history.touches[0].utm_source, null); assert.equal(history.touches[0].landing_path, null); assert.ok(history.touches[0].source_captured_at);
  f.advance(CLICK_RETENTION_MS); assert.equal(f.tracker.snapshot(attempt).history.touches[0].gclid, null);
  assert.deepEqual(f.tracker.snapshot(attempt).history.touches[0].click_signals, ["gclid"]);
  f.consent(true,true); assert.equal(f.tracker.snapshot(attempt).history.touches[0].utm_source, null);
  f.consent(false,false); f.consent(true,true);
  assert.equal(f.tracker.snapshot(attempt).history.touches.length, 0); assert.equal(f.store.size, 0);
  f.enter("utm_source=google", true); assert.equal(f.store.size, 0);
});
test("server requires a precise per-touch UTC even for ads-only; invalid touches/fields do not block service", () => {
  const f = fixture(); f.enter("utm_source=google&gclid=RAW_A"); const original = f.tracker.snapshot().history;
  for (const source_captured_at of [undefined, null, "", "bad", "2026-01-01T00:00:00Z", "2026-01-02T00:00:00.000Z", "2025-01-01T00:00:00.000Z"]) {
    const history = { ...original, touches: [{ ...original.touches[0], source_captured_at }] };
    for (const cookie of ["v2.111", "v2.010"]) {
      const clean = sanitizeAttribution({ attributionHistory: history }, `lilai_consent_v1=${cookie}`, policy, f.now());
      assert.equal(clean.attributionStatus, "unconfirmed"); assert.equal(clean.attributionHistory?.touches.length, 0);
    }
  }
  for (const sourceCapturedAt of [undefined, null, ""]) assert.equal(sanitizeAttribution({ utmSource:"google",gclid:"RAW_A",sourceCapturedAt }, "lilai_consent_v1=v2.111", policy,f.now()).attributionStatus,"unconfirmed");
  const injected = { ...original, touches: [{ ...original.touches[0], utm_source:"=IMPORTXML()", gclid:"@pii.test", click_signals:[], landing_path:"/consult?token=private" }, original.touches[0], original.touches[0]] };
  const clean = cleanAttributionHistory(injected, original.consent, f.now());
  assert.equal(clean.touches.length,1); assert(!JSON.stringify(clean).includes("private"));
});
test("32 touches / 12 KiB bound and full UTF-8 request budget retain first/latest, mark gaps and never discard legal form text", () => {
  const short = fixture();
  for (let i=0;i<35;i++) { short.enter(`utm_source=s${i}`); short.advance(1); }
  const limited = short.tracker.snapshot().history;
  assert.equal(limited.touches.length,32); assert.equal(limited.touches[0].utm_source,"s0");
  assert.equal(limited.touches[1].utm_source,"s4"); assert.equal(limited.touches[31].utm_source,"s34"); assert.equal(limited.truncated,true);
  const f = fixture();
  for(let i=0;i<60;i++) { f.enter(`utm_source=s${i}&utm_campaign=${"a".repeat(100)}&gclid=${"b".repeat(256)}&gbraid=${"c".repeat(256)}&wbraid=${"d".repeat(256)}`); f.advance(1); }
  const snapshot=f.tracker.snapshot(), history=snapshot.history;
  assert(history.touches.length<=32); assert(attributionBytes(history)<=MAX_HISTORY_BYTES); assert.equal(history.truncated,true);
  assert.equal(history.touches[0].utm_source,"s0"); assert.equal(snapshot.data?.utm_source,"s59");
  const payload = { lifeChange:"字".repeat(7000), ...submissionAttribution(snapshot.data,history) };
  const fitted=fitAttributionPayload(payload,31744);
  assert.equal(fitted.lifeChange,payload.lifeChange); assert(attributionBytes(fitted)<=31744);
  assert.equal(fitted.attributionHistory?.touches[0].utm_source,"s0"); assert.equal(fitted.utmSource,"s59");
  assert.equal(attributionBytes({text:"字😀"}),new TextEncoder().encode(JSON.stringify({text:"字😀"})).length);
  assert.equal(JSON.parse(f.store.get(ATTRIBUTION_STORAGE_KEY)!).version,"attribution.v2");
});
