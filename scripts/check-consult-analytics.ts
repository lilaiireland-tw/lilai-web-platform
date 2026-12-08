import assert from "node:assert/strict";
import { createConsultAnalytics } from "../src/lib/analytics/consult";
import { trackConsultationConversion, CONSULTATION_CONVERSION_SEND_TO } from "../src/lib/analytics/google-ads";
import type { GoogleAdsWindow } from "../src/lib/analytics/google-ads";
const calls: unknown[][] = [];
const browser = { location: { hostname: "lilaiireland.com", href: "https://lilaiireland.com/consult" },
  document: { cookie: "lilai_consent_v1=v2.110; lilai_google_consent=v3.110" },
  __lilaiGoogleSend: (...args: unknown[]) => { calls.push(args); return true; } } as unknown as GoogleAdsWindow;
const runtime = { productionDeployment: true, measurementId: "G-06M3GS0WS0", browserWindow: browser };
const track = createConsultAnalytics(runtime);
const id = "11111111-1111-4111-8111-111111111111";
track("consult_form_start"); track("consult_form_start");
for (const n of [1,2,3,4,5,5]) { track("consult_step_view", n); track("consult_step_complete", n); }
track("consult_validation_error", 5); track("consult_submit_attempt"); track("consult_submit_attempt");
track("consult_submit_success", undefined, id); track("consult_submit_success", undefined, id);
assert.equal(calls.length, 15);
assert.equal(calls.filter(c => c[1] === "consult_submit_success").length, 1);
assert.equal((calls.at(-1)![2] as Record<string, unknown>).submission_id, id);
track("consult_submit_success", undefined, "private@example.test");
track("consult_step_view", 6);
assert.equal(calls.length, 15);
const guard = { sent: false };
assert.equal(trackConsultationConversion(guard, runtime, id), true);
assert.equal(trackConsultationConversion(guard, runtime, id), false);
assert.deepEqual(calls.at(-1), ["advertising", "conversion", { send_to: CONSULTATION_CONVERSION_SEND_TO, transaction_id: id }, undefined]);
for (const cookie of ["", "lilai_consent_v1=v1.111", "lilai_consent_v1=v2.000"]) {
  browser.document.cookie = cookie;
  createConsultAnalytics(runtime)("consult_submit_attempt");
  assert.equal(trackConsultationConversion({sent:false}, runtime, id), false);
}
assert.equal(calls.length, 16);
browser.document.cookie = "lilai_consent_v1=v2.110; lilai_google_consent=v3.110";
createConsultAnalytics({...runtime, productionDeployment:false})("consult_submit_attempt");
assert.equal(calls.length, 16);
console.log("PASS six funnel events, bounded steps, success ID allowlist, current v2 consent, independent Ads and deduplication");
