// Pure contract shared with the generated GAS helper; no browser, provider or service access.
export const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export const CLICK_FIELDS = ["gclid", "gbraid", "wbraid"] as const;
export const ATTRIBUTION_RETENTION_MS = 180 * 86400000;
export const CLICK_RETENTION_MS = 90 * 86400000;
export const MAX_HISTORY_TOUCHES = 32;
export const MAX_HISTORY_BYTES = 12 * 1024;
export const ATTRIBUTION_POLICY_VERSION = "agreement-reference.v2.1";
export type Attribution = Record<(typeof UTM_FIELDS)[number] | (typeof CLICK_FIELDS)[number] | "landing_path" | "source_captured_at", string | null>;
export type AttributionTouch = Attribution & { touch_id: string; click_signals: (typeof CLICK_FIELDS)[number][] };
export type AttributionConsent = { version: "v1" | "v2" | null; policyVersion: string; analytics: boolean; advertising: boolean };
export type AttributionHistory = { version: "attribution.v2"; truncated: boolean; touches: AttributionTouch[]; consent: AttributionConsent };

export function attributionBytes(value: unknown): number {
  // encodeURIComponent also works in Apps Script, which has no TextEncoder.
  return encodeURIComponent(JSON.stringify(value)).replace(/%[A-F\d]{2}|./g, "x").length;
}
export function attributionTag(value: unknown, click = false): string | null {
  return typeof value === "string" && value.length <= (click ? 256 : 100) &&
    (click ? /^[a-zA-Z0-9][a-zA-Z0-9_.~-]*$/.test(value) : /^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._+/-]*$/u.test(value)) ? value : null;
}
export function attributionLandingPath(path: unknown): string | null {
  return typeof path === "string" && path.length <= 200 && /^\/(?:[a-z0-9_-]+\/?)*$/.test(path) &&
    !/(?:unsubscribe|token|feedback|\/api(?:\/|$)|wp-admin|wp-login|my-account|checkout)/i.test(path) ? path : null;
}
export function emptyAttribution(): Attribution {
  return Object.fromEntries([...UTM_FIELDS, ...CLICK_FIELDS, "landing_path", "source_captured_at"].map(key => [key, null])) as Attribution;
}
export function attributionTime(value: unknown, now: number): number | null {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value)) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value && time <= now && now - time < ATTRIBUTION_RETENTION_MS ? time : null;
}
export function cleanAttributionTouch(value: unknown, consent: AttributionConsent, now: number): AttributionTouch | null {
  if (consent.version !== "v2" || consent.policyVersion !== ATTRIBUTION_POLICY_VERSION || !value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const time = attributionTime(input.source_captured_at, now);
  if (time === null || typeof input.touch_id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(input.touch_id)) return null;
  const data = { ...emptyAttribution(), touch_id: input.touch_id, click_signals: [] as AttributionTouch["click_signals"] };
  for (const key of UTM_FIELDS) data[key] = consent.analytics ? attributionTag(input[key]) : null;
  for (const key of CLICK_FIELDS) {
    const raw = attributionTag(input[key], true);
    if (consent.advertising && (raw || (Array.isArray(input.click_signals) && input.click_signals.includes(key)))) data.click_signals.push(key);
    data[key] = consent.advertising && now - time < CLICK_RETENTION_MS ? raw : null;
  }
  if (!UTM_FIELDS.some(key => data[key]) && !data.click_signals.length) return null;
  data.landing_path = consent.analytics ? attributionLandingPath(input.landing_path) : null;
  data.source_captured_at = String(input.source_captured_at);
  return data;
}
export function boundAttributionHistory(history: AttributionHistory): AttributionHistory {
  const result = { ...history, touches: [...history.touches] };
  while (result.touches.length > MAX_HISTORY_TOUCHES || attributionBytes(result) > MAX_HISTORY_BYTES) {
    // Keep earliest/latest; discard the oldest intermediate observation first.
    if (result.touches.length <= 2) { result.touches = []; result.truncated = true; break; }
    result.touches.splice(1, 1); result.truncated = true;
  }
  return result;
}
export function cleanAttributionHistory(value: unknown, consent: AttributionConsent, now: number): AttributionHistory {
  const input = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const touches: AttributionTouch[] = [], seen = new Set<string>();
  const raw = input.version === "attribution.v2" && Array.isArray(input.touches) ? input.touches : [];
  for (const value of raw.length > 256 ? [raw[0], ...raw.slice(-255)] : raw) {
    const touch = cleanAttributionTouch(value, consent, now);
    if (touch && !seen.has(touch.touch_id)) { touches.push(touch); seen.add(touch.touch_id); }
  }
  touches.sort((a, b) => Date.parse(a.source_captured_at!) - Date.parse(b.source_captured_at!));
  return boundAttributionHistory({ version: "attribution.v2", touches, consent, truncated: input.truncated === true || raw.length > 256 });
}
export function lastAttribution(history: AttributionHistory | null): Attribution {
  const last = history?.touches[history.touches.length - 1];
  return Object.fromEntries(Object.keys(emptyAttribution()).map(key => [key, last?.[key as keyof Attribution] ?? null])) as Attribution;
}
export function summarizeAttributionHistory(value: unknown) {
  const history = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const touches = history.version === "attribution.v2" && Array.isArray(history.touches) ? history.touches.slice(0, 32) : [];
  const summary = (value: unknown) => {
    if (!value || typeof value !== "object") return null;
    const touch = value as Record<string, unknown>;
    return { touch_id: attributionTag(touch.touch_id), source_captured_at: typeof touch.source_captured_at === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(touch.source_captured_at) ? touch.source_captured_at : null,
      ...Object.fromEntries(UTM_FIELDS.map(key => [key, attributionTag(touch[key])])), landing_path: attributionLandingPath(touch.landing_path),
      click_signals: CLICK_FIELDS.filter(key => Array.isArray(touch.click_signals) && touch.click_signals.includes(key)) };
  };
  return { first: summary(touches[0]), last: summary(touches[touches.length - 1]), count: touches.length, truncated: history.truncated === true };
}
export const ATTRIBUTION_FIELDS = {
  utmSource: "utm_source", utmMedium: "utm_medium", utmCampaign: "utm_campaign", utmContent: "utm_content", utmTerm: "utm_term",
  gclid: "gclid", gbraid: "gbraid", wbraid: "wbraid", landingPath: "landing_path", sourceCapturedAt: "source_captured_at",
} as const;
export type SubmissionAttribution = Record<keyof typeof ATTRIBUTION_FIELDS, string | null>;
export function submissionAttribution(data: Attribution | null, history?: AttributionHistory | null) {
  const fields = Object.fromEntries(Object.entries(ATTRIBUTION_FIELDS).map(([key, field]) => [key, data?.[field] ?? null])) as SubmissionAttribution;
  return { ...fields, ...(history !== undefined ? { attributionHistory: history } : {}) };
}
export function fitAttributionPayload<T extends object>(payload: T, maxBytes = 32768): T {
  const input = payload as Record<string, unknown>, original = input.attributionHistory as AttributionHistory | undefined;
  if (!original?.touches) return payload;
  const history = { ...original, touches: [...original.touches] };
  const project = () => {
    const fields = submissionAttribution(lastAttribution(history), history);
    if ("landingPageUrl" in input) {
      const { landingPath, ...rest } = fields;
      const signup = Object.fromEntries(Object.entries(rest).map(([key,value]) => [key, key === "attributionHistory" ? value : value ?? ""]));
      return { ...payload, ...signup, landingPageUrl: landingPath ? `https://lilaiireland.com${landingPath}` : "" };
    }
    return { ...payload, ...fields };
  };
  let result = project();
  while (attributionBytes(result) > maxBytes && history.touches.length) {
    if (history.touches.length > 2) history.touches.splice(1, 1);
    else history.touches = [];
    history.truncated = true; result = project();
  }
  return result;
}
