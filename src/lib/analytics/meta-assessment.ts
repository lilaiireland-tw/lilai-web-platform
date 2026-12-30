import { CONSENT_CHANGE_EVENT, CONSENT_MAX_AGE_SECONDS, encodeConsent, type ConsentPreferences } from "./consent";
import { readGoogleConsentCookie } from "./google-consent";
import { isSubmissionId } from "../consult/ack";
import { captureMetaLanding, clearMetaIdentifiers, forgetMetaLanding, syncMetaIdentifiers } from "./meta-identifiers";

const META_RELEASE_MARKER = process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE;
export const META_PAGEVIEW_RELEASE = META_RELEASE_MARKER === "pageview.v1";
export const META_ASSESSMENT_RELEASE = META_RELEASE_MARKER === "assessment.v1" || META_PAGEVIEW_RELEASE;
export const META_ASSESSMENT_EVENT = "assessment_completed";
export const META_PAGEVIEW_EVENT = "PageView";
export const META_ASSESSMENT_DATASET = "1479187930273929";
export const META_ASSESSMENT_URL = "https://lilaiireland.com/consult";
const COOKIE = "lilai_meta_assessment";
export const META_ASSESSMENT_NOTICE_VERSION = "meta-assessment.notice.v2";
export const META_PAGEVIEW_NOTICE_VERSION = "meta-assessment.notice.v3";
export const ACTIVE_META_NOTICE_VERSION = META_PAGEVIEW_RELEASE ? META_PAGEVIEW_NOTICE_VERSION : META_ASSESSMENT_NOTICE_VERSION;

// A notice receipt is bound to the unchanged shared preferences, not another purpose.
export function readApprovedMetaNoticeVersion(cookieHeader: string): typeof META_ASSESSMENT_NOTICE_VERSION | typeof META_PAGEVIEW_NOTICE_VERSION | null {
  const preferences = readGoogleConsentCookie(cookieHeader);
  const matches = cookieHeader.split(";").map(value => value.trim()).filter(value => value.startsWith(COOKIE + "="));
  if (!preferences || matches.length !== 1) return null;
  const encoded = encodeConsent(preferences);
  if (matches[0] === `${COOKIE}=${META_PAGEVIEW_NOTICE_VERSION}.${encoded}`) return META_PAGEVIEW_NOTICE_VERSION;
  if (matches[0] === `${COOKIE}=${META_ASSESSMENT_NOTICE_VERSION}.${encoded}`) return META_ASSESSMENT_NOTICE_VERSION;
  return null;
}

export function readMetaAssessmentNotice(cookieHeader: string): boolean {
  return readApprovedMetaNoticeVersion(cookieHeader) !== null;
}

export function readMetaPageViewNotice(cookieHeader: string): boolean {
  return readApprovedMetaNoticeVersion(cookieHeader) === META_PAGEVIEW_NOTICE_VERSION;
}

export function readActiveMetaNotice(cookieHeader: string): boolean {
  const version = readApprovedMetaNoticeVersion(cookieHeader);
  return META_PAGEVIEW_RELEASE ? version === META_PAGEVIEW_NOTICE_VERSION : version !== null;
}

export function readMetaAssessmentConsent(cookieHeader: string): boolean {
  return readGoogleConsentCookie(cookieHeader)?.advertising === true && readMetaAssessmentNotice(cookieHeader);
}

export function readMetaPageViewConsent(cookieHeader: string): boolean {
  return readGoogleConsentCookie(cookieHeader)?.advertising === true && readMetaPageViewNotice(cookieHeader);
}

export function saveMetaAssessmentConsent(documentRef: { cookie: string }, preferences: ConsentPreferences) {
  if (!META_ASSESSMENT_RELEASE || !preferences.advertising) return;
  documentRef.cookie = `${COOKIE}=${ACTIVE_META_NOTICE_VERSION}.${encodeConsent(preferences)}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax; Secure`;
  if (readActiveMetaNotice(documentRef.cookie)) storageFailed = false;
}

export function invalidateMetaAssessmentNotice(documentRef: { cookie: string }) {
  let failed = false;
  try {
    if (readGoogleConsentCookie(documentRef.cookie)?.advertising === false) forgetMetaLanding();
    if (documentRef.cookie.split(";").some(part => part.trim().startsWith(COOKIE + "="))) {
      documentRef.cookie = `${COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
      if (documentRef.cookie.split(";").some(part => part.trim().startsWith(COOKIE + "="))) throw new Error("meta_notice_not_invalidated");
    }
  } catch { failed = true; }
  try { clearMetaIdentifiers(documentRef); }
  catch { failed = true; }
  if (failed) {
    forgetMetaLanding();
    suspendMetaAssessmentMeasurement();
    throw new Error("meta_cleanup_failed");
  }
}

// Old shared interfaces can change only CRM/Google cookies. Observe them even
// when Meta is disabled; only a new explicit confirmation can mint a receipt.
// shortcut: unobserved old-bundle revoke/regrant is indistinguishable; rotate the Meta notice before re-enabling after incompatible rollback.
export function startMetaAssessmentConsent() {
  if (META_ASSESSMENT_RELEASE) captureMetaLanding();
  let previouslyAllowed = false;
  const sync = (event?: Event) => {
    try {
      const hasPriorMetaConsent = readMetaAssessmentConsent(document.cookie);
      const activeAllowed = META_PAGEVIEW_RELEASE ? readMetaPageViewConsent(document.cookie) : hasPriorMetaConsent;
      const revoked = previouslyAllowed && !hasPriorMetaConsent;
      previouslyAllowed = hasPriorMetaConsent;
      if (!hasPriorMetaConsent) {
        if (revoked || event?.type === CONSENT_CHANGE_EVENT || event?.type === "storage") forgetMetaLanding();
        invalidateMetaAssessmentNotice(document);
      } else if (META_ASSESSMENT_RELEASE && activeAllowed && !storageFailed) syncMetaIdentifiers();
    }
    catch { forgetMetaLanding(); suspendMetaAssessmentMeasurement(); }
  };
  sync();
  const events = [CONSENT_CHANGE_EVENT, "storage", "pageshow", "focus"];
  for (const event of events) window.addEventListener(event, sync);
  const timer = window.setInterval(sync, 250);
  return () => {
    for (const event of events) window.removeEventListener(event, sync);
    window.clearInterval(timer);
  };
}

let storageFailed = false;
export function suspendMetaAssessmentMeasurement() {
  storageFailed = true;
}

export function metaAssessmentRequestAllowed() {
  try { return META_ASSESSMENT_RELEASE && !storageFailed && readMetaAssessmentConsent(document.cookie); }
  catch { return false; }
}

export function isMetaAssessmentPage(origin: string, pathname: string) {
  return origin === "https://lilaiireland.com" && (pathname === "/consult" || pathname === "/consult/");
}

const attempted = new Set<string>();

export function trackMetaAssessmentPixel(eventId: unknown) {
  if (!metaAssessmentRequestAllowed() || !isSubmissionId(eventId) || attempted.has(eventId) ||
      !isMetaAssessmentPage(window.location.origin, window.location.pathname)) return;

  attempted.add(eventId);
  // The SDK is isolated from the assessment DOM and cookies. No form data,
  // parent URL parameters or referrer are passed to it.
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Meta assessment measurement";
  frame.sandbox.add("allow-scripts");
  frame.referrerPolicy = "no-referrer";
  frame.src = "/assets/meta-assessment-pixel.html";
  const cleanup = () => {
    frame.remove();
    window.removeEventListener("message", confirm);
    window.removeEventListener(CONSENT_CHANGE_EVENT, checkConsent);
    window.removeEventListener("storage", checkConsent);
    window.clearTimeout(timeout);
    window.clearInterval(consentPoll);
  };
  const checkConsent = () => {
    if (!metaAssessmentRequestAllowed()) cleanup();
  };
  const confirm = (message: MessageEvent) => {
    if (message.source !== frame.contentWindow || message.origin !== "null" || message.data !== "lilai:meta-pixel-ready") return;
    if (!metaAssessmentRequestAllowed()) return cleanup();
    frame.contentWindow?.postMessage({ eventId }, "*");
    window.removeEventListener("message", confirm);
  };
  const timeout = window.setTimeout(cleanup, 5000);
  const consentPoll = window.setInterval(checkConsent, 100);
  window.addEventListener("message", confirm);
  window.addEventListener(CONSENT_CHANGE_EVENT, checkConsent);
  window.addEventListener("storage", checkConsent);
  document.body.append(frame);
}
