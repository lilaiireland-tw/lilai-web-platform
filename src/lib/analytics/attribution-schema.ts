import { readConsentRecord } from "./consent";
import { ATTRIBUTION_POLICY_VERSION, ATTRIBUTION_RETENTION_MS, ATTRIBUTION_FIELDS, cleanAttributionHistory, lastAttribution, submissionAttribution, type AttributionConsent } from "./attribution-history";
export * from "./attribution-history";

export type AttributionPolicy = { consentVersion: string; retentionMs: number; enabled?: boolean };
// Final approved settings; #67 enables this exact marker after release evidence/acceptance.
export const APPROVED_ATTRIBUTION_POLICY: AttributionPolicy = {
  consentVersion: "v2", retentionMs: ATTRIBUTION_RETENTION_MS,
  enabled: process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE === ATTRIBUTION_POLICY_VERSION,
};
export type AttributionStatus = "captured" | "unconfirmed" | "not_authorized";

export function attributionConsent(cookie: string, enabled = APPROVED_ATTRIBUTION_POLICY.enabled): AttributionConsent {
  const record = readConsentRecord(cookie);
  const valid = enabled && record?.version === "v2";
  return { version: record?.version ?? null, policyVersion: ATTRIBUTION_POLICY_VERSION,
    analytics: !!(valid && record?.preferences.analytics), advertising: !!(valid && record?.preferences.advertising) };
}

export function sanitizeAttribution(input: Record<string, unknown>, cookie: string, policy = APPROVED_ATTRIBUTION_POLICY, now = Date.now()) {
  const consent = attributionConsent(cookie, policy?.consentVersion === "v2" && policy.enabled !== false);
  const legacy = Object.fromEntries(Object.entries(ATTRIBUTION_FIELDS).map(([key, field]) => [field, input[key]]));
  const historyInput = input.attributionHistory ?? { version: "attribution.v2", touches: [{ ...legacy, touch_id: `legacy_${Date.parse(String(input.sourceCapturedAt))}` }] };
  const history = cleanAttributionHistory(historyInput, consent, now);
  const attributionHistory = "attributionHistory" in input || history.touches.length ? history : null;
  const attributionStatus: AttributionStatus = !consent.analytics && !consent.advertising ? "not_authorized" : history.touches.length ? "captured" : "unconfirmed";
  return { ...submissionAttribution(lastAttribution(history)), attributionHistory, attributionStatus };
}
