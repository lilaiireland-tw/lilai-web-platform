import { safePublicPath } from "./public-page-path";

export const META_PAGEVIEW_PATH = "/api/meta/pageview";
export const META_PAGEVIEW_ORIGIN = "https://lilaiireland.com";

export function isMetaPageViewPath(path: string) {
  return path === META_PAGEVIEW_PATH;
}

const SENSITIVE_QUERY_KEY = /(?:^|[_-])(?:token|password|passwd|secret|auth|key|code|session|jwt|sig|signature|email|phone|nonce|preview)(?:$|[_-])/i;
const NON_PUBLIC_QUERY_KEYS = new Set(["rest_route", "wc-api", "wc-ajax", "add-to-cart", "remove_item"]);
const META_SOURCES = new Set(["facebook", "instagram", "meta", "fb", "ig", "msg", "an"]);
const META_AD_ID_KEYS = new Set(["utm_campaign", "utm_content", "utm_term"]);

export function sanitizeMetaPageViewUrl(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }

  if (url.origin !== META_PAGEVIEW_ORIGIN || url.username || url.password || !safePublicPath(url.pathname)) return null;
  if (/(?:^|\/)(?:wc-api|wc-ajax)(?:\/|$)|\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i.test(decodeURIComponent(url.pathname))) return null;

  const params = url.searchParams;
  const hasMetaCampaign = params.getAll("utm_source").length === 1 && META_SOURCES.has(params.get("utm_source") ?? "") &&
    params.getAll("utm_medium").length === 1 && params.get("utm_medium") === "paid_social";
  for (const key of new Set(params.keys())) {
    const normalizedKey = key.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    if (SENSITIVE_QUERY_KEY.test(normalizedKey) || NON_PUBLIC_QUERY_KEYS.has(normalizedKey)) return null;

    const value = params.get(key)!;
    const keep = params.getAll(key).length === 1 && (
      (hasMetaCampaign && (key === "utm_source" || key === "utm_medium" || (META_AD_ID_KEYS.has(key) && /^\d{15,20}$/.test(value)))) ||
      (url.pathname === "/" && (key === "p" || key === "page_id") && /^[1-9]\d{0,9}$/.test(value)) ||
      (url.pathname === "/language-school-signup/" && key === "intent" && (value === "direct_application" || value === "consultation"))
    );
    if (!keep) params.delete(key);
  }
  url.hash = "";
  return url.href.length <= 1000 ? url.href : null;
}
