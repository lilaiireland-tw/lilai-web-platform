import { writeFileSync } from "node:fs";
import { type ReportInput, STAGES } from "../../scripts/marketing-report/model";

const touch = (id: string, source: string, at: string) => ({ touch_id: id, utm_source: source, utm_medium: "paid", utm_campaign: "autumn",
  utm_content: "article", utm_term: "language school", landing_path: "/consult", source_captured_at: at,
  gclid: "synthetic_raw_click_DO_NOT_EXPORT", click_signals: ["gclid"] });
export const first = touch("touch_google", "google", "2026-10-01T00:00:00.000Z");
export const second = touch("touch_dcard", "dcard", "2026-10-05T00:00:00.000Z");
export const third = touch("touch_ig", "instagram", "2026-10-21T00:00:00.000Z");
const history = (touches: unknown[], truncated = false) => ({ version: "attribution.v2", truncated,
  consent: { version: "v2", policyVersion: "agreement-reference.v2.1", analytics: true, advertising: true }, touches });
function assessment(id: string, address: string, at: string, channels: string[], touches: unknown[]) {
  return { submissionId: id, Email: address, receivedAt: at, discoveryChannels: JSON.stringify(channels),
    attributionHistory: JSON.stringify(history(touches)), attributionStatus: touches.length ? "captured" : "unconfirmed",
    contractVersion: "free-assessment.v1", consentSource: "free_assessment", privacyNoticeVersion: "agreement-reference.v2.1",
    consentTextVersion: "free-assessment-consent.v2", consentTimestamp: at, contactConsent: true, contactConsentState: "granted",
    marketingConsent: true, marketingConsentState: "granted", Name: "SYNTHETIC DO NOT EXPORT", feedbackProof: "synthetic-secret-DO-NOT-EXPORT" };
}
export function fixture(): ReportInput {
  const a = assessment("A1", " Alpha@example.test ", "2026-10-10T00:00:00.000Z", ["dcard", "instagram"], [first, second]);
  const a2 = assessment("A2", "alpha@example.test", "2026-10-30T00:00:00.000Z", [], [first, second, third]);
  const legacy = { submissionId: "C1", Email: "legacy@example.test", receivedAt: "2026-10-12T00:00:00.000Z", discoverySource: "dcard",
    utmSource: "legacy_campaign", sourceCapturedAt: "2026-10-11T00:00:00.000Z" };
  const declined = { ...assessment("D1", "declined@example.test", "2026-10-15T00:00:00.000Z", ["unknown"], []),
    contactConsent: false, contactConsentState: "declined", marketingConsent: false, marketingConsentState: "declined", attributionHistory: null, attributionStatus: "not_authorized" };
  const unlinked = assessment("E1", "", "2026-10-16T00:00:00.000Z", [], []);
  const signup = [{ reference_code: "ST-SYNTHETIC-A", email: "alpha@example.test", service_type: "direct_application", created_at: "2026-10-22T00:00:00.000Z",
    updated_at: "2026-10-22T00:00:00.000Z", crm_status: "deposit_pending", discovery_channels_json: '["google_ads"]',
    attribution_history_json: JSON.stringify(history([first, second, third], true)), attribution_status: "captured", agreements_json: '{"agreement-0":true}' },
  { reference_code: "ST-SYNTHETIC-B", email: "beta@example.test", service_type: "consultation", created_at: "2026-10-23T00:00:00.000Z",
    crm_status: "new", discovery_channels_json: null, discovery_source: "", attribution_history_json: null }];
  return { assessmentRows: [a, a2, legacy, declined, unlinked], signupPages: [{ ok: true, applications: signup, total: 2, pagination: { offset: 0, limit: 100 } }],
    approvedPolicies: [{ privacyNoticeVersion: "agreement-reference.v2.1", consentTextVersion: "free-assessment-consent.v2", evidenceRef: "synthetic-approval" }],
    suppression: { complete: true, checkedAt: "2026-12-06T00:00:00.000Z", evidenceRef: "synthetic-full-suppression-check", contactEmails: [], marketingEmails: [] },
    operations: [{ submissionKey: "signup:ST-SYNTHETIC-A", observedAt: "2026-12-05T00:00:00.000Z", evidenceRef: "synthetic-service-record", currentStatus: "enrolled", consultedAt: "2026-10-28T00:00:00.000Z",
      stages: { contacted: { reached: true, at: "2026-10-23T00:00:00.000Z" }, replied: { reached: true, at: "2026-10-24T00:00:00.000Z" },
        qualified: { reached: true, at: "2026-10-25T00:00:00.000Z" }, consultation_booked: { reached: true, at: "2026-10-26T00:00:00.000Z" },
        deposit_paid: { reached: true, at: "2026-11-01T00:00:00.000Z" }, won: { reached: true, at: "2026-11-10T00:00:00.000Z" } } },
    { submissionKey: "assessment:C1", observedAt: "2026-12-05T00:00:00.000Z", evidenceRef: "synthetic-check", stages: Object.fromEntries(STAGES.map(s => [s, { reached: false }])) }],
    costs: [{ from: "2026-10-01T00:00:00.000Z", until: "2026-11-01T00:00:00.000Z", channel: "google", campaign: "autumn", currency: "TWD", adSpend: 100, otherAcquisitionCost: 20, evidenceRef: "synthetic-invoice" }],
    query: { from: "2026-10-01T00:00:00.000Z", until: "2026-11-01T00:00:00.000Z", asOf: "2026-12-06T00:00:00.000Z", cohort: "first_submission" } };
}
if (process.argv[1]?.replaceAll("\\", "/").endsWith("/fixtures.ts") && process.argv[2]) {
  writeFileSync(process.argv[2], JSON.stringify(fixture(), null, 2) + "\n", { flag: "wx", mode: 0o600 });
}
