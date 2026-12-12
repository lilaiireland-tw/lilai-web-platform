import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { readFileSync } from "node:fs";

async function main() {
  process.env.SITE_DEPLOYMENT_ENV = "production";
  process.env.EVENT_DEPLOYMENT_ENV = "production";
  process.env.EVENTS_INCLUDE_DRAFTS = "false";
  createRequire(import.meta.url).extensions[".css"] = module => { module.exports = {}; };

  const [{ eventRegistry }, { buildEventMetadata, buildEventsIndexMetadata }, { default: sitemap }, robotsModule, { STATIC_SITEMAP_URLS, IMPORTANT_URLS }] = await Promise.all([
    import("../src/lib/events/event-registry"),
    import("../src/lib/events/event-metadata"),
    import("../src/app/sitemap"),
    import("../src/app/robots"),
    import("../src/data/urlMap")
  ]);
  const { buildEventSitemapUrls } = await import("../src/lib/events/event-sitemap");
  const { active, archived, draft, registrations } = await import("./fixtures/events");
  const { createEventRegistry } = await import("../src/lib/events/event-registry");

  const daydream = eventRegistry.resolve("daydream-adventure-2027")?.event;
  assert(daydream, "Daydream event fixture should be registered");
  assert.deepEqual(buildEventMetadata(daydream).robots, { index: false, follow: true });
  assert.equal(buildEventMetadata(daydream).alternates?.canonical, "https://lilaiireland.com/events/daydream-adventure-2027");
  assert.deepEqual(buildEventsIndexMetadata().robots, { index: false, follow: true });
  const fixtureRegistry = createEventRegistry([
    ...registrations,
    { event: daydream },
    { event: { ...active, slug: "december-departure-2026" } },
  ], { production: true, includeDrafts: false });
  assert.deepEqual(buildEventSitemapUrls(fixtureRegistry.indexable()), [
    `https://lilaiireland.com/events/${active.slug}`,
    `https://lilaiireland.com/events/${archived.slug}`
  ]);
  assert(!buildEventSitemapUrls(fixtureRegistry.indexable()).some(url => url.includes(draft.slug)));
  assert(STATIC_SITEMAP_URLS.some(path => path === "/consult"), "Consult should use the slashless canonical in the existing sitemap");
  const home = readFileSync("src/content/home.html", "utf8");
  const assessmentLinks = home.match(/<a\b[^>]*data-cta-link="assessment"[^>]*>/g) ?? [];
  assert.equal(assessmentLinks.length, 3);
  assessmentLinks.forEach(link => assert.match(link, /href="\/consult"/));
  assert(!home.includes("free-departure-assessment"));
  for (const paths of [STATIC_SITEMAP_URLS, IMPORTANT_URLS]) {
    assert(!paths.some(path => path.includes("free-departure-assessment")));
  }
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("WordPress sitemap sources are intentionally isolated in this regression check"); };
  const originalIndexable = eventRegistry.indexable;
  eventRegistry.indexable = fixtureRegistry.indexable;
  let currentSitemap: Awaited<ReturnType<typeof sitemap>>;
  try {
    currentSitemap = await sitemap();
  } finally {
    globalThis.fetch = originalFetch;
    eventRegistry.indexable = originalIndexable;
  }
  const sitemapUrls = currentSitemap.map(item => item.url);
  assert(sitemapUrls.includes("https://lilaiireland.com/consult"));
  assert.equal(sitemapUrls.filter(url => url === "https://lilaiireland.com/ireland-25-plus-8").length, 1);
  assert(!sitemapUrls.some(url => /^https:\/\/lilaiireland\.com\/events\/?$/.test(url)));
  assert(!sitemapUrls.some(url => url.includes("december-departure-2026")));
  for (const event of [active, archived]) {
    assert(sitemapUrls.includes(`https://lilaiireland.com/events/${event.slug}`), "Other indexable events remain in the Next sitemap");
  }
  assert(!sitemapUrls.includes("https://lilaiireland.com/events/daydream-adventure-2027"));
  assert.deepEqual(robotsModule.default().sitemap, [
    "https://lilaiireland.com/sitemap_index.xml",
    "https://lilaiireland.com/sitemap.xml",
    "https://lilaiireland.com/events-sitemap.xml"
  ]);

  process.env.SITE_DEPLOYMENT_ENV = "preview";
  process.env.EVENT_DEPLOYMENT_ENV = "preview";
  assert.deepEqual(await sitemap(), [], "Preview sitemap stays empty");
  assert.deepEqual(robotsModule.default().rules, [{ userAgent: "*", disallow: "/" }]);
  process.env.SITE_DEPLOYMENT_ENV = "production";
  process.env.EVENT_DEPLOYMENT_ENV = "production";

  let port = 0;
  for (let attempt = 0; attempt < 10 && port < 5000; attempt++) {
    const probe = createServer();
    probe.listen(0, "127.0.0.1");
    await once(probe, "listening");
    const address = probe.address();
    assert(address && typeof address !== "string");
    port = address.port;
    await new Promise<void>(resolve => probe.close(() => resolve()));
  }
  assert(port >= 5000, `Unable to select an unreserved test port: ${port}`);

  // Model a CMS slug collision without contacting production WordPress.
  const wordpress = createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify(request.url?.startsWith("/pages?")
      ? [{ slug: "ireland-25-plus-8" }, { slug: "language-school-signup" }, { slug: "free-departure-assessment" }, { slug: "consult" }, { slug: "events" }, { slug: "december-departure-2026" }, { slug: "retained-page" }]
      : [{ slug: "free-departure-assessment" }, { slug: "events" }, { slug: "december-departure-2026" }, { slug: "retained-post" }]));
  });
  let app: ReturnType<typeof spawn> | undefined;
  let logs = "";
  try {
    wordpress.listen(0, "127.0.0.1");
    await once(wordpress, "listening");
    const wordpressAddress = wordpress.address();
    assert(wordpressAddress && typeof wordpressAddress !== "string");
    app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", String(port)], {
      env: { ...process.env, SITE_DEPLOYMENT_ENV: "production", EVENT_DEPLOYMENT_ENV: "production", EVENTS_INCLUDE_DRAFTS: "false", WORDPRESS_API_BASE: `http://127.0.0.1:${wordpressAddress.port}` },
      stdio: ["ignore", "pipe", "pipe"]
    });
    app.stdout?.on("data", data => { logs += data; });
    app.stderr?.on("data", data => { logs += data; });
    const origin = `http://127.0.0.1:${port}`;
    const get = (path: string, redirect: RequestRedirect = "manual") => fetch(`${origin}${path}`, { redirect, signal: AbortSignal.timeout(30000) });

    let ready = false;
    for (let i = 0; i < 60; i++) {
      if (app.exitCode !== null) throw new Error(logs);
      try { if ((await get("/events")).status === 200) { ready = true; break; } } catch { /* wait for dev server */ }
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    assert(ready, logs);

    const routes = [
      ["/consult", "/consult/"],
      ["/events", "/events/"],
      ["/ireland-25-plus-8", "/ireland-25-plus-8/"],
      ["/language-school-signup/", "/language-school-signup"]
    ] as const;
    for (const [canonicalPath, aliasPath] of routes) {
      const canonicalResponse = await get(canonicalPath);
      assert.equal(canonicalResponse.status, 200, `${canonicalPath} canonical should return HTTP 200`);
      const html = await canonicalResponse.text();
      assert(html.includes(`href="https://lilaiireland.com${canonicalPath}"`), `${canonicalPath} canonical metadata`);

      const alias = await get(aliasPath);
      assert.equal(alias.status, 308, `${aliasPath} should redirect`);
      const location = new URL(alias.headers.get("location")!, origin);
      assert.equal(location.pathname, canonicalPath);

      const queryAlias = await get(`${aliasPath}?utm_source=seo-regression`);
      assert.equal(queryAlias.status, 308, `${aliasPath} with query should redirect`);
      const queryLocation = new URL(queryAlias.headers.get("location")!, origin);
      assert.equal(queryLocation.pathname, canonicalPath);
      assert.equal(queryLocation.search, "?utm_source=seo-regression");
    }

    const consult = await (await get("/consult")).text();
    assert.match(consult, /name="robots" content="index, follow"/);
    const events = await (await get("/events")).text();
    assert.match(events, /name="robots" content="noindex, follow"/);
    const ireland = await get("/ireland-25-plus-8");
    assert.doesNotMatch(ireland.headers.get("x-robots-tag") ?? "", /noindex/i);
    assert.match(await ireland.text(), /name="robots" content="index, follow"/);
    const signup = await get("/language-school-signup/");
    assert.doesNotMatch(signup.headers.get("x-robots-tag") ?? "", /noindex/i);
    assert.match(await signup.text(), /name="robots" content="index, follow"/);
    const sitemapResponse = await get("/sitemap.xml");
    assert.equal(sitemapResponse.status, 200);
    const sitemapXml = await sitemapResponse.text();
    assert(!/<loc>https:\/\/lilaiireland\.com\/events\/?<\/loc>/.test(sitemapXml), "Events Index must not appear through Platform or CMS sitemap sources");
    assert(!sitemapXml.includes("december-departure-2026"), "December campaign must not appear through Platform or CMS sitemap sources");
    assert(!sitemapXml.includes("free-departure-assessment"), "Retired assessment slug must be excluded from both WP posts and pages");
    assert(sitemapXml.includes("<loc>https://lilaiireland.com/retained-page/</loc>"));
    assert(sitemapXml.includes("<loc>https://lilaiireland.com/retained-post/</loc>"));
    assert.equal((sitemapXml.match(/<loc>https:\/\/lilaiireland\.com\/consult<\/loc>/g) ?? []).length, 1);
    assert.equal((sitemapXml.match(/<loc>https:\/\/lilaiireland\.com\/ireland-25-plus-8<\/loc>/g) ?? []).length, 1);
    assert.equal((sitemapXml.match(/<loc>https:\/\/lilaiireland\.com\/language-school-signup\/<\/loc>/g) ?? []).length, 1);
    assert(!sitemapXml.includes("<loc>https://lilaiireland.com/ireland-25-plus-8/</loc>"), "CMS slug must not duplicate the Platform canonical");
    const robotTxt = await (await get("/robots.txt")).text();
    assert(robotTxt.includes("Sitemap: https://lilaiireland.com/sitemap_index.xml"));
    assert(robotTxt.includes("Sitemap: https://lilaiireland.com/sitemap.xml"));
    assert(robotTxt.includes("Sitemap: https://lilaiireland.com/events-sitemap.xml"));

    const eventSitemapResponse = await get("/events-sitemap.xml");
    assert.equal(eventSitemapResponse.status, 200);
    assert.match(eventSitemapResponse.headers.get("content-type") ?? "", /(?:application|text)\/xml/i);
    const eventSitemap = await eventSitemapResponse.text();
    assert.match(eventSitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset\b/);
    assert.match(eventSitemap, /<\/urlset>\s*$/);
    assert.equal((eventSitemap.match(/<loc>/g) ?? []).length, (eventSitemap.match(/<\/loc>/g) ?? []).length);
    assert.deepEqual([...eventSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]), buildEventSitemapUrls(eventRegistry.indexable()));
    assert(!/<loc>https:\/\/lilaiireland\.com\/events\/?<\/loc>/.test(eventSitemap));
    assert(!eventSitemap.includes("december-departure-2026"));
    assert(!eventSitemap.includes("daydream-adventure-2027"), "noindex Daydream must not be submitted");
    console.log("PASS direct canonical 200s, slash/query redirects, robots directives, WordPress and Platform sitemap discovery, and indexable event sitemap coverage");
  } finally {
    if (app && app.exitCode === null) { const exited = once(app, "exit"); app.kill(); await exited; }
    if (wordpress.listening) await new Promise<void>(resolve => wordpress.close(() => resolve()));
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
