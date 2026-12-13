import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { decemberDepartureEvent as event, getStatus } from "../src/content/events/december-departure-2026";
import { departureConfig as config, departureExpiresAt } from "../src/content/events/december-departure-config";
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
  assert.equal(event.status, getStatus(config.campaignStatus));
  assert.equal(config.campaignStatus, "active");
  assert.equal(config.publishedAt, "2026-12-13T00:33:28Z");
  assert.equal(config.officialTermsApproved, true);
  assert(Object.values(config.launchGate).every(value => value === true), "All 16 Launch Gates must be approved for publication");
  assert.equal(config.analytics.sendInDraft, false);
  assert.deepEqual([config.startDate, config.endDate, config.timeZone], ["2026-12-01", "2026-12-31", "Asia/Taipei"]);
  assert.equal(config.talkQuotaFull, false);
  assert.equal(Object.keys(config.launchGate).length, 16);
  assert(Object.values(config.launchGate).every(value => typeof value === "boolean"));
  assert.deepEqual([config.planWinnerCount, config.planPrizeAmount, config.talkGiftQuota, config.talkGiftAmount, config.goPrizeAmount, config.goWinnerCount, config.goPrizePerWinner], [2, 500, 20, 155, 3000, 3, 1000]);
  assert.equal(event.endAt, "2026-12-31T23:59:59+08:00");
  const savedConfig = structuredClone(config);
  const originalNow = Date.now;
  try {
    Date.now = () => Date.parse("2026-12-15T00:00:00+08:00");
    Object.assign(config, { campaignStatus: "active", publishedAt: "2026-12-12T12:00:00+08:00", officialTermsApproved: true,
      launchGate: Object.fromEntries(Object.keys(config.launchGate).map(key => [key, true])) });
    assert.equal(getStatus(), "active");
    for (const key of Object.keys(config.launchGate)) {
      Object.assign(config.launchGate, { [key]: false });
      assert.equal(getStatus(), "draft", `Missing ${key} must fail closed`);
      Object.assign(config.launchGate, { [key]: true });
    }
    for (const publishedAt of [null, "invalid", "2026-12-20T00:00:00+08:00", "2027-01-01T00:00:00+08:00"]) {
      Object.assign(config, { publishedAt }); assert.equal(getStatus(), "draft");
    }
    Object.assign(config, { publishedAt: "2026-12-12T12:00:00+08:00" });
    Date.now = () => departureExpiresAt - 1; assert.equal(getStatus(), "active");
    Date.now = () => departureExpiresAt; assert.equal(getStatus(), "archived");
    assert.equal(getStatus("draft"), "draft");
    Date.now = () => departureExpiresAt + 2 * 86400000;
    Object.assign(config, { publishedAt: "2027-01-02T00:00:00+08:00" });
    assert.equal(getStatus(), "draft", "Late publication must never become public archived content");
    Object.assign(config, { publishedAt: "2026-12-12T12:00:00+08:00" });
    Object.assign(config, { officialTermsApproved: false }); assert.equal(getStatus(), "draft");
  } finally { Object.assign(config, savedConfig); Date.now = originalNow; }
  for (const status of ["draft", "active", "archived"] as const) {
    const fixture = { ...event, status };
    const entries = eventRegistrations.map(entry => entry.event.slug === event.slug ? { ...entry, event: fixture } : entry);
    for (const production of [true, false]) for (const includeDrafts of [true, false]) {
      const registry = createEventRegistry(entries, { production, includeDrafts });
      const visible = status !== "draft" || (!production && includeDrafts);
      assert.equal(Boolean(registry.resolve(event.slug)), visible);
      assert.equal(registry.slugs().includes(event.slug), visible);
      assert(!registry.indexable().includes(fixture));
      assert.equal(registry.list("active").includes(fixture), status === "active");
      assert.equal(registry.list("archived").includes(fixture), status === "archived");
    }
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
  assert.deepEqual(metadata.robots, { index: false, follow: event.status !== "draft" });
  try {
    for (const now of [departureExpiresAt - 1, departureExpiresAt]) {
      Date.now = () => now;
      for (const prefix of ["/", "/events/"]) for (const suffix of ["", "/", "?preview=true", "/?p=1", "/?utm_source=fixture&other=1"]) {
        const path = `${prefix}${event.slug}${suffix}`;
        assert.equal(productionRouteOwner(path), "platform");
        assert(isStandaloneFrontendPath(new URL(path, "https://lilaiireland.com").pathname));
        for (const status of [200, 404]) {
          let originCalled = false, platformCalled = false;
          const result = await routeProductionRequest(new Request(`https://lilaiireland.com${path}`), {
            platform: { fetch: async () => { platformCalled = true; return new Response(null, { status }); } },
            originFetch: async () => { originCalled = true; return new Response("WordPress"); },
          });
          assert.equal(result.status, now < departureExpiresAt ? status : 302);
          assert.equal(result.headers.get("cache-control"), "no-store");
          if (now >= departureExpiresAt) assert.equal(result.headers.get("location"), "https://lilaiireland.com/");
          assert.equal(platformCalled, now < departureExpiresAt);
          assert(!originCalled, "Campaign must never fall back to WordPress");
        }
      }
    }
  } finally { Date.now = originalNow; }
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
  assert.equal((html.match(/>Instagram 粉絲專頁<\/a>/g) || []).length, 10);
  assert.equal((html.match(/抽獎日期待公布/g) || []).length, 6);
  assert(html.includes("PLAN 與 GO 統一抽獎，日期待公布"));
  for (const link of html.match(/<a\b[^>]*>Instagram 粉絲專頁<\/a>/g) || []) {
    assert(link.includes('href="https://www.instagram.com/lilaiireland/"'));
    assert(link.includes('target="_blank"') && link.includes('rel="noopener noreferrer"'));
    assert(!link.includes("data-track"), "No new Instagram tracking event");
  }
  for (const copy of ["總獎額 NT$3,000", "共抽 3 位", "每位全家 NT$1,000", "完成訂金支付", "繳交學校報名所需資料", "經哩來核對", "備取得獎者同樣須於通知發出後 7 日內回覆", "依實際發送之電子禮券所載資訊"]) assert(html.includes(copy), copy);
  for (const status of ["draft", "active", "archived"] as const) {
    const markup = renderToStaticMarkup(createElement(EventPage, { registration: { ...registration, event: { ...event, status } } }));
    assert.deepEqual(buildEventMetadata({ ...event, status }, { production: true, includeDrafts: false }).robots, { index: false, follow: status !== "draft" });
    assert.equal(markup.includes("DRAFT"), status === "draft");
    assert(!/NEEDS_CONFIRMATION|待補|內部審閱版/.test(status === "draft" ? markup.replace(/<div[^>]*data-ldc-draft-only[\s\S]*?<\/div>/, "") : markup));
    for (const anchor of markup.match(/<a\b[^>]*data-track="[^"]+"[^>]*>/g) ?? []) {
      assert.equal(/\s+href="[^"]*"/.test(anchor), status !== "archived");
      assert.equal(anchor.includes('aria-disabled="true"'), status === "archived");
    }
  }
  for (const url of [config.planUrl, config.goUrl, config.officialLineUrl]) assert(html.includes(`href="${url}"`));
  for (const image of html.match(/<img\b[^>]*>/g) || []) {
    assert(/width="\d+" height="\d+"/.test(image));
    assert(existsSync(`public${image.match(/src="([^"]+)"/)![1]}`));
    assert(image.includes('loading="lazy"') || image.includes('fetchPriority="high"'));
  }
  const client = readFileSync("src/components/events/december-departure/DecemberDepartureInteractions.tsx", "utf8");
  assert(!/dataLayer|gtag|dispatchEvent|fetch\(/.test(client), "No parallel Google sender or transport");
  assert.match(client, /if \(event.status === "active" && anchor/);
  assert.equal((client.match(/sendGoogleEvent\("analytics", name,/g) ?? []).length, 1);
  assert(!client.includes('"conversion"'), "CTA interactions must not be Ads conversions");
  if (process.argv[2]) {
    const source = process.argv[2];
    const original = readFileSync(join(source, "campaign-config.js"), "utf8");
    const originalConfig = JSON.parse(original.match(/\/\* LDC26:CONFIG-START \*\/([\s\S]*?)\/\* LDC26:CONFIG-END \*\//)![1]);
    Object.assign(originalConfig, { campaignStatus: "active", publishedAt: config.publishedAt, officialTermsApproved: true,
      launchGate: Object.fromEntries(Object.keys(originalConfig.launchGate).map(key => [key, true])) });
    assert.deepEqual(config, originalConfig);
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
      assert.equal(response.status, event.status === "draft" ? 404 : 200);
      assert.equal((await response.text()).includes("data-ldc-root"), event.status !== "draft");
    }
    for (const path of ["/events", "/sitemap.xml", "/events-sitemap.xml"]) {
      const response = await fetch(new URL(path, origin));
      assert.equal(response.status, 200);
      assert.equal((await response.text()).includes(event.slug), path === "/events" && event.status !== "draft");
    }
    console.log("PASS local production lifecycle visibility, canonical routes and sitemap exclusions");
  }
  console.log("PASS December native content/assets/FAQ, source prizes/config/gates, draft/active/archived registry, canonical/noindex, both route owners and no WordPress fallback");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
