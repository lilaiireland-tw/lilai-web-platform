import { CONSENT_CHANGE_EVENT } from "./consent";
import { readGoogleConsentCookie } from "./google-consent";
import { GA4_MEASUREMENT_ID, sendGoogleEvent } from "./google-measurement";

const CTA_SELECTOR = "#lilai-assessment-cta a[href], a#lilai-assessment-cta[href]";
const MIN_VISIBLE_RATIO = 0.5;
const MIN_VISIBLE_MS = 1000;
const startedDocuments = new WeakSet<Document>();

// The WordPress article template owns this marker; ignore other /consult links.
export function startBlogAssessmentCtaTracking(
  browser: Window & typeof globalThis = window,
  measurementId = GA4_MEASUREMENT_ID,
) {
  const doc = browser.document;
  if (startedDocuments.has(doc) || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
  const link = Array.from(doc.querySelectorAll<HTMLAnchorElement>(CTA_SELECTOR)).find(item => {
    try {
      const url = new URL(item.href);
      return url.origin === "https://lilaiireland.com" &&
        ["/consult", "/consult/"].includes(url.pathname) &&
        !url.search && !url.hash && !url.username && !url.password;
    } catch { return false; }
  });
  if (!link) return;
  startedDocuments.add(doc);

  const allowed = () => {
    try { return readGoogleConsentCookie(doc.cookie)?.analytics === true; }
    catch { return false; }
  };
  const send = (event: "blog_assessment_cta_view" | "blog_assessment_cta_click") =>
    sendGoogleEvent("analytics", event, {
      send_to: measurementId,
      cta_id: "lilai-assessment-cta",
      cta_destination: "/consult",
    }, browser);

  // Do not delay navigation, include contact data, or dispatch advertising events.
  const click = (event: MouseEvent) => {
    if (event.isTrusted && ((event.type === "click" && event.button === 0) ||
        (event.type === "auxclick" && event.button === 1))) send("blog_assessment_cta_click");
  };
  link.addEventListener("click", click, { capture: true });
  link.addEventListener("auxclick", click, { capture: true });

  // Unsupported browsers retain click measurement; never infer impressions.
  if (typeof browser.IntersectionObserver !== "function") return;
  let sent = false;
  let visible = false;
  let timer: number | undefined;
  let observer: IntersectionObserver;
  const clear = () => {
    if (timer !== undefined) browser.clearTimeout(timer);
    timer = undefined;
  };
  const qualifies = (entry: IntersectionObserverEntry) =>
    entry.isIntersecting && entry.intersectionRatio >= MIN_VISIBLE_RATIO;
  const canCount = () => !sent && visible && doc.visibilityState === "visible" &&
    link.isConnected && allowed();
  const schedule = () => {
    if (!canCount() || timer !== undefined) return;
    timer = browser.setTimeout(() => {
      timer = undefined;
      // A queued below-threshold observation invalidates continuous dwell.
      const pending = observer.takeRecords().filter(entry => entry.target === link);
      if (pending.length) visible = qualifies(pending[pending.length - 1]);
      if (pending.some(entry => !qualifies(entry))) {
        schedule();
        return;
      }
      if (canCount() && send("blog_assessment_cta_view")) {
        sent = true;
        observer.disconnect();
      }
    }, MIN_VISIBLE_MS);
  };
  observer = new browser.IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target !== link) continue;
      visible = qualifies(entry);
      if (!visible) clear();
      else schedule();
    }
  }, { threshold: MIN_VISIBLE_RATIO });
  const reset = () => {
    clear();
    visible = false;
    if (!sent) {
      // Re-sample after consent changes or returning to the foreground.
      observer.unobserve(link);
      observer.observe(link);
    }
  };
  doc.addEventListener("visibilitychange", reset);
  browser.addEventListener(CONSENT_CHANGE_EVENT, reset);
  browser.addEventListener("storage", reset);
  browser.addEventListener("pageshow", reset);
  observer.observe(link);
}
