/**
 * Shared on-host consent preference contract. Other site applications may read
 * the cookie only after independently integrating their own consent handling.
 */
export const CONSENT_COOKIE_NAME = "lilai_consent_v1";
export const CONSENT_CHANGE_EVENT = "lilai:consent-change";
export const CONSENT_OPEN_EVENT = "lilai:consent-open";
export const NEW_CONSENT_VERSION = "v2";
// Approval gate: v2 purposes/policy/retention are pending; no automatic migration.
export const ACTIVE_CONSENT_VERSION: "v1" | "v2" = "v1";
export const CONSENT_MAX_AGE_SECONDS = 15552000;
export type ConsentPreferences = {
  analytics: boolean;
  advertising: boolean;
  personalization: boolean;
};

export type GoogleConsentState = {
  ad_storage: "granted" | "denied";
  analytics_storage: "granted" | "denied";
  ad_user_data: "granted" | "denied";
  ad_personalization: "granted" | "denied";
};

export const DENIED_CONSENT: GoogleConsentState = {
  ad_storage: "denied",
  analytics_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

export const REJECTED_PREFERENCES: ConsentPreferences = {
  analytics: false,
  advertising: false,
  personalization: false,
};

export const ACCEPTED_PREFERENCES: ConsentPreferences = {
  analytics: true,
  advertising: true,
  personalization: true,
};

export function toGoogleConsent(preferences: ConsentPreferences): GoogleConsentState {
  return {
    ad_storage: preferences.advertising ? "granted" : "denied",
    analytics_storage: preferences.analytics ? "granted" : "denied",
    ad_user_data: preferences.advertising ? "granted" : "denied",
    ad_personalization: preferences.advertising && preferences.personalization ? "granted" : "denied",
  };
}

export function encodeConsent(preferences: ConsentPreferences, version = ACTIVE_CONSENT_VERSION): string {
  return version + "." + Number(preferences.analytics) + Number(preferences.advertising) + Number(preferences.personalization);
}

export function parseConsent(value: string): ConsentPreferences | null {
  const record = parseConsentRecord(value);
  return record ? record.preferences : null;
}

export function parseConsentRecord(value: string): { version: "v1" | "v2"; preferences: ConsentPreferences } | null {
  const match = /^(v1|v2)\.([01])([01])([01])$/.exec(value);
  if (!match) return null;
  return { version: match[1] as "v1" | "v2", preferences: {
    analytics: match[2] === "1",
    advertising: match[3] === "1",
    personalization: match[3] === "1" && match[4] === "1",
  } };
}

export function readConsentRecord(cookieHeader: string) {
  const entry = cookieHeader.split(";").map(part => part.trim())
    .find(part => part.startsWith(CONSENT_COOKIE_NAME + "="));
  if (!entry) return null;
  try {
    return parseConsentRecord(decodeURIComponent(entry.slice(CONSENT_COOKIE_NAME.length + 1)));
  } catch {
    return null;
  }
}

export function consentCookieHeader(cookieHeader: string): string | null {
  const record = readConsentRecord(cookieHeader);
  return record ? `${CONSENT_COOKIE_NAME}=${encodeConsent(record.preferences, record.version)}` : null;
}

// Legacy preferences still apply to existing Google purposes, never to attribution.
export function readConsentCookie(cookieHeader: string): ConsentPreferences | null {
  return readConsentRecord(cookieHeader)?.preferences ?? null;
}

export function readCurrentConsentCookie(cookieHeader: string, version = ACTIVE_CONSENT_VERSION): ConsentPreferences | null {
  const record = readConsentRecord(cookieHeader);
  return record?.version === version ? record.preferences : null;
}

export function saveConsentCookie(documentRef: { cookie: string }, preferences: ConsentPreferences, version = ACTIVE_CONSENT_VERSION): void {
  // Host-only apex cookie: visible to WordPress and the signup Worker on this
  // same hostname, not shared with unrelated subdomains.
  documentRef.cookie = CONSENT_COOKIE_NAME + "=" + encodeURIComponent(encodeConsent(preferences, version)) +
    "; Path=/; Max-Age=" + CONSENT_MAX_AGE_SECONDS + "; SameSite=Lax; Secure";
}
