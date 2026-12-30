import { CONSENT_CHANGE_EVENT } from "./consent";
import { CONSENT_STORAGE_ERROR_EVENT } from "./google-consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { GOOGLE_CONTEXT_CHANGE_EVENT } from "./google-measurement";
import {
  META_ASSESSMENT_DATASET,
  META_PAGEVIEW_EVENT,
  META_PAGEVIEW_NOTICE_VERSION,
  META_PAGEVIEW_RELEASE,
  metaAssessmentRequestAllowed,
  readMetaPageViewConsent,
  suspendMetaAssessmentMeasurement,
} from "./meta-assessment";
import { captureMetaLanding, forgetMetaLanding, syncMetaIdentifiers } from "./meta-identifiers";
import { META_PAGEVIEW_ORIGIN, META_PAGEVIEW_PATH, sanitizeMetaPageViewUrl } from "./meta-pageview-path";

export interface MetaPageViewPayload {
  readonly eventId: string;
  readonly pageLocation: string;
}

export type MetaPageViewTransport = (payload: MetaPageViewPayload) => void;

declare global {
  interface Window {
    fbq?: unknown;
    __lilaiMetaPageViewStarted?: boolean;
  }
}

function routeKey(href: string) {
  return href.split("#", 1)[0];
}

// Option C: send only minimal sanitized pageLocation + independent UUID to our same-origin
// Platform endpoint for Server-Side CAPI PageView. Never load site-wide fbevents.js,
// never stack global CSP, never retry automatically, and never disrupt page/form flows.
function sendMetaPageViewBeacon(payload: MetaPageViewPayload) {
  try {
    if (typeof fetch !== "function") return;
    void fetch(META_PAGEVIEW_PATH, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        "X-Meta-PageView-Request": "1",
        "X-Meta-Assessment-Notice": META_PAGEVIEW_NOTICE_VERSION,
      },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Optional measurement failure must never interrupt browsing or forms.
    });
  } catch {
    // Ignore synchronous transport failures cleanly.
  }
}

export function startMetaPageViewMeasurement(productionDeployment: boolean, transport: MetaPageViewTransport = sendMetaPageViewBeacon) {
  if (!productionDeployment || !META_PAGEVIEW_RELEASE || !APPROVED_ATTRIBUTION_POLICY.enabled ||
      window.location.origin !== META_PAGEVIEW_ORIGIN || window.__lilaiMetaPageViewStarted) return;
  const standalone = !!document.getElementById("lilai-shared-consent");
  if (standalone && (typeof window.fbq === "function" || document.querySelector('script[src*="connect.facebook.net/"]'))) {
    console.warn("Shared Meta measurement not started: another Pixel sender requires manual review.");
    return;
  }
  window.__lilaiMetaPageViewStarted = true;

  let dispatched = false;
  let stopped = false;
  let storageFailed = false;
  let previousPage = "";
  let lastBlockedHref = "";

  const teardown = () => {
    stopped = true;
    previousPage = "";
  };

  const sync = (event?: Event) => {
    const { href, pathname } = window.location;
    const priorExclusion = window.history.state?.lilaiMetaPageViewExcludedPath === pathname;
    // Hash navigation can create an entry without custom history state.
    const sameBlockedRoute = !!lastBlockedHref && routeKey(lastBlockedHref) === routeKey(href) &&
      (event?.type !== "popstate" || lastBlockedHref !== href);
    if (sameBlockedRoute && !priorExclusion && href !== lastBlockedHref) {
      try { window.history.replaceState({ ...window.history.state, lilaiMetaPageViewExcludedPath: pathname }, ""); }
      catch { /* Retain the exclusion in this document. */ }
    }
    const blocked = priorExclusion || sameBlockedRoute;
    lastBlockedHref = blocked ? href : "";
    const authorized = !storageFailed && !stopped &&
      metaAssessmentRequestAllowed() && readMetaPageViewConsent(document.cookie);

    if (dispatched && !stopped && !authorized) teardown();
    if (!authorized || stopped) {
      previousPage = "";
      return;
    }

    captureMetaLanding();
    try {
      syncMetaIdentifiers();
    } catch {
      // Fail closed immediately on identifier storage/cleanup error; never dispatch or retry.
      forgetMetaLanding();
      suspendMetaAssessmentMeasurement();
      teardown();
      return;
    }

    const pageLocation = blocked ? null : sanitizeMetaPageViewUrl(href);
    const isCommerce = standalone && (document.body?.classList?.contains("woocommerce") ||
      document.body?.classList?.contains("woocommerce-page"));
    if (!pageLocation || isCommerce) {
      previousPage = "";
      return;
    }

    if (event?.type === "pageshow" && (event as PageTransitionEvent).persisted) previousPage = "";
    if (previousPage === pageLocation) return;

    let eventId: string;
    try { eventId = crypto.randomUUID(); }
    catch { return; }

    previousPage = pageLocation;
    dispatched = true;
    transport(Object.freeze({ eventId, pageLocation }));
  };

  sync();
  window.addEventListener(CONSENT_STORAGE_ERROR_EVENT, () => {
    storageFailed = true;
    if (dispatched && !stopped) teardown();
    sync();
  });
  document.addEventListener("visibilitychange", () => sync());
  const events = [CONSENT_CHANGE_EVENT, "storage", "pageshow", "popstate", "hashchange", GOOGLE_CONTEXT_CHANGE_EVENT];
  for (const event of events) window.addEventListener(event, sync);
  window.setInterval(() => sync(), 1000);
  // Only exclusions need to survive Google's rewrite. Keep the decision on this
  // history entry for later consent, polling and Back/Forward, without the raw URL.
  return (originalHref: string, rewrittenHref: string) => {
    const state = window.history.state;
    const path = new URL(rewrittenHref).pathname;
    if (state?.lilaiMetaPageViewExcludedPath === path || sanitizeMetaPageViewUrl(originalHref) ||
        !sanitizeMetaPageViewUrl(rewrittenHref)) return state;
    lastBlockedHref = rewrittenHref;
    return { ...state, lilaiMetaPageViewExcludedPath: path };
  };
}

export { META_ASSESSMENT_DATASET, META_PAGEVIEW_EVENT };
