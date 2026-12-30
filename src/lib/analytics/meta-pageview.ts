import { CONSENT_CHANGE_EVENT } from "./consent";
import { CONSENT_STORAGE_ERROR_EVENT, readGoogleConsentCookie } from "./google-consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { GOOGLE_CONTEXT_CHANGE_EVENT, googlePageContext, prepareGoogleUrl, preparedGoogleUrl, safeDocumentReferrer } from "./google-measurement";
import {
  META_ASSESSMENT_DATASET,
  META_PAGEVIEW_EVENT,
  META_PAGEVIEW_RELEASE,
  metaAssessmentRequestAllowed,
  readMetaPageViewConsent,
} from "./meta-assessment";
import { captureMetaLanding, syncMetaIdentifiers } from "./meta-identifiers";

interface MetaFbq {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  push: MetaFbq;
  loaded: boolean;
  version: string;
  queue: unknown[][];
  disablePushState: boolean;
}

declare global {
  interface Window {
    fbq?: MetaFbq;
    _fbq?: MetaFbq;
    __lilaiMetaPageViewStarted?: boolean;
  }
}

// Block Meta endpoints on withdrawal or loader failure without disrupting still-authorized
// Google measurement, Turnstile, CMS media, or YouTube embeds.
function stopMetaNetwork() {
  if (document.getElementById("lilai-meta-withdrawal-csp")) return;
  const csp = document.createElement("meta");
  csp.id = "lilai-meta-withdrawal-csp";
  csp.httpEquiv = "Content-Security-Policy";
  csp.dataset.metaWithdrawal = "";
  csp.content = "connect-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.google.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com; img-src 'self' data: blob: https://cms.lilaiireland.com https://i.ytimg.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://www.google.com https://www.google.com.tw https://www.googleadservices.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com; frame-src 'self' https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com https://td.doubleclick.net https://www.googletagmanager.com; script-src-elem 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com;";
  document.head.append(csp);
}

function currentRouteKey() {
  try {
    const url = new URL(window.location.href);
    return url.origin + url.pathname + url.search;
  } catch {
    return "";
  }
}

function purgeQueuedPageViews() {
  const queue = window.fbq?.queue;
  if (!window.fbq || window.fbq.callMethod || !Array.isArray(queue)) return;
  for (let i = queue.length - 1; i >= 0; i--) {
    const command = queue[i];
    if (command?.[0] === "trackSingle" && command?.[1] === META_ASSESSMENT_DATASET && command?.[2] === META_PAGEVIEW_EVENT) {
      queue.splice(i, 1);
    }
  }
}

export function startMetaPageViewMeasurement(productionDeployment: boolean) {
  if (!productionDeployment || !META_PAGEVIEW_RELEASE || !APPROVED_ATTRIBUTION_POLICY.enabled ||
      window.location.hostname !== "lilaiireland.com" || window.__lilaiMetaPageViewStarted) return () => {};
  const standalone = !!document.getElementById("lilai-shared-consent");
  if (standalone && (typeof window.fbq === "function" || document.querySelector('script[src*="connect.facebook.net/"]'))) {
    console.warn("Shared Meta measurement not started: another Pixel sender requires manual review.");
    return () => {};
  }
  window.__lilaiMetaPageViewStarted = true;

  let referrerPolicy: HTMLMetaElement | null = null;
  const setReferrerPolicy = (advertising: boolean) => {
    if (window.__lilaiGoogleSend) return;
    if (!referrerPolicy) {
      referrerPolicy = document.createElement("meta");
      referrerPolicy.id = "lilai-meta-referrer";
      referrerPolicy.name = "referrer";
      document.head.append(referrerPolicy);
    }
    referrerPolicy.content = safeDocumentReferrer(window.location.href, advertising) ? "strict-origin-when-cross-origin" : "no-referrer";
  };

  let started = false;
  let stopped = false;
  let failed = false;
  let storageFailed = false;
  let previousPage = "";
  let previousRoute = "";

  const teardown = () => {
    stopped = true;
    previousPage = "";
    previousRoute = "";
    if (typeof window.fbq === "function") {
      if (Array.isArray(window.fbq.queue)) window.fbq.queue.length = 0;
      window.fbq("consent", "revoke");
    }
    stopMetaNetwork();
  };

  const sync = (event?: Event) => {
    const preferences = readGoogleConsentCookie(document.cookie);
    setReferrerPolicy(!!preferences?.advertising);
    const authorized = !storageFailed && !failed && !stopped &&
      metaAssessmentRequestAllowed() && readMetaPageViewConsent(document.cookie);

    if (started && !stopped && !authorized) teardown();
    if (!authorized || stopped || !preferences) {
      previousPage = "";
      return;
    }

    // Strip raw fbclid and ensure 90-day bounded first-party _fbp/_fbc exist before SDK init/PageView.
    captureMetaLanding();
    try { syncMetaIdentifiers(); } catch { /* Storage/cookie errors stay fail-closed via meta-assessment. */ }

    let context = safeDocumentReferrer(document.referrer, true)
      ? googlePageContext(window.location.href, document.referrer, document.title, true)
      : null;

    // WordPress owns functional URLs and commerce. Skip measurement rather than
    // rewrite unknown parameters/anchors or load Meta SDK on WooCommerce templates.
    if (standalone && (document.body?.classList?.contains("woocommerce") || document.body?.classList?.contains("woocommerce-page") ||
        (() => {
          const original = new URL(window.location.href);
          const prepared = preparedGoogleUrl(preferences);
          original.searchParams.delete("fbclid");
          return prepared.href !== original.href;
        })())) {
      context = null;
    }

    const routeKey = currentRouteKey();
    if (!context) {
      purgeQueuedPageViews();
      if (routeKey && routeKey !== previousRoute) {
        previousPage = "";
        previousRoute = routeKey;
      }
      return;
    }

    if (!standalone) {
      prepareGoogleUrl(preferences);
      context = googlePageContext(window.location.href, document.referrer, document.title, true);
      if (!context) {
        purgeQueuedPageViews();
        return;
      }
    }

    setReferrerPolicy(true);
    if (referrerPolicy) referrerPolicy.content = "strict-origin-when-cross-origin";

    if (event?.type === "pageshow" && (event as PageTransitionEvent).persisted) previousPage = "";

    const pageKey = context.page_location;
    if (previousPage === pageKey) return;

    if (!started) {
      started = true;
      const fbq = function (...args: unknown[]) {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
        else fbq.queue.push(args);
      } as MetaFbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      fbq.disablePushState = true;
      window.fbq = fbq;
      window._fbq = fbq;
      fbq("consent", "grant");
      fbq("set", "autoConfig", false, META_ASSESSMENT_DATASET);
      fbq("init", META_ASSESSMENT_DATASET);

      const loader = document.createElement("script");
      loader.id = "lilai-meta-pixel";
      loader.async = true;
      loader.referrerPolicy = "strict-origin-when-cross-origin";
      loader.src = "https://connect.facebook.net/en_US/fbevents.js";
      loader.onerror = () => {
        failed = true;
        if (Array.isArray(fbq.queue)) fbq.queue.length = 0;
        if (!stopped) teardown();
      };
      document.head.append(loader);
    }

    previousPage = pageKey;
    previousRoute = currentRouteKey();
    window.fbq!("trackSingle", META_ASSESSMENT_DATASET, META_PAGEVIEW_EVENT);
  };

  sync();
  window.addEventListener(CONSENT_STORAGE_ERROR_EVENT, () => {
    storageFailed = true;
    if (started && !stopped) teardown();
    sync();
  });
  document.addEventListener("visibilitychange", () => sync());
  const events = [CONSENT_CHANGE_EVENT, "storage", "pageshow", "popstate", "hashchange", GOOGLE_CONTEXT_CHANGE_EVENT];
  for (const event of events) window.addEventListener(event, sync);
  window.setInterval(() => sync(), 1000);
  // The shared layout/entry owns this for the document lifetime. React effect
  // remounts must not orphan a still-loaded vendor or create a second owner.
  return () => {};
}
