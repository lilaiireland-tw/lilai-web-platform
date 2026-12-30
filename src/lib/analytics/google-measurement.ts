import { CONSENT_CHANGE_EVENT, DENIED_CONSENT, toGoogleConsent } from "./consent";
import { CONSENT_STORAGE_ERROR_EVENT, GOOGLE_CONSENT_COOKIE_NAME, GOOGLE_CONSENT_RELEASE_ENABLED, readGoogleConsentCookie } from "./google-consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { captureAttributionEntry, getAttributionTracker, syncAttributionEntryUrl } from "./attribution";
import { attributionTag, CLICK_FIELDS, UTM_FIELDS } from "./attribution-history";

export const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "";
export const ADS_TAG_ID = "AW-17610996814";
export const GOOGLE_CONTEXT_CHANGE_EVENT = "lilai:google-context-change";
export type GooglePurpose = "analytics" | "advertising";
export type GoogleParameters = Record<string, string | number | boolean>;
const AD_URL_FIELDS = [...CLICK_FIELDS, "dclid", "gclsrc", "gad_source", "gad_campaignid"] as const;
const CAMPAIGN_FIELDS = [...UTM_FIELDS, "utm_id", "utm_source_platform", "utm_creative_format", "utm_marketing_tactic", "srsltid"] as const;
export type GoogleContactData = { email?: string; phone?: string };

function marketingValue(value: string, identifier = false) {
  return value.length <= 500 && /^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._+:/|()&,-]*$/u.test(value) &&
    (identifier || !/(?:^|\D)\+?\d[\d ()-]{8,}\d(?:\D|$)/.test(value));
}

function campaignValue(params: URLSearchParams, key: string, value: string) {
  const metaAdId = ["utm_campaign", "utm_content", "utm_term"].includes(key) && params.get("utm_medium") === "paid_social" &&
    ["facebook", "instagram", "meta", "fb", "ig", "msg", "an"].includes(params.get("utm_source") ?? "") && /^\d{15,20}$/.test(value);
  return marketingValue(value, key === "utm_id" || metaAdId);
}

// Only the explicitly selected contact fields enter Google's official user_data.
export function googleUserData(contact?: GoogleContactData) {
  const email = contact?.email?.trim().toLowerCase();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return {};
  const phone = contact?.phone?.replace(/[ ()-]/g, "");
  return { email, ...(phone && /^\+[1-9]\d{10,14}$/.test(phone) ? { phone_number: phone } : {}) };
}

function safePublicPath(pathname: string): string | null {
  try {
    const path = decodeURIComponent(pathname);
    if (path.length > 1000 || !/^\/(?:[\p{L}\p{N}_.~-]+\/?)*$/u.test(path) ||
        /(?:^|\/)(?:api|wp-json|wp-admin|wp-login(?:\.php)?|login|logout|sign-?in|sign-?up|register|account|my-account|cart|checkout|pay|payment|billing|order|unsubscribe|feedback|private|member|students|users|profile|password|reset|auth|token)(?:\/|$|[-.])/i.test(path) ||
        /@|(?:^|\/)\+?\d{10,15}(?:\/|$)|\b[0-9a-f]{24,}\b/i.test(path)) return null;
    return pathname;
  } catch { return null; }
}

export function safeDocumentReferrer(referrer: string, advertising = false): boolean {
  if (!referrer) return true;
  try {
    const url = new URL(referrer);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password && !!safePublicPath(url.pathname) &&
      !/(?:^|\.)(?:localhost|local|internal|private|account|mail|email|login|auth|admin)(?:\.|$)/i.test(url.hostname) &&
      !/^(?:127\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|\[)/.test(url.hostname) &&
      [...url.searchParams].every(([key, value]) => !/^fbclid$/i.test(key) && !/token|password|email|phone|name|answer|auth|secret/i.test(key) &&
        (key === "_gl" ? /^[a-zA-Z0-9*_.~-]{1,1024}$/.test(value) : AD_URL_FIELDS.includes(key as typeof AD_URL_FIELDS[number]) ? advertising && !!attributionTag(value, true) : campaignValue(url.searchParams, key, value))) &&
      (!url.hash || /^[#\p{L}\p{N}_-]{1,101}$/u.test(decodeURIComponent(url.hash)));
  } catch { return false; }
}

function marketingUrl(href: string, preferences = { analytics: true, advertising: true }) {
  const url = new URL(href);
  for (const key of new Set(url.searchParams.keys())) {
    const value = url.searchParams.get(key)!;
    const keep = url.searchParams.getAll(key).length === 1 && (
      ((preferences.analytics || preferences.advertising) && CAMPAIGN_FIELDS.includes(key as typeof CAMPAIGN_FIELDS[number]) && campaignValue(url.searchParams, key, value)) ||
      (preferences.advertising && AD_URL_FIELDS.includes(key as typeof AD_URL_FIELDS[number]) && !!attributionTag(value, true)) ||
      (["p", "page_id"].includes(key) && /^[1-9]\d{0,9}$/.test(value)) ||
      (key === "s" && marketingValue(value)) ||
      (key === "intent" && url.pathname === "/language-school-signup/" && ["direct_application", "consultation"].includes(value)) ||
      (["gtm_debug", "_dbg"].includes(key) && /^(?:[0-9]{1,20}|x)$/.test(value)) ||
      (key === "_gl" && /^[a-zA-Z0-9*_.~-]{1,1024}$/.test(value))
    );
    if (!keep) url.searchParams.delete(key);
  }
  url.hash = "";
  return url;
}

declare global {
  interface Window {
    __lilaiGoogleSend?: (purpose: GooglePurpose, event: string, parameters: GoogleParameters, contact?: GoogleContactData) => boolean;
  }
}

// Google code can inspect the document beyond the explicit event parameters.
export function googlePageContext(href: string, referrer = "", title = "", advertising = false) {
  try {
    const url = new URL(href);
    const path = safePublicPath(url.pathname);
    if (url.origin !== "https://lilaiireland.com" || !path || ["preview", "rest_route"].some(key => url.searchParams.has(key))) return null;
    return { page_location: marketingUrl(href, { analytics: true, advertising }).href, page_referrer: safeDocumentReferrer(referrer, advertising) ? referrer : "",
      page_title: title && title.length <= 300 && !/@|[\u0000-\u001f]|\d{9,}/.test(title) ? title : path };
  } catch { return null; }
}

export function sendGoogleEvent(purpose: GooglePurpose, event: string, parameters: GoogleParameters,
  browser: Window | undefined = typeof window === "undefined" ? undefined : window, contact?: GoogleContactData): boolean {
  try {
    const preferences = browser && readGoogleConsentCookie(browser.document.cookie);
    if (!browser || !preferences?.[purpose] ||
        !googlePageContext(browser.location.href, "", "", preferences.advertising)) return false;
    return browser.__lilaiGoogleSend?.(purpose, event, parameters, contact) ?? false;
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
export function preparedGoogleUrl(preferences: NonNullable<ReturnType<typeof readGoogleConsentCookie>>) {
  const original = new URL(window.location.href);
  const url = marketingUrl(original.href, preferences);
  url.hash = original.hash;
  if (url.hash) {
    try {
      const anchor = decodeURIComponent(url.hash.slice(1));
      if (!/^[\p{L}\p{N}_-]{1,100}$/u.test(anchor) || !document.getElementById(anchor)) url.hash = "";
    } catch { url.hash = ""; }
  }
  return url;
}

export function prepareGoogleUrl(preferences: NonNullable<ReturnType<typeof readGoogleConsentCookie>>) {
  captureAttributionEntry();
  const url = preparedGoogleUrl(preferences);
  if (url.href !== window.location.href) {
    window.history.replaceState(window.history.state, "", url.href);
    syncAttributionEntryUrl();
  }
}

export function startGoogleMeasurement(productionDeployment: boolean) {
  if (!productionDeployment || !GOOGLE_CONSENT_RELEASE_ENABLED || !APPROVED_ATTRIBUTION_POLICY.enabled ||
      window.location.hostname !== "lilaiireland.com" || window.__lilaiGoogleSend) return () => {};
  const standalone = !!document.getElementById("lilai-shared-consent");
  if (standalone && document.querySelector('script[src*="googletagmanager.com/"], script[src*="google-analytics.com/"]')) {
    console.warn("Shared Google measurement not started: another tag sender requires manual review.");
    return () => {};
  }
  // Prevent a subsequent document from inheriting a private same-origin URL.
  const referrerPolicy = document.createElement("meta");
  referrerPolicy.name = "referrer"; document.head.append(referrerPolicy);
  const setReferrerPolicy = (advertising: boolean) => { referrerPolicy.content = safeDocumentReferrer(window.location.href, advertising) ? "strict-origin-when-cross-origin" : "no-referrer"; };
  const configured = new Set<GooglePurpose>();
  let started = false;
  // shortcut: withdrawal stops this document; remaining/regranted purposes resume
  // on full navigation. Replace only with a proven no-ping official teardown.
  let stopped = false;
  let lastConsent = DENIED_CONSENT;
  let previousConsent = "";
  let previousPage = "";
  let failed = false;
  let storageFailed = false;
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
    const preferences = readGoogleConsentCookie(document.cookie);
    setReferrerPolicy(!!preferences?.advertising);
    if (!preferences && document.cookie.split(";").some(part => part.trim().startsWith(GOOGLE_CONSENT_COOKIE_NAME + "="))) {
      try { document.cookie = GOOGLE_CONSENT_COOKIE_NAME + "=; Path=/; Max-Age=0; Secure; SameSite=Lax"; } catch { /* Invalid scope remains denied if storage is blocked. */ }
    }
    getAttributionTracker().sync();
    let context = safeDocumentReferrer(document.referrer, !!preferences?.advertising) ? googlePageContext(window.location.href, document.referrer, document.title, !!preferences?.advertising) : null;
    // WordPress owns functional URLs and commerce. Skip measurement rather than
    // rewrite unknown parameters/anchors or load a vendor on WooCommerce templates.
    if (standalone && (document.body?.classList?.contains("woocommerce") || document.body?.classList?.contains("woocommerce-page") ||
        (preferences && (() => {
          const original = new URL(window.location.href);
          const prepared = preparedGoogleUrl(preferences);
          original.searchParams.delete("fbclid");
          return prepared.href !== original.href;
        })()))) context = null;
    const allowed = {
      analytics: !!(!storageFailed && preferences?.analytics && context && /^G-[A-Z0-9]+$/.test(GA4_MEASUREMENT_ID)),
      advertising: !!(!storageFailed && preferences?.advertising && context),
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
    // An unmeasured page is not a withdrawal of still-valid consent.
    for (const purpose of ["analytics", "advertising"] as const) if (!preferences?.[purpose] || storageFailed) clearCookies(purpose);
    if (!allowed.analytics) previousPage = "";
    Object.assign(window, { [`ga-disable-${GA4_MEASUREMENT_ID}`]: !allowed.analytics });
    const consent = toGoogleConsent({ ...allowed, personalization: !!preferences?.personalization });
    const consentKey = JSON.stringify(consent);
    if (consentKey !== previousConsent) {
      gtag("set", { allow_google_signals: allowed.analytics && allowed.advertising && !!preferences?.personalization,
        allow_ad_personalization_signals: allowed.advertising && !!preferences?.personalization,
        allow_enhanced_conversions: allowed.advertising, ads_data_redaction: !allowed.advertising,
        url_passthrough: allowed.advertising, user_data: {} });
      gtag("consent", "update", consent);
      previousConsent = consentKey;
    }
    if (!context || !preferences || (!allowed.analytics && !allowed.advertising) || failed) return;
    prepareGoogleUrl(preferences);
    context = googlePageContext(window.location.href, document.referrer, document.title, preferences.advertising)!;
    setReferrerPolicy(preferences.advertising);
    referrerPolicy.content = "strict-origin-when-cross-origin";
    if (!started) {
      started = true;
      gtag("set", { ...context, linker: { accept_incoming: true } });
      gtag("js", new Date());
      const loader = document.createElement("script");
      loader.id = "lilai-google-gtag";
      loader.async = true;
      loader.referrerPolicy = "strict-origin-when-cross-origin";
      loader.src = `https://www.googletagmanager.com/gtag/js?id=${allowed.advertising ? ADS_TAG_ID : GA4_MEASUREMENT_ID}`;
      // Do not automatically replay conversions after an ambiguous loader failure.
      loader.onerror = () => {
        failed = true;
        for (let i = window.dataLayer!.length - 1; i >= 0; i--) {
          const command = window.dataLayer![i] as IArguments;
          if (command[0] === "event" && (command[2]?.send_to === GA4_MEASUREMENT_ID ||
              String(command[2]?.send_to).startsWith(ADS_TAG_ID + "/"))) window.dataLayer!.splice(i, 1);
        }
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
        cookie_flags: "SameSite=Lax;Secure" });
      configured.add(purpose);
    }
    const pageKey = context.page_location + window.location.search;
    if (allowed.analytics && previousPage !== pageKey) {
      previousPage = pageKey;
      gtag("event", "page_view", { send_to: GA4_MEASUREMENT_ID, ...context });
    }
  };
  window.__lilaiGoogleSend = (purpose, event, parameters, contact) => {
    sync();
    const expected = purpose === "analytics" ? GA4_MEASUREMENT_ID : ADS_TAG_ID + "/";
    if (failed || stopped || !configured.has(purpose) ||
        !readGoogleConsentCookie(document.cookie)?.[purpose] ||
        !(purpose === "analytics" ? parameters.send_to === expected : String(parameters.send_to).startsWith(expected))) return false;
    const preferences = readGoogleConsentCookie(document.cookie)!;
    const success = event === "conversion" || ["consult_submit_success", "direct_application_submit", "consultation_request_submit"].includes(event);
    gtag("event", event, { ...parameters, ...googlePageContext(window.location.href, document.referrer, document.title, preferences.advertising),
      user_data: googleUserData(preferences.advertising && success ? contact : undefined) });
    // Accepted for dispatch, NOT proof of Google receipt. Existing ACK guards own dedup.
    return true;
  };
  sync();
  window.addEventListener(CONSENT_STORAGE_ERROR_EVENT, () => {
    storageFailed = true;
    if (started && !stopped) { stopped = true; stopGoogleNetwork(); }
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  const events = [CONSENT_CHANGE_EVENT, "storage", "pageshow", "popstate", "hashchange", GOOGLE_CONTEXT_CHANGE_EVENT];
  for (const event of events) window.addEventListener(event, sync);
  window.setInterval(sync, 1000);
  // The shared layout/entry owns this for the document lifetime. React effect
  // remounts must not orphan a still-loaded vendor or create a second owner.
  return () => {};
}
