import { CONSENT_CHANGE_EVENT } from "./consent";
import { CONSENT_STORAGE_ERROR_EVENT, readGoogleConsentCookie } from "./google-consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { GOOGLE_CONTEXT_CHANGE_EVENT, googlePageContext, preparedGoogleUrl, safeDocumentReferrer } from "./google-measurement";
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
import { META_PAGEVIEW_PATH, hasSensitiveQueryParam } from "./meta-pageview-path";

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

function currentRouteKey(): string {
  try {
    const url = new URL(window.location.href);
    return url.origin + url.pathname + url.search;
  } catch {
    return "";
  }
}

export function resolveMetaPageViewUrl(
  href: string,
  referrer: string,
  title: string,
  standalone: boolean,
  preferences: NonNullable<ReturnType<typeof readGoogleConsentCookie>>,
): string | null {
  // Never rewrite potentially functional token/sensitive URLs to exclude them; fail closed intact.
  if (hasSensitiveQueryParam(href) || !safeDocumentReferrer(referrer, true)) return null;
  const base = googlePageContext(href, referrer, title, true);
  if (!base) return null;

  // WordPress owns functional URLs and commerce. Skip measurement rather than
  // rewrite unknown parameters/anchors or measure WooCommerce templates.
  if (standalone && (document.body?.classList?.contains("woocommerce") || document.body?.classList?.contains("woocommerce-page") ||
      (() => {
        const original = new URL(href);
        const prepared = preparedGoogleUrl(preferences);
        original.searchParams.delete("fbclid");
        return prepared.href !== original.href;
      })())) {
    return null;
  }

  return base.page_location;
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
      window.location.hostname !== "lilaiireland.com" || window.__lilaiMetaPageViewStarted) return () => {};
  const standalone = !!document.getElementById("lilai-shared-consent");
  if (standalone && (typeof window.fbq === "function" || document.querySelector('script[src*="connect.facebook.net/"]'))) {
    console.warn("Shared Meta measurement not started: another Pixel sender requires manual review.");
    return () => {};
  }
  window.__lilaiMetaPageViewStarted = true;

  let dispatched = false;
  let stopped = false;
  let storageFailed = false;
  let previousPage = "";
  let previousRoute = "";

  const teardown = () => {
    stopped = true;
    previousPage = "";
    previousRoute = "";
  };

  const sync = (event?: Event) => {
    const preferences = readGoogleConsentCookie(document.cookie);
    const authorized = !storageFailed && !stopped &&
      metaAssessmentRequestAllowed() && readMetaPageViewConsent(document.cookie);

    if (dispatched && !stopped && !authorized) teardown();
    if (!authorized || stopped || !preferences) {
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

    const pageLocation = resolveMetaPageViewUrl(window.location.href, document.referrer, document.title, standalone, preferences);
    const routeKey = currentRouteKey();
    if (!pageLocation) {
      if (routeKey && routeKey !== previousRoute) {
        previousPage = "";
        previousRoute = routeKey;
      }
      return;
    }

    if (event?.type === "pageshow" && (event as PageTransitionEvent).persisted) previousPage = "";
    if (previousPage === pageLocation) return;

    let eventId: string;
    try { eventId = crypto.randomUUID(); }
    catch { return; }

    previousPage = pageLocation;
    previousRoute = routeKey;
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
  // The shared layout/entry owns this for the document lifetime. React effect
  // remounts must not create a second owner.
  return () => {};
}

export { META_ASSESSMENT_DATASET, META_PAGEVIEW_EVENT };
