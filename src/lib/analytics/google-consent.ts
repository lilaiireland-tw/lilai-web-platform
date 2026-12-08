import { CONSENT_MAX_AGE_SECONDS, encodeConsent, readCurrentConsentCookie, saveConsentCookie, type ConsentPreferences } from "./consent";

export const GOOGLE_CONSENT_COOKIE_NAME = "lilai_google_consent";
export const GOOGLE_CONSENT_VERSION = "v3";
export const CONSENT_STORAGE_ERROR_EVENT = "lilai:consent-storage-error";
// Set only in a reviewed release after the matching policy and account settings are approved.
export const GOOGLE_CONSENT_RELEASE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE === "google.v3";

export function readGoogleConsentCookie(cookieHeader: string): ConsentPreferences | null {
  const preferences = readCurrentConsentCookie(cookieHeader);
  if (!preferences) return null;
  const entry = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(GOOGLE_CONSENT_COOKIE_NAME + "="));
  try {
    return entry && decodeURIComponent(entry.slice(GOOGLE_CONSENT_COOKIE_NAME.length + 1)) === encodeConsent(preferences).replace("v2.", GOOGLE_CONSENT_VERSION + ".") ? preferences : null;
  } catch { return null; }
}

export function saveGoogleConsentCookie(documentRef: { cookie: string }, preferences: ConsentPreferences) {
  // Keep the approved CRM v2 projection: no backend/wire-format migration.
  saveConsentCookie(documentRef, preferences);
  documentRef.cookie = GOOGLE_CONSENT_COOKIE_NAME + "=" + encodeConsent(preferences).replace("v2.", GOOGLE_CONSENT_VERSION + ".") +
    "; Path=/; Max-Age=" + CONSENT_MAX_AGE_SECONDS + "; SameSite=Lax; Secure";
}
