export {};

declare global {
  namespace Cloudflare {
    interface Env {
      ATTRIBUTION_RELEASE?: string;
      TURNSTILE_SECRET?: string;
      TURNSTILE_SITE_KEY?: string;
      TURNSTILE_HOSTNAMES?: string;
    }
  }
}
