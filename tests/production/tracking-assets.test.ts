import assert from "node:assert/strict";
import test from "node:test";
import { serveTrackingAsset } from "../../cloudflare/tracking-assets";
import { productionRouteOwner } from "../../cloudflare/production-routing-policy";
import { routeProductionRequest } from "../../cloudflare/production-router";

test("existing Router sends stable/versioned tracking assets to Platform; MIME/cache/failure handling never uses WordPress", async () => {
  const version = "a".repeat(64);
  let originCalls = 0;
  let fallbackCalls = 0;
  let method = "";
  const originFetch = async () => { originCalls++; return new Response("WordPress HTML"); };
  for (const suffix of ["attribution-entry.js", "attribution-entry.css", "manifest.json", `${version}/attribution-entry.js`, `${version}/attribution-entry.css`, "missing.js"]) {
    const path = "/assets/tracking/" + suffix;
    assert.equal(productionRouteOwner(path), "platform");
    const assets = { fetch: async (request: Request) => {
      method = request.method;
      const type = suffix.endsWith(".js") ? "text/javascript" : suffix.endsWith(".css") ? "text/css" : "application/json";
      return new Response("fixture", { headers: { "Content-Type": type } });
    } };
    const response = await routeProductionRequest(new Request("https://lilaiireland.com" + path), {
      platform: { fetch: request => serveTrackingAsset(request, assets) }, originFetch,
    });
    assert.equal(response.status, suffix === "missing.js" ? 404 : 200);
    assert.equal(response.headers.get("Cache-Control"), suffix.startsWith(version) ? "public, max-age=31536000, immutable" : "no-store");
    assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
    if (response.status === 200) assert.equal(method, "GET");
  }
  for (const [status, type, expected] of [[404, "text/html", 404], [200, "text/html", 502], [302, "text/javascript", 502], [503, "text/plain", 502]] as const) {
    const assets = { fetch: async () => new Response("fallback", { status, headers: { "Content-Type": type } }) };
    const response = await serveTrackingAsset(new Request("https://lilaiireland.com/assets/tracking/attribution-entry.js"), assets);
    assert.equal(response.status, expected);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.equal(await response.text(), "");
  }
  const assets = { fetch: async (request: Request) => {
    fallbackCalls++; assert.equal(request.headers.get("Range"), null);
    assert.equal(request.method, "HEAD");
    return new Response(null, { headers: { "Content-Type": "text/css" } });
  } };
  const url = "https://lilaiireland.com/assets/tracking/attribution-entry.css";
  assert.equal((await serveTrackingAsset(new Request(url, { method: "HEAD", headers: { Range: "bytes=0-4" } }), assets)).status, 200);
  assert.equal((await serveTrackingAsset(new Request(url, { method: "POST" }), assets)).status, 405);
  assert.equal(fallbackCalls, 1);
  assert.equal(originCalls, 0);
});
