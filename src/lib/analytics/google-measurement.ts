import { CONSENT_CHANGE_EVENT, DENIED_CONSENT, readCurrentConsentCookie, toGoogleConsent } from "./consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { captureAttributionEntry, getAttributionTracker } from "./attribution";
import { attributionTag, CLICK_FIELDS, UTM_FIELDS } from "./attribution-history";

export const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "";
export const ADS_TAG_ID = "AW-17610996814";
export const GOOGLE_CONTEXT_CHANGE_EVENT = "lilai:google-context-change";
export type GooglePurpose = "analytics" | "advertising";
export type GoogleParameters = Record<string, string | number | boolean>;
const AD_URL_FIELDS = [...CLICK_FIELDS, "gad_source", "gad_campaignid"] as const;

function safePublicPath(pathname: string): string | null {
  try {
    const path = decodeURIComponent(pathname);
    if (path.length > 300 || !/^\/(?:[\p{L}\p{N}_-]+\/?)*$/u.test(path) ||
        /(?:^|\/)(?:api|wp-json|wp-admin|wp-login(?:\.php)?|login|logout|sign-?in|sign-?up|register|account|my-account|cart|checkout|pay|payment|billing|order|unsubscribe|feedback|private|member|students|users|profile|password|reset|auth|token)(?:\/|$|-)/i.test(path) ||
        /@|\b\d{7,}\b|\b[0-9a-f]{24,}\b/i.test(path)) return null;
    return pathname;
  } catch { return null; }
}

function safeReferrer(referrer: string): string {
  try {
    const url = new URL(referrer);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && !url.username && !url.password && host !== "lilaiireland.com" &&
      host.length <= 253 && /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(host) &&
      !/(?:^|\.)(?:localhost|local|internal|private|account|mail|email|login|auth|admin)(?:\.|$)/.test(host)
      ? url.origin : "";
  } catch { return ""; }
}

function safeDocumentReferrer(referrer: string): boolean {
  if (!referrer) return true;
  try {
    const url = new URL(referrer);
    return !url.search && !url.hash && !url.username && !url.password && !!safePublicPath(url.pathname) &&
      (url.origin === "https://lilaiireland.com" || !!safeReferrer(referrer));
  } catch { return false; }
}

declare global {
  interface Window {
    __lilaiGoogleSend?: (purpose: GooglePurpose, event: string, parameters: GoogleParameters) => boolean;
  }
}

// Google code can inspect the document beyond the explicit event parameters.
export function googlePageContext(href: string, referrer = "") {
  try {
    const url = new URL(href);
    const path = safePublicPath(url.pathname);
    if (url.origin !== "https://lilaiireland.com" || !path ||
        ["s", "p", "page_id", "preview", "rest_route"].some(key => url.searchParams.has(key))) return null;
    return { page_location: url.origin + path, page_referrer: safeReferrer(referrer), page_title: path };
  } catch { return null; }
}

export function sendGoogleEvent(purpose: GooglePurpose, event: string, parameters: GoogleParameters,
  browser: Window | undefined = typeof window === "undefined" ? undefined : window): boolean {
  try {
    if (!browser || !readCurrentConsentCookie(browser.document.cookie)?.[purpose] ||
        !googlePageContext(browser.location.href)) return false;
    return browser.__lilaiGoogleSend?.(purpose, event, parameters) ?? false;
  } catch { return false; }
}

// A loaded Google runtime has no documented no-ping teardown: buffered automatic
// hits can outlive consent updates. Stop it only on withdrawal, preserving forms.
function stopGoogleNetwork() {
  const csp = document.createElement("meta");
  csp.httpEquiv = "Content-Security-Policy";
  csp.dataset.googleWithdrawal = "";
  csp.content = "connect-src 'self' https://challenges.cloudflare.com; img-src 'self' data: blob: https://cms.lilaiireland.com https://i.ytimg.com; frame-src 'self' https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com; script-src-elem 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com;";
  document.head.append(csp);
}

// Capture consented CRM attribution before removing untrusted URL data from the
// document Google can inspect. Keep functional Signup intent and official debug.
function prepareGoogleUrl(preferences: NonNullable<ReturnType<typeof readCurrentConsentCookie>>) {
  captureAttributionEntry();
  const url = new URL(window.location.href);
  for (const key of new Set(url.searchParams.keys())) {
    const value = url.searchParams.get(key)!;
    const keep = url.searchParams.getAll(key).length === 1 && (
      (preferences.analytics && UTM_FIELDS.includes(key as typeof UTM_FIELDS[number]) && !!attributionTag(value)) ||
      (preferences.advertising && AD_URL_FIELDS.includes(key as typeof AD_URL_FIELDS[number]) && !!attributionTag(value, true)) ||
      (key === "intent" && url.pathname === "/language-school-signup/" && ["direct_application", "consultation"].includes(value)) ||
      (["gtm_debug", "_dbg"].includes(key) && /^(?:[0-9]{1,20}|x)$/.test(value)) ||
      (key === "_gl" && /^[a-zA-Z0-9*_.~-]{1,1024}$/.test(value))
    );
    if (!keep) url.searchParams.delete(key);
  }
  if (url.hash) {
    try {
      const anchor = decodeURIComponent(url.hash.slice(1));
      if (!/^[\p{L}\p{N}_-]{1,100}$/u.test(anchor) || !document.getElementById(anchor)) url.hash = "";
    } catch { url.hash = ""; }
  }
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url.href);
}

export function startGoogleMeasurement(productionDeployment: boolean) {
  if (!productionDeployment || !APPROVED_ATTRIBUTION_POLICY.enabled ||
      window.location.hostname !== "lilaiireland.com" || window.__lilaiGoogleSend) return () => {};
  // Prevent a subsequent document from inheriting a private same-origin URL.
  const referrerPolicy = document.createElement("meta");
  referrerPolicy.name = "referrer"; referrerPolicy.content = "no-referrer"; document.head.append(referrerPolicy);
  const configured = new Set<GooglePurpose>();
  let started = false;
  // shortcut: withdrawal stops this document; remaining/regranted purposes resume
  // on full navigation. Replace only with a proven no-ping official teardown.
  let stopped = false;
  let lastConsent = DENIED_CONSENT;
  let previousConsent = "";
  let previousPage = "";
  let failed = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer!.push(arguments); };
  const gtag = window.gtag;
  if (!document.getElementById("lilai-google-consent-default")) gtag("consent", "default", DENIED_CONSENT);

  const clearCookies = (purpose: GooglePurpose) => {
    const pattern = purpose === "analytics" ? /^_ga(?:_|$)|^_gid$|^_gat/ : /^_gcl_|^_gac_/;
    for (const part of document.cookie.split(";")) {
      const name = part.trim().split("=")[0];
      if (!pattern.test(name)) continue;
      for (const domain of ["", "; Domain=lilaiireland.com", "; Domain=.lilaiireland.com"]) {
        document.cookie = `${name}=; Path=/; Max-Age=0; Secure; SameSite=Lax${domain}`;
      }
    }
  };
  const sync = () => {
    const preferences = readCurrentConsentCookie(document.cookie);
    getAttributionTracker().sync();
    const context = safeDocumentReferrer(document.referrer) ? googlePageContext(window.location.href, document.referrer) : null;
    const allowed = {
      analytics: !!(preferences?.analytics && context && /^G-[A-Z0-9]+$/.test(GA4_MEASUREMENT_ID)),
      advertising: !!(preferences?.advertising && context),
    };
    const requestedConsent = toGoogleConsent({ ...allowed, personalization: !!preferences?.personalization });
    if (started && !stopped && (Object.keys(requestedConsent) as (keyof typeof requestedConsent)[])
        .some(key => lastConsent[key] === "granted" && requestedConsent[key] === "denied")) {
      stopped = true;
      stopGoogleNetwork();
    }
    lastConsent = requestedConsent;
    if (stopped) { allowed.analytics = false; allowed.advertising = false; }
    // Remove pending revoked events before the consent update can flush them.
    for (let i = window.dataLayer!.length - 1; i >= 0; i--) {
      const command = window.dataLayer![i] as IArguments;
      if (command[0] === "event" && ((command[2]?.send_to === GA4_MEASUREMENT_ID && !allowed.analytics) ||
          (String(command[2]?.send_to).startsWith(ADS_TAG_ID + "/") && !allowed.advertising))) window.dataLayer!.splice(i, 1);
    }
    for (const purpose of ["analytics", "advertising"] as const) if (!allowed[purpose]) clearCookies(purpose);
    if (!allowed.analytics) previousPage = "";
    Object.assign(window, { [`ga-disable-${GA4_MEASUREMENT_ID}`]: !allowed.analytics });
    const consent = toGoogleConsent({ ...allowed, personalization: !!preferences?.personalization });
    const consentKey = JSON.stringify(consent);
    if (consentKey !== previousConsent) { gtag("consent", "update", consent); previousConsent = consentKey; }
    if (!context || !preferences || (!allowed.analytics && !allowed.advertising) || failed) return;
    prepareGoogleUrl(preferences);
    if (!started) {
      started = true;
      gtag("set", { ...context, ads_data_redaction: true, url_passthrough: false, allow_google_signals: false,
        allow_ad_personalization_signals: false, allow_enhanced_conversions: false });
      gtag("js", new Date());
      const loader = document.createElement("script");
      loader.id = "lilai-google-gtag";
      loader.async = true;
      loader.referrerPolicy = "no-referrer";
      loader.src = `https://www.googletagmanager.com/gtag/js?id=${allowed.advertising ? ADS_TAG_ID : GA4_MEASUREMENT_ID}`;
      // Do not automatically replay conversions after an ambiguous loader failure.
      loader.onerror = () => {
        failed = true;
        window.dataLayer!.length = 0;
        if (!stopped) { stopped = true; stopGoogleNetwork(); }
      };
      document.head.append(loader);
    }
    const incoming = new URL(window.location.href).searchParams;
    for (const purpose of ["analytics", "advertising"] as const) {
      if (!allowed[purpose] || configured.has(purpose)) continue;
      const id = purpose === "analytics" ? GA4_MEASUREMENT_ID : ADS_TAG_ID;
      const campaign = purpose === "analytics" ? Object.fromEntries(UTM_FIELDS.flatMap(field => {
        const value = attributionTag(incoming.get(field));
        return value ? [[field === "utm_campaign" ? "campaign_name" : field.replace("utm_", "campaign_"), value]] : [];
      })) : {};
      if (purpose === "analytics") gtag("set", campaign);
      gtag("config", id, { ...context, ...campaign,
        send_page_view: false, groups: purpose, cookie_domain: "lilaiireland.com",
        allow_google_signals: false, allow_ad_personalization_signals: false, allow_enhanced_conversions: false,
        cookie_flags: "SameSite=Lax;Secure" });
      configured.add(purpose);
    }
    const pageKey = context.page_location + window.location.search;
    if (allowed.analytics && previousPage !== pageKey) {
      previousPage = pageKey;
      gtag("event", "page_view", { send_to: GA4_MEASUREMENT_ID, ...context });
    }
  };
  window.__lilaiGoogleSend = (purpose, event, parameters) => {
    sync();
    const expected = purpose === "analytics" ? GA4_MEASUREMENT_ID : ADS_TAG_ID + "/";
    if (failed || stopped || !configured.has(purpose) ||
        !readCurrentConsentCookie(document.cookie)?.[purpose] ||
        !(purpose === "analytics" ? parameters.send_to === expected : String(parameters.send_to).startsWith(expected))) return false;
    gtag("event", event, { ...parameters, ...googlePageContext(window.location.href, document.referrer) });
    // Accepted for dispatch, NOT proof of Google receipt. Existing ACK guards own dedup.
    return true;
  };
  sync();
  document.addEventListener("visibilitychange", sync);
  const events = [CONSENT_CHANGE_EVENT, "storage", "pageshow", "popstate", "hashchange", GOOGLE_CONTEXT_CHANGE_EVENT];
  for (const event of events) window.addEventListener(event, sync);
  window.setInterval(sync, 1000);
  // The shared layout/entry owns this for the document lifetime. React effect
  // remounts must not orphan a still-loaded vendor or create a second owner.
  return () => {};
}
