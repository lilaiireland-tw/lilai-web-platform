import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as consent from "../../src/lib/analytics/consent";
import * as googleConsent from "../../src/lib/analytics/google-consent";
import * as schema from "../../src/lib/analytics/attribution-schema";
import * as ack from "../../src/lib/consult/ack";
import * as metaPageViewPath from "../../src/lib/analytics/meta-pageview-path";
import * as publicPagePath from "../../src/lib/analytics/public-page-path";

const origin = "https://lilaiireland.com";
const taggedArticle = origin + "/wordpress-article/?utm_source=facebook&utm_medium=paid_social&utm_campaign=123&utm_content=456&utm_term=789&gclid=synthetic";
const metaAdArticle = origin + "/wordpress-article/?utm_source=ig&utm_medium=paid_social&utm_campaign=120210123456789&utm_content=120230987654321&utm_term=120220123456789&fbclid=synthetic_fbclid";
function sharedBrowser(bits = "", metaRelease = "disabled") {
  const cookies = new Map<string, string>(bits ? [["lilai_consent_v1", "v2." + bits], ["lilai_google_consent", "v3." + bits], ["_ga", "GA1.1.synthetic.123"], ["_gcl_aw", "synthetic"]] : []);
  const storage = new Map<string, string>();
  const writes: string[] = [];
  let time = Date.parse("2026-12-13T10:00:00.000Z");
  function page(href: string, native = false, referrer = "", commerce = false, externalSender = false) {
    let url = new URL(href);
    const elements: any[] = [];
    const listeners = new Map<string, Array<(event?: any) => void>>();
    const timers: Array<() => void> = [];
    const on = (name: string, listener: (event?: any) => void) => listeners.set(name, [...(listeners.get(name) ?? []), listener]);
    const document = {
      get cookie() { return [...cookies].map(([key, value]) => key + "=" + value).join("; "); },
      set cookie(value: string) {
        writes.push(value);
        const [key, content] = value.split(";")[0].split("=");
        if (value.includes("Max-Age=0;")) cookies.delete(key); else cookies.set(key, content);
      },
      referrer, title: "Synthetic public article", body: { classList: { contains: () => commerce } },
      getElementById: (id: string) => id === (native ? "lilai-google-consent-default" : "lilai-shared-consent") ? {} : elements.find(element => element.id === id) ?? null,
      querySelector: () => externalSender ? {} : null,
      createElement: (tag: string) => ({ tag, dataset: {} }),
      head: { append: (element: any) => elements.push(element) }, addEventListener: on,
    };
    const window: any = { document,
      location: { get href() { return url.href; }, get origin() { return url.origin; }, get hostname() { return url.hostname; }, get pathname() { return url.pathname; }, get search() { return url.search; } },
      localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value), removeItem: (key: string) => storage.delete(key) },
      history: { state: null as object | null, replaceState(state: object, _title: string, next?: string) { this.state = state; if (next) url = new URL(next, url); } },
      dataLayer: [{ event: "woocommerce_fixture", ecommerce: { preserved: true } }],
      addEventListener: on, removeEventListener() {}, setInterval: (sync: () => void) => timers.push(sync),
    };
    const compile = (path: string) => ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    const meta = {} as typeof import("../../src/lib/analytics/meta-assessment");
    const metaPageView = {} as typeof import("../../src/lib/analytics/meta-pageview");
    const identifiers = {} as typeof import("../../src/lib/analytics/meta-identifiers");
    const attribution = {} as typeof import("../../src/lib/analytics/attribution");
    const measurement = {} as typeof import("../../src/lib/analytics/google-measurement");
    const owner = {} as typeof import("../../src/components/analytics/CookieConsent");
    const effects: Array<() => void> = [];
    const metaPageViewRequests: Array<{ url: string; init: any }> = [];
    const mockFetch = async (input: string, init: any) => {
      metaPageViewRequests.push({ url: input, init });
      return { ok: true, status: 202 };
    };
    const context = { document, window, URL, crypto, console, fetch: mockFetch, Date: class extends Date { static now() { return time; } },
      process: { env: { NEXT_PUBLIC_GA4_MEASUREMENT_ID: "G-06M3GS0WS0", NEXT_PUBLIC_META_ASSESSMENT_RELEASE: metaRelease } },
      require(name: string) {
        if (name === "react") return {
          useState: (initial: unknown) => [initial, () => {}],
          useRef: (initial: unknown) => ({ current: initial }),
          useEffect: (effect: () => void) => effects.push(effect),
        };
        if (name === "react/jsx-runtime" || name === "./cookie-consent.module.css") return {};
        name = name.replace("@/lib/analytics/", "./");
        if (name === "./consent") return consent;
        if (name === "./google-consent") return { ...googleConsent, GOOGLE_CONSENT_RELEASE_ENABLED: true };
        if (name === "./attribution-schema") return { ...schema, APPROVED_ATTRIBUTION_POLICY: { ...schema.APPROVED_ATTRIBUTION_POLICY, enabled: true } };
        if (name === "./attribution-history") return schema;
        if (name === "./attribution") return attribution;
        if (name === "./google-measurement") return measurement;
        if (name === "./meta-assessment") return meta;
        if (name === "./meta-pageview") return metaPageView;
        if (name === "./meta-pageview-path") return metaPageViewPath;
        if (name === "./public-page-path") return publicPagePath;
        if (name === "./meta-identifiers") return identifiers;
        if (name === "../consult/ack") return ack;
        if (name === "../deployment") return { PUBLIC_SITE_URL: origin };
        throw new Error("unexpected dependency " + name);
      } };
    runInNewContext(compile("src/lib/analytics/meta-identifiers.ts"), { ...context, exports: identifiers });
    runInNewContext(compile("src/lib/analytics/meta-assessment.ts"), { ...context, exports: meta });
    runInNewContext(compile("src/lib/analytics/attribution.ts"), { ...context, exports: attribution });
    runInNewContext(compile("src/lib/analytics/google-measurement.ts"), { ...context, exports: measurement });
    runInNewContext(compile("src/lib/analytics/meta-pageview.ts"), { ...context, exports: metaPageView });
    runInNewContext(compile("src/components/analytics/CookieConsent.tsx"), { ...context, exports: owner });
    attribution.startAttributionCapture();
    owner.CookieConsent({ productionDeployment: true });
    for (const effect of effects) effect();
    const dispatch = (name: string, event?: any) => listeners.get(name)?.forEach(listener => listener(event));
    const sync = () => dispatch(consent.CONSENT_CHANGE_EVENT);
    const commands = (): unknown[][] => window.dataLayer.filter((item: any) => typeof item[0] === "string").map((item: IArguments) => Array.from(item));
    return { document, window, elements, sync, dispatch, commands, attribution, meta, metaPageView,
      poll: () => timers.forEach(tick => tick()),
      navigate(nextHref: string) {
        url = new URL(nextHref);
        window.history.state = null;
        dispatch(measurement.GOOGLE_CONTEXT_CHANGE_EVENT);
      },
      restore(href: string, state: unknown) {
        url = new URL(href);
        window.history.state = state;
        dispatch("popstate", { type: "popstate", state });
      },
      pageViews: () => commands().filter((command: any[]) => command[0] === "event" && command[1] === "page_view"),
      metaPageViews: () => JSON.parse(JSON.stringify(metaPageViewRequests.map(req => ({
        url: req.url,
        method: req.init.method,
        credentials: req.init.credentials,
        headers: req.init.headers,
        body: JSON.parse(req.init.body),
      })))),
      tags: () => elements.filter(element => element.id === "lilai-google-gtag"),
      metaTags: () => elements.filter(element => element.id === "lilai-meta-pixel" || String(element.src ?? "").includes("connect.facebook.net")),
      grant(bits: string, withMetaNotice = false) {
        const prefs = consent.parseConsent("v2." + bits)!;
        googleConsent.saveGoogleConsentCookie(document, prefs);
        if (withMetaNotice && prefs.advertising) meta.saveMetaAssessmentConsent(document, prefs);
        else if (!prefs.advertising) meta.invalidateMetaAssessmentNotice(document);
        sync();
      },
    };
  }
  return { page, cookies, storage, writes, advance: (ms: number) => { time += ms; } };
}

test("WordPress tagged entry → native consult → Signup keeps consent, Google ID and original history without repeated touches/pages/tags", () => {
  const shared = sharedBrowser();
  const wp = shared.page(taggedArticle);
  assert.equal(wp.tags().length, 0); assert.equal(wp.pageViews().length, 0);
  assert.equal(shared.storage.size, 0);
  wp.grant("110");
  assert.equal(wp.tags().length, 1); assert.equal(wp.pageViews().length, 1);
  const view = wp.pageViews()[0][2] as Record<string, string>;
  assert.equal(view.page_location, taggedArticle); assert.equal(view.page_referrer, "");
  const original = shared.storage.get("lilai_attribution_v1")!;
  const touch = JSON.parse(original).touches[0];
  for (const [key, value] of Object.entries({ utm_source: "facebook", utm_medium: "paid_social", utm_campaign: "123", utm_content: "456", utm_term: "789", gclid: "synthetic" })) assert.equal(touch[key], value);
  wp.sync(); wp.sync();
  assert.equal(wp.tags().length, 1); assert.equal(wp.pageViews().length, 1);
  shared.cookies.set("_ga", "GA1.1.synthetic.123"); shared.cookies.set("_gcl_aw", "synthetic");
  const before = [...shared.cookies];
  const writes = shared.writes.length;
  let referrer = taggedArticle;
  for (const path of ["/consult", "/language-school-signup/?intent=consultation", "/language-school-signup/?intent=direct_application"]) {
    shared.advance(86400000);
    const page = shared.page(origin + path, true, referrer);
    page.sync(); page.sync();
    assert.equal(page.tags().length, 1); assert.equal(page.pageViews().length, 1);
    assert.equal(shared.storage.get("lilai_attribution_v1"), original);
    assert.deepEqual([...shared.cookies], before); assert.equal(shared.writes.length, writes);
    referrer = origin + path;
  }
  shared.advance(90 * 86400000);
  const expiredClick = shared.page(origin + "/wordpress-article/");
  const history = expiredClick.attribution.getAttributionTracker().sync();
  assert.equal(history.touches[0].touch_id, touch.touch_id);
  assert.equal(history.touches[0].source_captured_at, touch.source_captured_at);
  assert.equal(history.touches[0].gclid, null);
  shared.advance(90 * 86400000);
  shared.page(origin + "/consult", true);
  assert.equal(shared.storage.has("lilai_attribution_v1"), false);
});

test("existing effective users and separated purposes reuse the same Google runtime; rejection/withdrawal stop without deleting Woo Data Layer", () => {
  for (const bits of ["000", "100", "010", "110", "111"]) {
    const shared = sharedBrowser(bits);
    const wp = shared.page(origin + "/wordpress-article/?utm_source=google&utm_medium=cpc");
    const allowed = bits !== "000";
    assert.equal(wp.tags().length, allowed ? 1 : 0);
    assert.equal(wp.pageViews().length, bits[0] === "1" ? 1 : 0);
    assert(shared.writes.every(value => !value.startsWith("lilai_")), "No consent reset/renewal on mount");
    const configs = wp.commands().filter(command => command[0] === "config").map(command => command[1]);
    assert.equal(configs.includes("G-06M3GS0WS0"), bits[0] === "1");
    assert.equal(configs.includes("AW-17610996814"), bits[1] === "1");
    wp.sync(); assert.equal(wp.tags().length, allowed ? 1 : 0);
    if (allowed) wp.tags()[0].onerror();
    assert.deepEqual(wp.window.dataLayer.find((item: any) => item.event === "woocommerce_fixture"), { event: "woocommerce_fixture", ecommerce: { preserved: true } });
    wp.grant("000");
    assert.equal(shared.cookies.has("_ga"), false); assert.equal(shared.cookies.has("_gcl_aw"), false);
    assert.equal(shared.storage.size, 0);
    const next = shared.page(origin + "/consult", true);
    assert.equal(next.tags().length, 0); assert.equal(shared.storage.size, 0);
    assert.equal(shared.cookies.has("lilai_meta_assessment"), false);
  }
});

test("WordPress functional URLs/commerce/sensitive pages remain intact and unmeasured without deleting valid Google cookies", () => {
  for (const path of ["/?s=ireland&paged=2", "/article/?page=2#part", "/product/course/?attribute_pa_duration=25&variation_id=123", "/?add-to-cart=123", "/checkout/?key=private", "/wp-admin/", "/wp-login.php", "/my-account/", "/article/?email=private%40example.test", "/article/#unknown-anchor"]) {
    const shared = sharedBrowser("111");
    const before = [...shared.cookies];
    const wp = shared.page(origin + path);
    assert.equal(wp.window.location.href, origin + path);
    assert.equal(wp.tags().length, 0); assert.equal(wp.pageViews().length, 0);
    assert.deepEqual([...shared.cookies], before); assert.equal(shared.writes.length, 0);
  }
  for (const commerce of [true, false]) {
    const shared = sharedBrowser("111");
    const wp = shared.page(origin + "/product/course/", false, "", commerce, !commerce);
    assert.equal(wp.tags().length, 0); assert.equal(shared.writes.length, 0);
    assert.equal(wp.window.dataLayer[0].event, "woocommerce_fixture");
  }
  const shared = sharedBrowser("111");
  const page = shared.page(origin + "/article/", false, "https://outside.example/?email=private@example.test");
  assert.equal(page.tags().length, 0); assert.equal(shared.writes.length, 0);
});

test("Meta long-ID UTM with fbclid measures safely and continues through native consult/signup", () => {
  for (const bits of ["100", "110"]) {
    const shared = sharedBrowser();
    const wp = shared.page(bits === "110" ? metaAdArticle + "&gclid=synthetic_gclid" : metaAdArticle);
    wp.grant(bits);
    assert.equal(wp.pageViews().length, 1);
    assert.equal(wp.tags().length, 1);
    const touch = JSON.parse(shared.storage.get("lilai_attribution_v1")!).touches[0];
    for (const [key, value] of Object.entries({ utm_source: "ig", utm_medium: "paid_social", utm_campaign: "120210123456789", utm_content: "120230987654321", utm_term: "120220123456789" })) assert.equal(touch[key], value);
    assert(!JSON.stringify(touch).includes("fbclid"));
    const config = wp.commands().find(command => command[0] === "config" && command[1] === "G-06M3GS0WS0")!;
    const configParams = config[2] as Record<string, string>;
    assert.equal(configParams.campaign_name, "120210123456789");
    assert.equal(configParams.campaign_source, "ig");
    assert.equal(configParams.campaign_medium, "paid_social");
    assert.equal(configParams.campaign_content, "120230987654321");
    assert.equal(configParams.campaign_term, "120220123456789");
    assert(!wp.window.location.href.includes("fbclid"));
    const google = wp.commands().filter(command => command[0] === "set" || command[0] === "config" || command[0] === "event");
    assert(!JSON.stringify(google).includes("fbclid"));
    assert.equal(JSON.stringify(google).includes("synthetic_gclid"), bits[1] === "1");
    const campaign = JSON.stringify(google);
    for (const value of ["120210123456789", "120230987654321", "120220123456789"]) assert(campaign.includes(value));
    if (bits === "100") assert(!campaign.includes("synthetic_gclid"), "Analytics only must not expose Google Ads click IDs");
    shared.cookies.set("_ga", "GA1.1.existing.123");
    if (bits === "110") shared.cookies.set("_gcl_aw", "existing_ad_cookie");
    const original = shared.storage.get("lilai_attribution_v1");
    const validCookies = [...shared.cookies].filter(([key]) => key.startsWith("_ga") || key.startsWith("_gcl_"));
    wp.sync(); wp.sync();
    assert.equal(wp.pageViews().length, 1);
    assert.equal(JSON.parse(shared.storage.get("lilai_attribution_v1")!).touches.length, 1);
    const consult = shared.page(origin + "/consult", true, wp.window.location.href);
    assert.equal(consult.pageViews().length, 1);
    const signup = shared.page(origin + "/language-school-signup/?intent=consultation", true, origin + "/consult");
    assert.equal(signup.pageViews().length, 1);
    assert.equal(shared.storage.get("lilai_attribution_v1"), original);
    assert.equal(JSON.parse(original!).touches.length, 1);
    assert.deepEqual([...shared.cookies].filter(([key]) => key.startsWith("_ga") || key.startsWith("_gcl_")), validCookies);
    assert(!JSON.stringify([...shared.storage]).includes("fbclid"));
  }
  const denied = sharedBrowser();
  const wp = denied.page(metaAdArticle);
  assert.equal(wp.pageViews().length, 0);
  assert.equal(wp.tags().length, 0);
  wp.grant("000");
  assert.equal(wp.pageViews().length, 0);
  assert.equal(wp.tags().length, 0);
  assert.equal(denied.storage.size, 0);
  const analyticsOnly = sharedBrowser();
  const clickIdPage = analyticsOnly.page(metaAdArticle + "&gclid=synthetic_gclid");
  clickIdPage.grant("100");
  assert.equal(clickIdPage.pageViews().length, 0, "An unapproved Google click ID keeps the WordPress page unmeasured");
  assert.equal(clickIdPage.tags().length, 0);
  assert(!JSON.stringify(clickIdPage.commands()).includes("synthetic_gclid"));
  for (const path of ["/consult", "/language-school-signup/?intent=consultation"]) {
    const native = sharedBrowser("110").page(origin + path + (path.includes("?") ? "&" : "?") + "utm_source=ig&utm_medium=paid_social&utm_campaign=120210123456789&utm_content=120230987654321&utm_term=120220123456789&fbclid=synthetic_fbclid");
    assert.equal(native.pageViews().length, 1);
    const config = native.commands().find(command => command[0] === "config" && command[1] === "G-06M3GS0WS0")![2] as Record<string, string>;
    assert.equal(config.campaign_name, "120210123456789");
    assert.equal(config.campaign_source, "ig");
    assert.equal(config.campaign_medium, "paid_social");
    assert.equal(config.campaign_content, "120230987654321");
    assert.equal(config.campaign_term, "120220123456789");
    assert(!JSON.stringify(native.commands()).includes("fbclid"));
  }
  for (const source of ["msg", "an"]) {
    const placement = sharedBrowser().page(metaAdArticle.replace("utm_source=ig", "utm_source=" + source));
    placement.grant("100");
    assert.equal(placement.pageViews().length, 1, source);
    const config = placement.commands().find(command => command[0] === "config" && command[1] === "G-06M3GS0WS0")![2] as Record<string, string>;
    assert.equal(config.campaign_source, source);
    assert.equal(config.campaign_name, "120210123456789");
  }
});

test("unsafe raw referrers fail closed before Google can inspect document.referrer", () => {
  const first = sharedBrowser();
  const wp = first.page(metaAdArticle);
  assert.equal(wp.tags().length, 0);
  const consultAfterFbclid = first.page(origin + "/consult", true, wp.window.location.href);
  consultAfterFbclid.grant("100");
  assert.equal(consultAfterFbclid.tags().length, 0);
  assert.equal(consultAfterFbclid.pageViews().length, 0);
  assert.equal(first.storage.size, 0);

  const analyticsOnly = sharedBrowser();
  const source = analyticsOnly.page(origin + "/wordpress-article/?utm_source=ig&utm_medium=paid_social&utm_campaign=source_a");
  source.grant("100");
  const history = analyticsOnly.storage.get("lilai_attribution_v1");
  analyticsOnly.cookies.set("_ga", "GA1.1.existing.123");
  const googleConsent = analyticsOnly.cookies.get("lilai_google_consent");
  const googleClickReferrer = analyticsOnly.page(origin + "/consult", true, "https://google.example/search?utm_source=google&gclid=synthetic_gclid");
  assert.equal(googleClickReferrer.tags().length, 0);
  assert.equal(googleClickReferrer.pageViews().length, 0);
  assert(analyticsOnly.cookies.has("_ga"), "The existing authorized analytics cookie remains");
  assert.equal(analyticsOnly.cookies.get("lilai_google_consent"), googleConsent);
  assert.equal(analyticsOnly.storage.get("lilai_attribution_v1"), history);
  assert.equal(JSON.stringify(googleClickReferrer.commands()).includes("synthetic_gclid"), false);

  const safeMetaReferrer = "https://lilaiireland.com/wordpress-article/?utm_source=ig&utm_medium=paid_social&utm_campaign=120210123456789&utm_content=120230987654321&utm_term=120220123456789";
  const cleanNavigation = sharedBrowser("100").page(origin + "/consult", true, safeMetaReferrer);
  assert.equal(cleanNavigation.pageViews().length, 1);
  assert.equal((cleanNavigation.pageViews()[0][2] as Record<string, string>).page_referrer, safeMetaReferrer);
  const naturalSearch = sharedBrowser("100").page(origin + "/consult", true, "https://www.google.com/search?q=ireland");
  assert.equal(naturalSearch.pageViews().length, 1);
  assert.equal((naturalSearch.pageViews()[0][2] as Record<string, string>).page_referrer, "https://www.google.com/search?q=ireland");

  const advertising = sharedBrowser("110").page(origin + "/consult", true, "https://google.example/search?utm_source=google&gclid=synthetic_gclid");
  assert.equal(advertising.pageViews().length, 1);
  assert.equal((advertising.pageViews()[0][2] as Record<string, string>).page_referrer, "https://google.example/search?utm_source=google&gclid=synthetic_gclid");
});

test("standalone entry mounts once after body and never on native Next/Signup", () => {
  const code = ts.transpileModule(readFileSync("src/integrations/attribution-entry.tsx", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const mountEntry = runInNewContext(`(function(exports, module, require, document, window) { ${code}\n })`, {} ) as Function;
  for (const native of [false, true]) {
    let roots = 0, captures = 0, ctaTracks = 0;
    const ids = new Set(native ? ["lilai-google-consent-default"] : []);
    const document = { body: { append: (node: { id: string }) => ids.add(node.id) }, getElementById: (id: string) => ids.has(id), createElement: () => ({ id: "" }) };
    const context = { exports: {}, document, window: { location: { origin } }, require(name: string) {
      if (name === "react-dom/client") return { createRoot: () => { roots++; return { render() {} }; } };
      if (name === "react/jsx-runtime") return { jsx() {} };
      if (name.endsWith("CookieConsent")) return { CookieConsent() {} };
      if (name.endsWith("/attribution")) return { startAttributionCapture: () => captures++ };
      if (name.endsWith("/blog-assessment-cta")) return { startBlogAssessmentCtaTracking: () => ctaTracks++ };
      if (name.endsWith("attribution-schema")) return { APPROVED_ATTRIBUTION_POLICY: { enabled: true } };
      if (name.endsWith("tokens.css") || name.endsWith("fonts.css")) return {};
      throw new Error("unexpected dependency " + name);
    } };
    mountEntry({}, { exports: {} }, context.require, document, context.window);
    mountEntry({}, { exports: {} }, context.require, document, context.window);
    assert.equal(roots, native ? 0 : 1); assert.equal(captures, native ? 0 : 1); assert.equal(ctaTracks, native ? 0 : 1);
  }
});

test("shared Meta CAPI PageView client honors v3 consent, single-owner SPA dedup, minimal same-origin POST without main-document SDK/CSP, and fail-closed errors", () => {
  // Disabled and assessment.v1 never dispatch Meta PageView or load main-document SDK.
  for (const release of ["disabled", "assessment.v1"]) {
    const shared = sharedBrowser("111", release);
    shared.cookies.set("lilai_meta_assessment", "meta-assessment.notice.v2.v2.111");
    const page = shared.page(origin + "/ireland-25-plus-8", true);
    assert.equal(page.metaTags().length, 0);
    assert.equal(page.metaPageViews().length, 0);
  }

  // Unconsented, analytics-only, and stale v2 browsing never dispatch Meta PageView.
  const denied = sharedBrowser("", "pageview.v1");
  const deniedWp = denied.page(metaAdArticle);
  assert.equal(deniedWp.metaTags().length, 0);
  assert.equal(deniedWp.metaPageViews().length, 0);
  deniedWp.grant("100");
  assert.equal(deniedWp.metaPageViews().length, 0);
  denied.cookies.set("lilai_meta_assessment", "meta-assessment.notice.v2.v2.110");
  deniedWp.grant("110", false);
  assert.equal(deniedWp.metaPageViews().length, 0);

  // v2 still authorizes assessment identifiers on a new Meta click under pageview.v1.
  const legacy = sharedBrowser("110", "pageview.v1");
  legacy.cookies.set("lilai_meta_assessment", "meta-assessment.notice.v2.v2.110");
  const clickedAt = Date.parse("2026-12-13T10:00:00.000Z");
  legacy.cookies.set("_fbc", "fb.1." + (clickedAt - 1000) + ".older_click");
  const legacyPage = legacy.page(origin + "/consult?fbclid=new_click", true);
  assert.equal(legacyPage.meta.metaAssessmentRequestAllowed(), true);
  assert.equal(legacyPage.metaPageViews().length, 0);
  assert.equal(legacy.cookies.get("_fbc"), "fb.1." + clickedAt + ".new_click");
  const clickExpiry = new Date(clickedAt + 90 * 24 * 60 * 60 * 1000).toUTCString();
  assert.ok(legacy.writes.some(write => write.startsWith("_fbc=fb.1." + clickedAt + ".new_click;") && write.includes("Expires=" + clickExpiry)));

  // First v3 consent on a tagged WordPress arrival dispatches one same-origin POST (no backfill),
  // strips fbclid, sets _fbp/_fbc, keeps main-document SDK & global Meta CSP uninjected, and deduplicates same-page syncs.
  const shared = sharedBrowser("", "pageview.v1");
  const priorUnconsented = shared.page(origin + "/ireland-25-plus-8", true);
  assert.equal(priorUnconsented.metaPageViews().length, 0);
  const wp = shared.page(metaAdArticle);
  assert.equal(wp.metaPageViews().length, 0);
  wp.grant("110", true);
  assert.equal(wp.metaTags().length, 0, "Site-wide fbevents.js must never be loaded under Option C");
  assert(!wp.elements.some(element => element.id === "lilai-meta-withdrawal-csp"));
  const wpDispatches = wp.metaPageViews();
  assert.equal(wpDispatches.length, 1);
  assert.equal(wpDispatches[0].url, "/api/meta/pageview");
  assert.equal(wpDispatches[0].method, "POST");
  assert.equal(wpDispatches[0].credentials, "same-origin");
  assert.deepEqual(wpDispatches[0].headers, {
    "Content-Type": "application/json",
    "X-Meta-PageView-Request": "1",
    "X-Meta-Assessment-Notice": "meta-assessment.notice.v3",
  });
  assert.equal(ack.isSubmissionId(wpDispatches[0].body.eventId), true);
  assert.deepEqual(Object.keys(wpDispatches[0].body).sort(), ["eventId", "pageLocation"]);
  assert.equal(
    wpDispatches[0].body.pageLocation,
    origin + "/wordpress-article/?utm_source=ig&utm_medium=paid_social&utm_campaign=120210123456789&utm_content=120230987654321&utm_term=120220123456789",
  );
  assert(!wp.window.location.href.includes("fbclid"));
  assert(shared.cookies.has("_fbp"));
  assert(shared.cookies.has("_fbc"));
  wp.sync(); wp.sync();
  wp.metaPageView.startMetaPageViewMeasurement(true); // Duplicate mount guard.
  assert.equal(wp.metaPageViews().length, 1);

  // Native Next.js SPA navigation across public routes dispatches a fresh UUID per route and deduplicates #hash.
  const next = shared.page(origin + "/consult?utm_source=ig&unknown=1#secret", true, wp.window.location.href);
  next.navigate(origin + "/ireland-25-plus-8");
  next.navigate(origin + "/ireland-25-plus-8#budget"); // Same canonical page -> no duplicate.
  next.navigate(origin + "/language-school-signup/?intent=consultation");
  next.navigate(origin + "/language-school-signup/?intent=direct_application");
  const nextDispatches = next.metaPageViews();
  assert.deepEqual(nextDispatches.map((item: { body: { pageLocation: string } }) => item.body.pageLocation), [
    origin + "/consult",
    origin + "/ireland-25-plus-8",
    origin + "/language-school-signup/?intent=consultation",
    origin + "/language-school-signup/?intent=direct_application",
  ]);
  assert.equal(new Set(nextDispatches.map((item: { body: { eventId: string } }) => item.body.eventId)).size, 4);

  // Run the real shared owner with GA enabled. Google still cleans Next URLs,
  // while Meta retains the original exclusion through subsequent owner syncs.
  const tokenNext = shared.page(origin + "/consult?token=secret", true);
  assert.equal(tokenNext.window.location.href, origin + "/consult");
  assert.equal(tokenNext.pageViews().length, 1);
  tokenNext.sync();
  tokenNext.poll();
  assert.equal(tokenNext.metaPageViews().length, 0);
  tokenNext.navigate(origin + "/events");
  tokenNext.navigate(origin + "/consult?accessToken=secret");
  assert.equal(tokenNext.window.location.href, origin + "/consult");
  const excludedEntry = tokenNext.window.history.state;
  tokenNext.navigate(origin + "/consult#details");
  tokenNext.sync();
  tokenNext.poll();
  assert.deepEqual(tokenNext.metaPageViews().map((item: { body: { pageLocation: string } }) => item.body.pageLocation), [origin + "/events"]);
  tokenNext.navigate(origin + "/ireland-25-plus-8");
  tokenNext.navigate(origin + "/consult");
  const publicEntry = tokenNext.window.history.state;
  assert.equal(tokenNext.metaPageViews().length, 3);
  tokenNext.restore(origin + "/consult", excludedEntry);
  assert.equal(tokenNext.metaPageViews().length, 3);
  tokenNext.restore(origin + "/consult", publicEntry);
  assert.deepEqual(tokenNext.metaPageViews().map((item: { body: { pageLocation: string } }) => item.body.pageLocation), [
    origin + "/events", origin + "/ireland-25-plus-8", origin + "/consult", origin + "/consult",
  ]);

  const tokenWp = shared.page(origin + "/wordpress-article/?token=secret");
  assert.equal(tokenWp.window.location.href, origin + "/wordpress-article/?token=secret");
  assert.equal(tokenWp.metaPageViews().length, 0);

  // Unknown and non-Meta query values are stripped from the payload alone.
  const unknownWpHref = metaAdArticle.replace("&fbclid=synthetic_fbclid",
    "&unknown=1&s=Private+Search&utm_id=Unapproved&gclid=synthetic&gbraid=synthetic&wbraid=synthetic&_gl=1*abc&gtm_debug=x");
  const unknownWp = shared.page(unknownWpHref, false, "https://outside.example/?token=secret");
  assert.equal(unknownWp.window.location.href, new URL(unknownWpHref).href);
  assert.equal(unknownWp.metaPageViews().length, 1);
  assert.equal(unknownWp.metaPageViews()[0].body.pageLocation, wpDispatches[0].body.pageLocation);
  assert.deepEqual(Object.keys(unknownWp.metaPageViews()[0].body).sort(), ["eventId", "pageLocation"]);

  // WordPress commerce, sensitive URLs, and external Pixel conflicts remain unmeasured.
  for (const path of ["/wp-admin/", "/checkout/?key=private", "/my-account/", "/article/?email=private%40example.test", "/?preview=true", "/?add-to-cart=123"]) {
    const blocked = shared.page(origin + path);
    assert.equal(blocked.window.location.href, origin + path);
    assert.equal(blocked.metaPageViews().length, 0);
  }
  assert.equal(shared.page(origin + "/product/course/", false, "", true, false).metaPageViews().length, 0);
  assert.equal(shared.page(origin + "/wordpress-article/", false, "", false, true).metaPageViews().length, 0);

  // Withdrawal clears Meta cookies without stacking a global Meta CSP, and stops subsequent SPA PageViews.
  next.grant("100");
  assert(!next.elements.some(element => element.id === "lilai-meta-withdrawal-csp"));
  assert.equal(shared.cookies.has("lilai_meta_assessment"), false);
  assert.equal(shared.cookies.has("_fbp"), false);
  assert.equal(shared.cookies.has("_fbc"), false);
  next.navigate(origin + "/events");
  assert.equal(next.metaPageViews().length, 4);

  // Identifier storage failure fails closed immediately (no PageView dispatched and Meta suspended).
  const broken = sharedBrowser("110", "pageview.v1");
  broken.cookies.set("lilai_meta_assessment", "meta-assessment.notice.v3.v2.110");
  const failingPage = broken.page(origin + "/ireland-25-plus-8", true);
  assert.equal(failingPage.metaPageViews().length, 1);
  Object.defineProperty(failingPage.document, "cookie", {
    get() { return [...broken.cookies].map(([key, value]) => key + "=" + value).join("; "); },
    set() { throw new Error("cookie_write_blocked"); },
  });
  broken.cookies.set("_fbp", "invalid-cookie-forces-cleanup");
  failingPage.navigate(origin + "/events");
  assert.equal(failingPage.metaPageViews().length, 1, "syncMetaIdentifiers throw must fail closed before dispatching PageView");
  assert.equal(failingPage.meta.metaAssessmentRequestAllowed(), false);
});
