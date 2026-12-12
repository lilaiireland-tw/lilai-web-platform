import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { decemberDepartureEvent as event } from "../src/content/events/december-departure-2026";
import { departureConfig as config } from "../src/content/events/december-departure-config";
import { productionRouteOwner } from "../cloudflare/production-routing-policy";
import { isStandaloneFrontendPath } from "../cloudflare/staging-policy";
import { routeProductionRequest } from "../cloudflare/production-router";
import { join } from "node:path";

async function main() {
  createRequire(import.meta.url).extensions[".css"] = module => { module.exports = {}; };
  const { eventRegistrations } = await import("../src/content/events");
  const { createEventRegistry, eventPath } = await import("../src/lib/events/event-registry");
  const { buildEventMetadata } = await import("../src/lib/events/event-metadata");
  const { EventPage } = await import("../src/components/events/EventPage");
  const { getEventPolicy } = await import("../src/lib/events/event-policy");
  assert.equal(event.status, "draft");
  assert.equal(config.campaignStatus, "draft");
  assert.equal(config.publishedAt, null);
  assert.equal(config.officialTermsApproved, false);
  assert.equal(config.analytics.sendInDraft, false);
  assert.equal(Object.keys(config.launchGate).length, 16);
  assert(Object.values(config.launchGate).every(value => value === false));
  assert.deepEqual([config.goPrizeAmount, config.goWinnerCount, config.goPrizePerWinner], [3000, 3, 1000]);
  assert.equal(event.endAt, "2026-12-31T23:59:59+08:00");
  for (const production of [true, false]) for (const includeDrafts of [true, false]) {
    const registry = createEventRegistry(eventRegistrations, { production, includeDrafts });
    assert.equal(Boolean(registry.resolve(event.slug)), !production && includeDrafts);
    assert.equal(registry.slugs().includes(event.slug), !production && includeDrafts);
    assert(!registry.indexable().includes(event));
    assert(!registry.list("active").includes(event) && !registry.list("archived").includes(event));
  }
  const prior = { ...process.env };
  try {
    process.env.EVENT_DEPLOYMENT_ENV = "production";
    process.env.EVENTS_INCLUDE_DRAFTS = "true";
    assert.deepEqual(getEventPolicy(), { production: true, includeDrafts: false });
  } finally { process.env = prior; }
  assert.equal(eventPath(event.slug), "/december-departure-2026/");
  const metadata = buildEventMetadata(event, { production: false, includeDrafts: true });
  assert.equal(metadata.alternates?.canonical, "https://lilaiireland.com/december-departure-2026/");
  assert.deepEqual(metadata.robots, { index: false, follow: false });
  for (const prefix of ["/", "/events/"]) for (const suffix of ["", "/", "?preview=true", "/?p=1"]) {
    const path = `${prefix}${event.slug}${suffix}`;
    assert.equal(productionRouteOwner(path), "platform");
    assert(isStandaloneFrontendPath(new URL(path, "https://lilaiireland.com").pathname));
    let originCalled = false;
    const result = await routeProductionRequest(new Request(`https://lilaiireland.com${path}`), {
      platform: { fetch: async () => new Response(null, { status: 404 }) },
      originFetch: async () => { originCalled = true; return new Response("WordPress"); },
    });
    assert.equal(result.status, 404);
    assert(!originCalled, "Campaign 404 must never fall back to WordPress");
  }
  const registration = createEventRegistry(eventRegistrations, { production: false, includeDrafts: true }).resolve(event.slug)!;
  assert(registration.Content);
  const html = renderToStaticMarkup(createElement(EventPage, { registration }));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert(!/<header\b|<footer\b|<iframe\b|data:image|dangerouslySetInnerHTML/.test(html));
  let previous = -1;
  for (const id of ["top", "rewards", "plan", "contact", "talk", "go", "why", "join", "faq", "terms"]) {
    const position = html.indexOf(`id="${id}"`);
    assert(position > previous, `${id} source section order`); previous = position;
  }
  assert.equal((html.match(/class="ldc-faq__btn"/g) || []).length, 16);
  assert.equal((html.match(/class="ldc-faq__a" hidden=""/g) || []).length, 16);
  assert(!html.includes("2027/01/15"), "Superseded draw date must not be published");
  assert.equal((html.match(/>Instagram 粉絲專頁<\/a>/g) || []).length, 7);
  assert.equal((html.match(/抽獎日期待公布/g) || []).length, 6);
  assert(html.includes("PLAN 與 GO 統一抽獎，日期待公布"));
  for (const link of html.match(/<a\b[^>]*>Instagram 粉絲專頁<\/a>/g) || []) {
    assert(link.includes('href="https://www.instagram.com/lilaiireland/"'));
    assert(link.includes('target="_blank"') && link.includes('rel="noopener noreferrer"'));
    assert(!link.includes("data-track"), "No new Instagram tracking event");
  }
  for (const copy of ["總獎額 NT$3,000", "共抽 3 位", "每位全家 NT$1,000", "完成訂金支付", "繳交學校報名所需資料", "經哩來核對", "NEEDS_CONFIRMATION", "（待補）"]) assert(html.includes(copy), copy);
  for (const url of [config.planUrl, config.goUrl, config.officialLineUrl]) assert(html.includes(`href="${url}"`));
  for (const image of html.match(/<img\b[^>]*>/g) || []) {
    assert(/width="\d+" height="\d+"/.test(image));
    assert(existsSync(`public${image.match(/src="([^"]+)"/)![1]}`));
    assert(image.includes('loading="lazy"') || image.includes('fetchPriority="high"'));
  }
  const client = readFileSync("src/components/events/december-departure/DecemberDepartureInteractions.tsx", "utf8");
  assert(!/dataLayer|gtag|dispatchEvent|fetch\(/.test(client), "Draft interactions send no campaign events");
  if (process.argv[2]) {
    const source = process.argv[2];
    const original = readFileSync(join(source, "campaign-config.js"), "utf8");
    assert.deepEqual(config, JSON.parse(original.match(/\/\* LDC26:CONFIG-START \*\/([\s\S]*?)\/\* LDC26:CONFIG-END \*\//)![1]));
    const assets = new Set([...html.matchAll(/src="(\/events\/december-departure-2026\/[^\"]+)"/g)].map(match => match[1]));
    assets.add(event.seo.ogImage.src);
    for (const asset of assets) assert(readFileSync(`public${asset}`).equals(readFileSync(join(source, "assets", asset.replace("/events/december-departure-2026/", "")))), `${asset} original bytes`);
    assert.equal(assets.size, 8);
    console.log("PASS original v1.5.0 config equality and all 8 image byte comparisons");
  }
  if (process.env.DEPARTURE_PRODUCTION_QA_URL) {
    const origin = new URL(process.env.DEPARTURE_PRODUCTION_QA_URL);
    assert.equal(origin.hostname, "127.0.0.1", "HTTP guard checks only run against a local build");
    for (const prefix of ["/", "/events/"]) for (const suffix of ["", "/", "?preview=true", "/?ldc_preview=ended", "/?p=1"]) {
      const response = await fetch(new URL(`${prefix}${event.slug}${suffix}`, origin));
      assert.equal(response.status, 404);
      assert(!(await response.text()).includes("data-ldc-root"));
    }
    for (const path of ["/events", "/sitemap.xml", "/events-sitemap.xml"]) {
      const response = await fetch(new URL(path, origin));
      assert.equal(response.status, 200);
      assert(!(await response.text()).includes(event.slug));
    }
    console.log("PASS local production build: both draft routes/queries 404 without campaign HTML, no index/sitemap discovery");
  }
  console.log("PASS December native content/assets/FAQ, source prizes/config/gates, preview-only registry, canonical/noindex, both route owners and no WordPress fallback");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
