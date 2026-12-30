export function safePublicPath(pathname: string): string | null {
  try {
    const path = decodeURIComponent(pathname);
    if (path.length > 1000 || !/^\/(?:[\p{L}\p{N}_.~-]+\/?)*$/u.test(path) ||
        /(?:^|\/)(?:api|wp-json|wp-admin|wp-login(?:\.php)?|login|logout|sign-?in|sign-?up|register|account|my-account|cart|checkout|pay|payment|billing|order|unsubscribe|feedback|private|member|students|users|profile|password|reset|auth|token)(?:\/|$|[-.])/i.test(path) ||
        /@|(?:^|\/)\+?\d{10,15}(?:\/|$)|\b[0-9a-f]{24,}\b/i.test(path)) return null;
    return pathname;
  } catch { return null; }
}
