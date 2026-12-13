// This namespace already belongs to Platform. Bypass framework HTML handling only here.
export async function serveTrackingAsset(request: Request, assets: { fetch(request: Request): Promise<Response> }): Promise<Response> {
  const path = new URL(request.url).pathname;
  const valid = /^\/assets\/tracking\/(?:[a-f0-9]{64}\/attribution-entry\.(?:js|css)|attribution-entry\.(?:js|css)|manifest\.json)$/.test(path);
  const failure = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store", "CDN-Cache-Control": "no-store", "Cloudflare-CDN-Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  if (!valid) return failure(404);
  if (!["GET", "HEAD"].includes(request.method)) return failure(405);
  // Do not let conditional/range requests bypass MIME validation or serve partial modules.
  const response = await assets.fetch(new Request(request.url, { method: request.method }));
  const type = response.headers.get("Content-Type") ?? "";
  const expected = path.endsWith(".js") ? /^(?:text|application)\/javascript\b/ : path.endsWith(".css") ? /^text\/css\b/ : /^application\/json\b/;
  if (response.status !== 200 || !expected.test(type)) {
    await response.body?.cancel();
    return failure(response.status === 404 ? 404 : 502);
  }
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", /\/tracking\/[a-f0-9]{64}\//.test(path) ? "public, max-age=31536000, immutable" : "no-store");
  headers.set("CDN-Cache-Control", headers.get("Cache-Control")!);
  headers.set("Cloudflare-CDN-Cache-Control", headers.get("Cache-Control")!);
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(response.body, { status: 200, headers });
}
