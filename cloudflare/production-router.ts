import { departureExpiresAt } from "../src/content/events/december-departure-config";
import { productionRouteOwner, PRODUCTION_HOSTNAME } from "./production-routing-policy";

export interface ProductionRouterServices {
  platform: { fetch(request: Request): Promise<Response> };
  originFetch?: (request: Request) => Promise<Response>;
}

/**
 * Dispatch an incoming request to the private platform service only when the
 * production ownership policy allows it. Origin requests use the original
 * Request object so method, body, query, headers, and cookies stay intact.
 */
export async function routeProductionRequest(
  request: Request,
  services: ProductionRouterServices,
): Promise<Response> {
  const url = new URL(request.url);
  let pathname: string;
  try { pathname = decodeURIComponent(url.pathname).replace(/\/+$/, ""); }
  catch { return new Response(null, { status: 400 }); }
  const campaign = pathname === "/december-departure-2026" || pathname === "/events/december-departure-2026";
  if (url.hostname === PRODUCTION_HOSTNAME && campaign) {
    const headers = new Headers({
      "Cache-Control": "no-store",
      "CDN-Cache-Control": "no-store",
      "Cloudflare-CDN-Cache-Control": "no-store",
    });
    if (!Number.isFinite(departureExpiresAt) || Date.now() >= departureExpiresAt) {
      headers.set("Location", "https://lilaiireland.com/");
      return new Response(null, { status: 302, headers });
    }
    // Return HTML for RSC/prefetch too: Next falls back to a fresh document navigation.
    const upstreamHeaders = new Headers(request.headers);
    for (const name of ["rsc", "next-router-state-tree", "next-router-prefetch", "next-url", "if-none-match", "if-modified-since"]) upstreamHeaders.delete(name);
    upstreamHeaders.set("Cache-Control", "no-cache");
    const response = await services.platform.fetch(new Request(request, { headers: upstreamHeaders }));
    const result = new Response(response.body, response);
    headers.forEach((value, name) => result.headers.set(name, value));
    return result;
  }
  if (productionRouteOwner(request.url) === "platform") {
    return services.platform.fetch(request);
  }

  return (services.originFetch ?? fetch)(request);
}
