import { CONSENT_CHANGE_EVENT, DENIED_CONSENT, readCurrentConsentCookie, toGoogleConsent } from "./consent";
import { APPROVED_ATTRIBUTION_POLICY } from "./attribution-schema";
import { attributionLandingPath, attributionTag, CLICK_FIELDS, UTM_FIELDS } from "./attribution-history";
import { IMPORTANT_URLS, STATIC_SITEMAP_URLS } from "../../data/urlMap";
import { primaryNavigation, aboutNavigation } from "../../config/navigation";
import { eventManifest } from "../../content/events/event-manifest";

export const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "";
export const ADS_TAG_ID = "AW-17610996814";
export const GOOGLE_CONTEXT_CHANGE_EVENT = "lilai:google-context-change";
export type GooglePurpose = "analytics" | "advertising";
export type GoogleParameters = Record<string, string | number | boolean>;
const publicPaths = new Set([
  ...IMPORTANT_URLS, ...STATIC_SITEMAP_URLS, ...primaryNavigation.map(link => link.href),
  ...aboutNavigation.map(link => link.href), "/events", ...eventManifest.map(event => `/events/${event.slug}`),
].map(path => path.replace(/\/$/, "") || "/"));

declare global {
  interface Window {
    __lilaiGoogleSend?: (purpose: GooglePurpose, event: string, parameters: GoogleParameters) => boolean;
  }
}

// Google code can inspect the document beyond the explicit event parameters.
export function googlePageContext(href: string) {
  try {
    const url = new URL(href);
    const path = attributionLandingPath(url.pathname);
    if (url.origin !== "https://lilaiireland.com" || !path || !publicPaths.has(path.replace(/\/$/, "") || "/") ||
        !["", "#form", "#direct-application-form", "#site-content", "#faq", "#partner-schools"].includes(url.hash) ||
        /(?:password|reset|auth|login|account|order|cart|search)/i.test(path)) return null;
    for (const [key, value] of url.searchParams) {
      if (key === "intent" && !["direct_application", "consultation"].includes(value)) return null;
      if (!([...UTM_FIELDS, ...CLICK_FIELDS, "intent"] as readonly string[]).includes(key) ||
          !attributionTag(value, (CLICK_FIELDS as readonly string[]).includes(key))) return null;
    }
    return { page_location: url.origin + path, page_referrer: "", page_title: path };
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

export function startGoogleMeasurement(productionDeployment: boolean) {
  if (!productionDeployment || !APPROVED_ATTRIBUTION_POLICY.enabled ||
      window.location.hostname !== "lilaiireland.com" || window.__lilaiGoogleSend) return () => {};
  type Runtime = { frame: HTMLIFrameElement; key: string; queue: unknown[][]; ready: boolean };
  const runtimes = new Map<GooglePurpose, Runtime>();
  const remove = (purpose: GooglePurpose) => {
    const runtime = runtimes.get(purpose);
    if (runtime) {
      const doc = runtime.frame.contentDocument;
      if (doc) {
        // Block unload beacons before destroying the runtime on withdrawal.
        const csp = doc.createElement("meta");
        csp.httpEquiv = "Content-Security-Policy";
        csp.content = "default-src 'none'; connect-src 'none'; img-src 'none'";
        doc.head.append(csp);
      }
      runtime.queue.length = 0;
      runtime.frame.remove();
    }
    runtimes.delete(purpose);
  };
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
    const context = googlePageContext(window.location.href);
    for (const purpose of ["analytics", "advertising"] as const) {
      const id = purpose === "analytics" ? GA4_MEASUREMENT_ID : ADS_TAG_ID;
      if (!preferences?.[purpose] || !context || (purpose === "analytics" && !/^G-[A-Z0-9]+$/.test(id))) {
        remove(purpose);
        if (!preferences?.[purpose]) clearCookies(purpose);
        continue;
      }
      const incoming = new URL(window.location.href).searchParams;
      const fields = purpose === "analytics" ? UTM_FIELDS : CLICK_FIELDS;
      const key = JSON.stringify([context, fields.map(field => incoming.get(field)), purpose === "advertising" && preferences.personalization]);
      if (runtimes.get(purpose)?.key === key) continue;
      remove(purpose);
      const frame = document.createElement("iframe");
      frame.hidden = true;
      frame.title = `Google ${purpose}`;
      frame.dataset.googlePurpose = purpose;
      frame.referrerPolicy = "no-referrer";
      // Separate documents terminate timers/listeners/queues on withdrawal without
      // reloading the student's form. CSP also blocks connected destinations.
      frame.sandbox.add("allow-scripts", "allow-same-origin");
      const destinations = purpose === "analytics"
        ? "https://*.google-analytics.com https://analytics.google.com"
        : "https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com/pagead/ https://www.google.com/ccm/";
      const consent = toGoogleConsent({ analytics: purpose === "analytics", advertising: purpose === "advertising",
        personalization: purpose === "advertising" && preferences.personalization });
      const location = new URL(context.page_location);
      if (purpose === "advertising") for (const field of CLICK_FIELDS) {
        const click = attributionTag(incoming.get(field), true);
        if (click) location.searchParams.set(field, click);
      }
      const measurementContext = { ...context, page_location: location.href };
      const campaign = purpose === "analytics" ? Object.fromEntries(UTM_FIELDS.flatMap(field => {
        const value = attributionTag(incoming.get(field));
        return value ? [[field === "utm_campaign" ? "campaign_name" : field.replace("utm_", "campaign_"), value]] : [];
      })) : {};
      const config = { ...measurementContext, send_page_view: false, groups: purpose,
        cookie_domain: "lilaiireland.com",
        allow_google_signals: false, allow_ad_personalization_signals: false, allow_enhanced_conversions: false,
        ads_data_redaction: true, url_passthrough: false, cookie_flags: "SameSite=Lax;Secure" };
      frame.src = "/assets/google-measurement.html" + (purpose === "advertising" ? location.search : "");
      const runtime: Runtime = { frame, key, queue: [], ready: false };
      runtimes.set(purpose, runtime);
      frame.onload = () => {
        if (runtimes.get(purpose) !== runtime || !readCurrentConsentCookie(document.cookie)?.[purpose]) return;
        const doc = frame.contentDocument;
        const child = frame.contentWindow as Window;
        if (!doc?.querySelector('meta[name="lilai-measurement-frame"][content="basic-v1"]') || !child.gtag) return;
        const csp = doc.createElement("meta");
        csp.httpEquiv = "Content-Security-Policy";
        csp.content = `default-src 'none'; script-src https://www.googletagmanager.com; connect-src ${destinations}; img-src ${destinations};`;
        doc.head.append(csp);
        if (purpose === "advertising") Object.assign(child, { [`ga-disable-${GA4_MEASUREMENT_ID}`]: true });
        child.gtag("consent", "default", DENIED_CONSENT);
        child.gtag("consent", "update", consent);
        child.gtag("set", { ...measurementContext, ...campaign, ads_data_redaction: true, url_passthrough: false });
        child.gtag("js", new Date());
        child.gtag("config", id, config);
        if (purpose === "analytics") child.gtag("event", "page_view", { send_to: id, ...measurementContext });
        runtime.ready = true;
        for (const command of runtime.queue) (frame.contentWindow as Window)?.gtag?.(...command);
        runtime.queue.length = 0;
        const loader = doc.createElement("script");
        loader.async = true;
        loader.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
        doc.head.append(loader);
      };
      document.body.append(frame);
    }
  };
  window.__lilaiGoogleSend = (purpose, event, parameters) => {
    sync();
    const runtime = runtimes.get(purpose);
    const expected = purpose === "analytics" ? GA4_MEASUREMENT_ID : ADS_TAG_ID + "/";
    if (!runtime || !(purpose === "analytics" ? parameters.send_to === expected : String(parameters.send_to).startsWith(expected))) return false;
    const command = ["event", event, { ...parameters, ...googlePageContext(window.location.href) }];
    if (runtime.ready) (runtime.frame.contentWindow as Window)?.gtag?.(...command);
    else runtime.queue.push(command);
    return true;
  };
  sync();
  document.addEventListener("visibilitychange", sync);
  window.addEventListener(CONSENT_CHANGE_EVENT, sync);
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);
  window.addEventListener(GOOGLE_CONTEXT_CHANGE_EVENT, sync);
  const timer = window.setInterval(sync, 1000);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener(CONSENT_CHANGE_EVENT, sync);
    window.removeEventListener("popstate", sync);
    window.removeEventListener("hashchange", sync);
    window.removeEventListener(GOOGLE_CONTEXT_CHANGE_EVENT, sync);
    remove("analytics"); remove("advertising");
    delete window.__lilaiGoogleSend;
  };
}
