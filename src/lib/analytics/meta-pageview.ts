import { CONSENT_CHANGE_EVENT } from "./consent";
import { CONSENT_STORAGE_ERROR_EVENT, readGoogleConsentCookie } from "./google-consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { GOOGLE_CONTEXT_CHANGE_EVENT, googlePageContext, preparedGoogleUrl, safeDocumentReferrer } from "./google-measurement";
import {
  META_ASSESSMENT_DATASET,
  META_PAGEVIEW_EVENT,
  META_PAGEVIEW_RELEASE,
  metaAssessmentRequestAllowed,
  readMetaPageViewConsent,
  suspendMetaAssessmentMeasurement,
} from "./meta-assessment";
import { captureMetaLanding, forgetMetaLanding, syncMetaIdentifiers } from "./meta-identifiers";

export interface MetaPageViewContext {
  readonly event: typeof META_PAGEVIEW_EVENT;
  readonly dataset: typeof META_ASSESSMENT_DATASET;
  readonly pageLocation: string;
  readonly pageReferrer: string;
  readonly pageTitle: string;
}

export type MetaPageViewTransport = (context: MetaPageViewContext) => void;

// Main-document fbevents.js is NOT enabled here: loading third-party SDK JS in the
// top-level document would expose form DOM / window.dataLayer, collide with Google's
// withdrawal CSP, and allow vendor cookie writes. Keep transport blocked until Alex
// explicitly approves an architecture option in Issue #139 / PR #140.
export const META_PAGEVIEW_TRANSPORT_APPROVED = false;

declare global {
  interface Window {
    fbq?: unknown;
    __lilaiMetaPageViewStarted?: boolean;
  }
}

const SENSITIVE_QUERY_KEY = /(?:^|[_-])(?:token|password|passwd|secret|auth|key|code|session|jwt|sig|signature|email|phone)(?:$|[_-])/i;

function hasSensitiveQueryParam(href: string): boolean {
  try {
    const url = new URL(href);
    for (const key of url.searchParams.keys()) {
      if (SENSITIVE_QUERY_KEY.test(key)) return true;
    }
    return false;
  } catch {
    return true;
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

export function resolveMetaPageViewContext(
  href: string,
  referrer: string,
  title: string,
  standalone: boolean,
  preferences: NonNullable<ReturnType<typeof readGoogleConsentCookie>>,
): MetaPageViewContext | null {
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

  return Object.freeze({
    event: META_PAGEVIEW_EVENT,
    dataset: META_ASSESSMENT_DATASET,
    pageLocation: base.page_location,
    pageReferrer: base.page_referrer,
    pageTitle: base.page_title,
  });
}

export function startMetaPageViewMeasurement(productionDeployment: boolean, transport?: MetaPageViewTransport) {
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

    const context = resolveMetaPageViewContext(window.location.href, document.referrer, document.title, standalone, preferences);
    const routeKey = currentRouteKey();
    if (!context) {
      if (routeKey && routeKey !== previousRoute) {
        previousPage = "";
        previousRoute = routeKey;
      }
      return;
    }

    if (event?.type === "pageshow" && (event as PageTransitionEvent).persisted) previousPage = "";

    const pageKey = context.pageLocation;
    if (previousPage === pageKey) return;

    previousPage = pageKey;
    previousRoute = routeKey;

    if (!transport && !META_PAGEVIEW_TRANSPORT_APPROVED) return;
    if (transport) {
      dispatched = true;
      transport(context);
    }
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
