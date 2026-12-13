import { CONSENT_CHANGE_EVENT, CONSENT_MAX_AGE_SECONDS } from "./consent";
import { isSubmissionId } from "../consult/ack";

export const META_ASSESSMENT_RELEASE = process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE === "assessment.v1";
export const META_ASSESSMENT_EVENT = "assessment_completed";
export const META_ASSESSMENT_DATASET = "1479187930273929";
export const META_ASSESSMENT_URL = "https://lilaiireland.com/consult";
const COOKIE = "lilai_meta_assessment";

export function readMetaAssessmentConsent(cookieHeader: string): boolean | null {
  const matches = cookieHeader.split(";").map(value => value.trim()).filter(value => value.startsWith(COOKIE + "="));
  if (matches.length !== 1) return null;
  if (matches[0] === COOKIE + "=v1.1") return true;
  if (matches[0] === COOKIE + "=v1.0") return false;
  return null;
}

export function saveMetaAssessmentConsent(documentRef: { cookie: string }, consent: boolean) {
  documentRef.cookie = `${COOKIE}=v1.${Number(consent)}; Path=/; Max-Age=${CONSENT_MAX_AGE_SECONDS}; SameSite=Lax; Secure`;
}

export function trackMetaAssessmentPixel(eventId: unknown) {
  if (!META_ASSESSMENT_RELEASE || !isSubmissionId(eventId) ||
      window.location.origin + window.location.pathname !== META_ASSESSMENT_URL ||
      readMetaAssessmentConsent(document.cookie) !== true) return;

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
  };
  const checkConsent = () => {
    if (readMetaAssessmentConsent(document.cookie) !== true) cleanup();
  };
  const confirm = (message: MessageEvent) => {
    if (message.source !== frame.contentWindow || message.origin !== "null" || message.data !== "lilai:meta-pixel-ready") return;
    if (readMetaAssessmentConsent(document.cookie) !== true) return cleanup();
    frame.contentWindow?.postMessage({ eventId }, "*");
    window.removeEventListener("message", confirm);
  };
  const timeout = window.setTimeout(cleanup, 5000);
  window.addEventListener("message", confirm);
  window.addEventListener(CONSENT_CHANGE_EVENT, checkConsent);
  window.addEventListener("storage", checkConsent);
  document.body.append(frame);
}
