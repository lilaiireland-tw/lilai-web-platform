import { readConsentRecord } from "./consent";

export const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export const CLICK_FIELDS = ["gclid", "gbraid", "wbraid"] as const;
export type Attribution = Record<(typeof UTM_FIELDS)[number] | (typeof CLICK_FIELDS)[number] | "landing_path" | "source_captured_at", string | null>;
export type AttributionPolicy = { consentVersion: string; retentionMs: number };
// Alex must approve the purpose/version, policy evidence and retention before enabling capture.
export const APPROVED_ATTRIBUTION_POLICY: AttributionPolicy | null = null;
export const ATTRIBUTION_FIELDS = {
  utmSource: "utm_source", utmMedium: "utm_medium", utmCampaign: "utm_campaign", utmContent: "utm_content", utmTerm: "utm_term",
  gclid: "gclid", gbraid: "gbraid", wbraid: "wbraid", landingPath: "landing_path", sourceCapturedAt: "source_captured_at",
} as const;
export type SubmissionAttribution = Record<keyof typeof ATTRIBUTION_FIELDS, string | null>;
export type AttributionStatus = "captured" | "unconfirmed" | "not_authorized";

export function attributionTag(value: unknown, click = false): string | null {
  return typeof value === "string" && value.length <= (click ? 256 : 100) &&
    /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(value) ? value : null;
}

export function attributionLandingPath(path: unknown): string | null {
  return typeof path === "string" && path.length <= 200 && /^\/(?:[a-z0-9_-]+\/?)*$/.test(path) &&
    !/(?:unsubscribe|token|feedback|\/api(?:\/|$)|wp-admin|wp-login|my-account|checkout)/i.test(path) ? path : null;
}

export function submissionAttribution(data: Attribution | null): SubmissionAttribution {
  return Object.fromEntries(Object.entries(ATTRIBUTION_FIELDS).map(([key, field]) => [key, data?.[field] ?? null])) as SubmissionAttribution;
}

// Only the receiving server's cookie and approved policy grant tracking permission.
export function sanitizeAttribution(input: Record<string, unknown>, cookie: string, policy = APPROVED_ATTRIBUTION_POLICY, now = Date.now()) {
  const consent = readConsentRecord(cookie);
  const valid = policy && policy.consentVersion !== "v1" && policy.retentionMs > 0 && Number.isSafeInteger(policy.retentionMs) && consent?.version === policy.consentVersion;
  const analytics = !!(valid && consent?.preferences.analytics);
  const advertising = !!(valid && consent?.preferences.advertising);
  const data = submissionAttribution(null);
  const time = typeof input.sourceCapturedAt === "string" ? Date.parse(input.sourceCapturedAt) : NaN;
  const validTime = Number.isFinite(time) && new Date(time).toISOString() === input.sourceCapturedAt && time <= now && !!policy && now - time < policy.retentionMs;
  const stale = input.sourceCapturedAt != null && input.sourceCapturedAt !== "" && !validTime;
  if (!stale) {
    for (const key of ["utmSource", "utmMedium", "utmCampaign", "utmContent", "utmTerm"] as const) data[key] = analytics ? attributionTag(input[key]) : null;
    for (const key of CLICK_FIELDS) data[key] = advertising ? attributionTag(input[key], true) : null;
    data.landingPath = analytics ? attributionLandingPath(input.landingPath) : null;
    data.sourceCapturedAt = analytics && validTime ? String(input.sourceCapturedAt) : null;
  }
  const captured = [data.utmSource, data.utmMedium, data.utmCampaign, data.utmContent, data.utmTerm, data.gclid, data.gbraid, data.wbraid].some(Boolean);
  if (!captured) { data.landingPath = null; data.sourceCapturedAt = null; }
  const attributionStatus: AttributionStatus = !analytics && !advertising ? "not_authorized" : captured ? "captured" : "unconfirmed";
  return { ...data, attributionStatus };
}
