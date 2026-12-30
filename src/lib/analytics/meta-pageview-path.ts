export const META_PAGEVIEW_PATH = "/api/meta/pageview";

export function isMetaPageViewPath(path: string) {
  return path === META_PAGEVIEW_PATH;
}

const SENSITIVE_QUERY_KEY = /(?:^|[_-])(?:token|password|passwd|secret|auth|key|code|session|jwt|sig|signature|email|phone)(?:$|[_-])/i;

export function hasSensitiveQueryParam(href: string): boolean {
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
