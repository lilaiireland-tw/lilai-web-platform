import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import * as publicPagePath from "../../src/lib/analytics/public-page-path";
import { ACCEPTED_PREFERENCES, encodeConsent, parseConsent, readCurrentConsentCookie } from "../../src/lib/analytics/consent";
import { readGoogleConsentCookie, saveGoogleConsentCookie } from "../../src/lib/analytics/google-consent";
import { readMetaAssessmentConsent, readMetaAssessmentNotice, isMetaAssessmentPage } from "../../src/lib/analytics/meta-assessment";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as consentContract from "../../src/lib/analytics/consent";
import * as googleConsentContract from "../../src/lib/analytics/google-consent";
import { trackConsultationConversion } from "../../src/lib/analytics/google-ads";
import * as attributionHistory from "../../src/lib/analytics/attribution-history";
import * as ackContract from "../../src/lib/consult/ack";
import { googlePageContext, googleUserData } from "../../src/lib/analytics/google-measurement";

for (const bits of ["000", "001", "010", "011", "100", "101", "110", "111"]) test(`Google scope v3 requires explicit renewal: ${bits}`, () => {
  const preferences = parseConsent("v2." + bits)!;
  const legacy = "lilai_consent_v1=" + encodeConsent(preferences);
  assert.equal(readGoogleConsentCookie(legacy), null);
  assert.deepEqual(readGoogleConsentCookie(legacy + "; lilai_google_consent=" + encodeConsent(preferences).replace("v2.", "v3.")), preferences);
  assert.equal(readGoogleConsentCookie(legacy + "; lilai_google_consent=v2." + bits), null);
  assert.equal(readGoogleConsentCookie(legacy + "; lilai_google_consent=%ZZ"), null);
});

test("v3 stores a bounded scope receipt and keeps the unchanged v2 CRM projection", () => {
  const jar = new Map<string, string>();
  const writes: string[] = [];
  const document = { get cookie() { return [...jar].map(([key, value]) => key + "=" + value).join("; "); },
    set cookie(value: string) { writes.push(value); const pair=value.split(";")[0]; jar.set(pair.split("=")[0], pair.split("=")[1]); } };
  saveGoogleConsentCookie(document, ACCEPTED_PREFERENCES);
  assert.deepEqual(readCurrentConsentCookie(document.cookie), ACCEPTED_PREFERENCES);
  assert.deepEqual(readGoogleConsentCookie(document.cookie), ACCEPTED_PREFERENCES);
  assert.ok(writes.every(value => value.includes("Max-Age=15552000; SameSite=Lax; Secure")));
  jar.set("lilai_consent_v1", "v2.000");
  assert.equal(readGoogleConsentCookie(document.cookie), null);
  jar.delete("lilai_consent_v1");
  assert.equal(readGoogleConsentCookie(document.cookie), null);
});

test("only valid email and an explicit international phone enter official user_data", () => {
  assert.deepEqual(googleUserData({ email:"  Customer@Example.test ", phone:"+886 (912) 345-678" }), {email:"customer@example.test",phone_number:"+886912345678"});
  assert.deepEqual(googleUserData({ email:"customer@example.test",phone:"0912345678" }), {email:"customer@example.test"});
  assert.deepEqual(googleUserData({ email:"bad\nemail@example.test",phone:"+886912345678" }), {});
  assert.deepEqual(googleUserData({phone:"+886912345678"}), {});
  assert.deepEqual(googleUserData(), {});
});

test("public campaign/linker/referral and WordPress routes survive without private URL data", () => {
  const href="https://lilaiireland.com/article.html?utm_source=google&utm_campaign=Winter%3A+Sale&utm_id=launch&gclid=synthetic&dclid=other&_gl=1*abc&email=private%40example.test&token=secret&unknown=value";
  const context=googlePageContext(href,"https://referral.example.test/article.html?utm_source=social", "", true)!;
  const url=new URL(context.page_location);
  for (const key of ["utm_source","utm_campaign","utm_id","gclid","dclid","_gl"]) assert.ok(url.searchParams.has(key),key);
  for (const key of ["email","token","unknown"]) assert.ok(!url.searchParams.has(key),key);
  assert.equal(googlePageContext(href,"","Public article title")?.page_title,"Public article title");
  assert.equal(googlePageContext(href,"","private@example.test")?.page_title,"/article.html");
  assert.equal(context.page_referrer,"https://referral.example.test/article.html?utm_source=social");
  assert.equal(googlePageContext(href,"https://referral.example.test/?gad_campaignid=123456789012", "", true)?.page_referrer,"https://referral.example.test/?gad_campaignid=123456789012");
  assert.equal(googlePageContext(href,"https://referral.example.test/?gclid=synthetic")?.page_referrer,"");
  assert.equal(googlePageContext(href,"https://referral.example.test/?fbclid=synthetic")?.page_referrer,"");
  const analyticsOnly=googlePageContext(href,"https://referral.example.test/?gclid=synthetic")!;
  assert.equal(new URL(analyticsOnly.page_location).searchParams.has("gclid"),false);
  assert.ok(googlePageContext("https://lilaiireland.com/?utm_id=123456789012")?.page_location.includes("utm_id=123456789012"));
  assert.equal(googlePageContext(href,"http://192.168.1.1/")?.page_referrer,"");
  assert.ok(googlePageContext("https://lilaiireland.com/index.php?p=123"));
  assert.ok(googlePageContext("https://lilaiireland.com/?s=language+school"));
  for (const path of ["/api/consult/unsubscribe?token=secret","/private/customer-record","/my-account","/checkout/order","/wp-login.php"]) {
    assert.equal(googlePageContext("https://lilaiireland.com"+path),null,path);
  }
  assert.equal(googlePageContext("https://lilaiireland.com/consult","https://referral.example.test/?token=secret")?.page_referrer,"");
});


test("shared WP/Next three-purpose preferences require a new notice and honor withdrawal with stale Meta cookies", () => {
  const jar = new Map<string, string>();
  const document = { get cookie() { return [...jar].map(([key, value]) => key + "=" + value).join("; "); },
    set cookie(value: string) { const [key, content] = value.split(";")[0].split("="); jar.set(key, content); } };
  for (const bits of ["000", "100", "010", "011", "111"]) {
    const preferences = parseConsent("v2." + bits)!;
    jar.clear();
    saveGoogleConsentCookie(document, preferences);
    assert.equal(readMetaAssessmentConsent(document.cookie), false);
    jar.set("lilai_meta_assessment", "v1.1");
    assert.equal(readMetaAssessmentConsent(document.cookie), false);
    metaRuntime("assessment.v1").exports.saveMetaAssessmentConsent(document, preferences);
    assert.equal(readMetaAssessmentNotice(document.cookie), preferences.advertising);
    assert.equal(readMetaAssessmentConsent(document.cookie), preferences.advertising);
    // Existing WordPress withdrawal may update only the CRM projection.
    jar.set("lilai_consent_v1", "v2.000");
    assert.equal(readMetaAssessmentConsent(document.cookie), false);
    saveGoogleConsentCookie(document, { ...preferences, advertising: false, personalization: false });
    assert.equal(readMetaAssessmentConsent(document.cookie), false);
  }
  const blocked = { get cookie() { return ""; }, set cookie(_value: string) {} };
  metaRuntime("assessment.v1").exports.saveMetaAssessmentConsent(blocked, ACCEPTED_PREFERENCES);
  assert.equal(readMetaAssessmentNotice(blocked.cookie), false);
  const ui = readFileSync("src/components/analytics/CookieConsent.tsx", "utf8");
  assert.equal((ui.match(/type="checkbox"/g) ?? []).length, 3);
  assert.match(ui, /disabled=\{!preferences.advertising\}/);
  assert.match(ui, /suspendMetaAssessmentMeasurement\(\)/);
  assert.match(readFileSync("scripts/build-attribution-entry.ts", "utf8"), /JSON.stringify\(process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE/);
  for (const path of ["/consult", "/consult/"]) assert.equal(isMetaAssessmentPage("https://lilaiireland.com", path), true);
  for (const path of ["/consult/child", "/december-departure-2026/"]) assert.equal(isMetaAssessmentPage("https://lilaiireland.com", path), false);
  assert.equal(isMetaAssessmentPage("https://staging.example.test", "/consult"), false);
});


function metaRuntime(release: string, document: { cookie: string } = { cookie: "" }) {
  const listeners = new Map<string, () => void>();
  let poll = () => {};
  const window = {
    location: { origin: "https://lilaiireland.com", href: "https://lilaiireland.com/consult" },
    addEventListener(name: string, handler: () => void) { listeners.set(name, handler); },
    removeEventListener(name: string) { listeners.delete(name); },
    setInterval(handler: () => void) { poll = handler; return 1; }, clearInterval() {},
  };
  const identifiers = {} as typeof import("../../src/lib/analytics/meta-identifiers");
  runInNewContext(ts.transpileModule(readFileSync("src/lib/analytics/meta-identifiers.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, { exports: identifiers, document, window, URL, crypto });
  const exports = {} as typeof import("../../src/lib/analytics/meta-assessment");
  const js = ts.transpileModule(readFileSync("src/lib/analytics/meta-assessment.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  runInNewContext(js, { exports, document, window, process: { env: { NEXT_PUBLIC_META_ASSESSMENT_RELEASE: release } },
    require(name: string) {
      if (name === "./consent") return consentContract;
      if (name === "./google-consent") return googleConsentContract;
      if (name === "../consult/ack") return ackContract;
      if (name === "./meta-identifiers") return identifiers;
      throw new Error("unexpected dependency");
    } });
  return { exports, listeners, poll: () => poll() };
}

function cookieJar(initial = "") {
  const values = new Map(initial.split("; ").filter(Boolean).map(part => part.split("=") as [string, string]));
  const writes: string[] = [];
  let block = "";
  const document = { get cookie() { return [...values].map(([key, value]) => key + "=" + value).join("; "); },
    set cookie(value: string) {
      writes.push(value);
      if (block && value.startsWith(block)) return;
      const [key, content] = value.split(";")[0].split("=");
      if (value.includes("Max-Age=0;")) values.delete(key); else values.set(key, content);
    } };
  return { document, values, writes, block: (name: string) => { block = name; } };
}

test("Meta notice has an independent release-gated version; observed old UI withdrawal cannot revive on same-bit regrant", () => {
  const jar = cookieJar("lilai_consent_v1=v2.111; lilai_google_consent=v3.111; _ga=GA1.1.synthetic.123; _gcl_aw=synthetic");
  const disabled = metaRuntime("disabled", jar.document);
  disabled.exports.saveMetaAssessmentConsent(jar.document, ACCEPTED_PREFERENCES);
  assert.equal(jar.writes.length, 0);
  const meta = metaRuntime("assessment.v1", jar.document);
  meta.exports.saveMetaAssessmentConsent(jar.document, ACCEPTED_PREFERENCES);
  assert.equal(jar.values.get("lilai_meta_assessment"), "meta-assessment.notice.v2.v2.111");
  const stop = meta.exports.startMetaAssessmentConsent();
  for (const observe of [() => meta.listeners.get("storage")?.(), () => meta.poll(), () => meta.listeners.get("pageshow")?.()]) {
    meta.exports.saveMetaAssessmentConsent(jar.document, ACCEPTED_PREFERENCES);
    jar.values.set("lilai_consent_v1", "v2.000"); // Old WP only changes CRM.
    observe();
    assert.equal(jar.values.has("lilai_meta_assessment"), false);
    saveGoogleConsentCookie(jar.document, ACCEPTED_PREFERENCES); // Old UI regrant.
    assert.equal(meta.exports.metaAssessmentRequestAllowed(), false);
  }
  assert.equal(jar.values.get("_ga"), "GA1.1.synthetic.123");
  assert.equal(jar.values.get("_gcl_aw"), "synthetic");
  stop();
  assert.equal(meta.listeners.size, 0);
});


function consentUi(jar: ReturnType<typeof cookieJar>, release: string) {
  const meta = metaRuntime(release, jar.document);
  const states: unknown[] = [];
  const effects: Array<() => void> = [];
  const events: string[] = [];
  const listeners = new Map<string, () => void>();
  let cursor = 0;
  let mounted = false;
  type Node = { type: unknown; props: Record<string, any> };
  const jsx = (type: unknown, props: Record<string, any>) => ({ type, props });
  const exports = {} as { CookieConsent: (props: { productionDeployment: boolean }) => Node | null };
  const js = ts.transpileModule(readFileSync("src/components/analytics/CookieConsent.tsx", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  runInNewContext(js, { exports, document: jar.document, Event, window: {
    addEventListener(name: string, handler: () => void) { listeners.set(name, handler); }, removeEventListener() {},
    dispatchEvent(event: Event) { events.push(event.type); listeners.get(event.type)?.(); }, localStorage: { setItem() {} },
  }, require(name: string) {
    if (name === "react") return {
      useState(initial: unknown) { const i = cursor++; if (!(i in states)) states[i] = initial;
        return [states[i], (value: unknown) => { states[i] = typeof value === "function" ? value(states[i]) : value; }]; },
      useRef() { return { current: null }; }, useEffect(effect: () => void) { if (!mounted) effects.push(effect); },
    };
    if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
    if (name.endsWith("/consent")) return consentContract;
    if (name.endsWith("/google-consent")) return googleConsentContract;
    if (name.endsWith("/meta-assessment")) return meta.exports;
    if (name.endsWith("/meta-pageview")) return { startMetaPageViewMeasurement: () => undefined };
    if (name.endsWith("/google-measurement")) return { startGoogleMeasurement: () => () => {} };
    if (name.endsWith(".css")) return { default: {} };
    throw new Error("unexpected dependency " + name);
  } });
  const render = () => { cursor = 0; return exports.CookieConsent({ productionDeployment: true }); };
  render(); mounted = true; effects.forEach(effect => effect());
  function nodes(node: unknown): Node[] {
    if (Array.isArray(node)) return node.flatMap(nodes);
    if (!node || typeof node !== "object") return [];
    const item = node as Node;
    return [item, ...nodes(item.props?.children)];
  }
  return { render, meta: meta.exports, events, reopen: () => listeners.get(consentContract.CONSENT_OPEN_EVENT)?.(), nodes: () => nodes(render()), click(index: number) {
    nodes(render()).filter(node => node.type === "button")[index].props.onClick();
  } };
}

test("original three actions dismiss completely after saving and footer settings reopen the three purposes", () => {
  for (const release of ["disabled", "assessment.v1"]) for (const action of ["reject", "custom", "accept"]) {
    const jar = cookieJar();
    const ui = consentUi(jar, release);
    const buttons = () => ui.nodes().filter(node => node.type === "button").map(node => node.props.children);
    assert.deepEqual(buttons(), ["拒絕非必要", "自訂設定", "接受全部"]);
    if (action === "custom") {
      ui.click(1);
      assert.deepEqual(buttons(), ["拒絕非必要", "儲存我的選擇", "接受全部"]);
      assert.equal(ui.nodes().filter(node => node.type === "input").length, 3);
      ui.nodes().find(node => node.type === "input")!.props.onChange({ target: { checked: true } });
    }
    ui.click(action === "reject" ? 0 : action === "custom" ? 1 : 2);
    assert.equal(ui.render(), null); // No residual floating entry or overlay.
    assert.equal(readGoogleConsentCookie(jar.document.cookie)?.analytics, action !== "reject");
    if (release === "disabled") assert.equal(jar.values.has("lilai_meta_assessment"), false);
    ui.reopen(); // The existing footer dispatches CONSENT_OPEN_EVENT.
    assert.deepEqual(buttons(), ["拒絕非必要", "儲存我的選擇", "接受全部"]);
    assert.equal(ui.nodes().filter(node => node.type === "input").length, 3);
    ui.click(0); // Withdrawal remains available after reopening.
    assert.equal(ui.render(), null);
    assert.equal(readGoogleConsentCookie(jar.document.cookie)?.advertising, false);
    assert.equal(readMetaAssessmentConsent(jar.document.cookie), false);
  }
  assert.match(readFileSync("src/components/layout/Footer.tsx", "utf8"), /<CookieSettingsButton /);
  assert.match(readFileSync("src/components/analytics/CookieSettingsButton.tsx", "utf8"), /dispatchEvent\(new Event\(CONSENT_OPEN_EVENT\)\)/);
  assert.doesNotMatch(readFileSync("src/components/analytics/CookieConsent.tsx", "utf8"), /維持原有設定|若要新增 Meta 量測/);
});

test("incremental UI preserves denied users and requires an explicit new advertising selection", () => {
  for (const bits of ["000", "100"]) {
    const jar = cookieJar(`lilai_consent_v1=v2.${bits}; lilai_google_consent=v3.${bits}`);
    const ui = consentUi(jar, "assessment.v1");
    assert.equal(ui.render(), null);
    assert.equal(jar.writes.length, 0);
  }
  const jar = cookieJar("lilai_consent_v1=v2.111; lilai_google_consent=v3.111; _ga=GA1.1.synthetic.123; _gcl_aw=synthetic");
  const ui = consentUi(jar, "assessment.v1");
  assert.ok(ui.render());
  assert.equal(jar.writes.length, 0); // Opening/continuing is never Meta consent.
  ui.click(1); // Customize.
  const checkboxes = ui.nodes().filter(node => node.type === "input");
  assert.equal(checkboxes.length, 3);
  assert.equal(checkboxes[1].props.checked, false);
  ui.click(2); // Explicit accept all.
  assert.equal(ui.render(), null);
  assert.equal(readMetaAssessmentConsent(jar.document.cookie), true);
  assert.equal(jar.values.get("_ga"), "GA1.1.synthetic.123");
  assert.equal(jar.values.get("_gcl_aw"), "synthetic");
  assert(jar.writes.every(value => value.startsWith("lilai_meta_assessment=")));
  const disabled = cookieJar("lilai_consent_v1=v2.111; lilai_google_consent=v3.111");
  const beforeApproval = consentUi(disabled, "disabled");
  assert.equal(beforeApproval.render(), null);
  assert.equal(disabled.writes.length, 0);
});

test("Meta-only storage failure preserves Google cookies and authorization; Google storage failure keeps its safety event", () => {
  const jar = cookieJar("lilai_consent_v1=v2.111; lilai_google_consent=v3.111; _ga=GA1.1.synthetic.123; _gcl_aw=synthetic");
  jar.block("lilai_meta_assessment=");
  const ui = consentUi(jar, "assessment.v1");
  ui.click(2);
  assert.deepEqual(readGoogleConsentCookie(jar.document.cookie), ACCEPTED_PREFERENCES);
  assert.equal(jar.values.get("_ga"), "GA1.1.synthetic.123");
  assert.equal(jar.values.get("_gcl_aw"), "synthetic");
  assert(!ui.events.includes(googleConsentContract.CONSENT_STORAGE_ERROR_EVENT));
  assert.equal(ui.meta.metaAssessmentRequestAllowed(), false);
  assert.ok(ui.render());
  assert(ui.nodes().some(node => node.props.role === "alert"));
  const blocked = cookieJar(); blocked.block("lilai_consent_v1=");
  const failed = consentUi(blocked, "assessment.v1"); failed.click(2);
  assert(failed.events.includes(googleConsentContract.CONSENT_STORAGE_ERROR_EVENT));
  assert.equal(failed.meta.metaAssessmentRequestAllowed(), false);
  assert.ok(failed.render());
  assert(failed.nodes().some(node => node.props.role === "alert"));
});


test("same-page notice reconfirmation preserves Google client ID and does not replay page_view or a completed conversion", () => {
  const jar = cookieJar("lilai_consent_v1=v2.111; lilai_google_consent=v3.111; _ga=GA1.1.synthetic.123; _gcl_aw=synthetic");
  const listeners = new Map<string, () => void>();
  const document = { get cookie() { return jar.document.cookie; }, set cookie(value: string) { jar.document.cookie = value; },
    referrer: "", title: "Assessment", getElementById: () => null, createElement: () => ({ dataset: {} }),
    head: { append() {} }, addEventListener() {} };
  const window = { document, location: { hostname: "lilaiireland.com", href: "https://lilaiireland.com/consult", search: "" },
    dataLayer: [] as ArrayLike<unknown>[],
    addEventListener(name: string, handler: () => void) { listeners.set(name, handler); }, setInterval() {},
  } as unknown as Window;
  const js = ts.transpileModule(readFileSync("src/lib/analytics/google-measurement.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports = {} as typeof import("../../src/lib/analytics/google-measurement");
  runInNewContext(js, { exports, document, window, URL, process: { env: { NEXT_PUBLIC_GA4_MEASUREMENT_ID: "G-06M3GS0WS0" } },
    require(name: string) {
      if (name === "./consent") return consentContract;
      if (name === "./google-consent") return { ...googleConsentContract, GOOGLE_CONSENT_RELEASE_ENABLED: true };
      if (name === "./attribution-schema") return { APPROVED_ATTRIBUTION_POLICY: { enabled: true } };
      if (name === "./attribution-history") return attributionHistory;
      if (name === "./public-page-path") return publicPagePath;
      if (name === "./attribution") return { getAttributionTracker: () => ({ sync() {} }), captureAttributionEntry() {}, syncAttributionEntryUrl() {} };
      throw new Error("unexpected dependency");
    } });
  exports.startGoogleMeasurement(true);
  const guard = { sent: false };
  const id = "11111111-1111-4111-8111-111111111111";
  assert.equal(trackConsultationConversion(guard, { productionDeployment: true, browserWindow: window }, id), true);
  for (let count = 0; count < 3; count++) {
    listeners.get(consentContract.CONSENT_CHANGE_EVENT)?.();
    assert.equal(trackConsultationConversion(guard, { productionDeployment: true, browserWindow: window }, id), false);
  }
  const events = window.dataLayer!.map(command => Array.from(command as IArguments));
  assert.equal(events.filter(command => command[0] === "event" && command[1] === "page_view").length, 1);
  assert.equal(events.filter(command => command[0] === "event" && command[1] === "conversion").length, 1);
  assert.equal(jar.values.get("_ga"), "GA1.1.synthetic.123");
  assert.equal(jar.values.get("_gcl_aw"), "synthetic");
  assert.equal(jar.writes.length, 0);
});

test("pageview.v1 requires notice.v3 without extending v2, preserves 90-day Meta identifiers on upgrade, and updates Banner copy only when enabled", () => {
  const recentCreatedAt = Date.now() - 10 * 24 * 60 * 60 * 1000;
  const existingFbp = `fb.1.${recentCreatedAt}.123456789`;
  const existingFbc = `fb.1.${recentCreatedAt}.old_click_id`;
  const v2Jar = cookieJar(`lilai_consent_v1=v2.111; lilai_google_consent=v3.111; lilai_meta_assessment=meta-assessment.notice.v2.v2.111; _ga=GA1.1.synthetic.123; _fbp=${existingFbp}; _fbc=${existingFbc}`);
  const pvMeta = metaRuntime("pageview.v1", v2Jar.document);
  assert.equal(pvMeta.exports.META_PAGEVIEW_RELEASE, true);
  assert.equal(pvMeta.exports.META_ASSESSMENT_RELEASE, true);
  assert.equal(pvMeta.exports.readMetaPageViewConsent(v2Jar.document.cookie), false, "Old v2 notice must never authorize PageView");
  assert.equal(pvMeta.exports.readMetaAssessmentConsent(v2Jar.document.cookie), true);

  // Denied and analytics-only users are never re-prompted under pageview.v1.
  for (const bits of ["000", "100"]) {
    const jar = cookieJar(`lilai_consent_v1=v2.${bits}; lilai_google_consent=v3.${bits}`);
    assert.equal(consentUi(jar, "pageview.v1").render(), null);
    assert.equal(jar.writes.length, 0);
  }

  // Existing v2 advertising users see the un-prechecked Banner and keep _fbp/_fbc/_ga intact across upgrade.
  const ui = consentUi(v2Jar, "pageview.v1");
  assert.ok(ui.render());
  assert.equal(v2Jar.values.get("_fbp"), existingFbp);
  assert.equal(v2Jar.values.get("_fbc"), existingFbc);
  const bannerText = JSON.stringify(ui.nodes());
  assert.match(bannerText, /PageView/);
  ui.click(1); // Customize.
  const checkboxes = ui.nodes().filter(node => node.type === "input");
  assert.equal(checkboxes.length, 3);
  assert.equal(checkboxes[1].props.checked, false);
  ui.click(2); // Explicit accept all -> upgrades notice to v3 without resetting identifiers or _ga.
  assert.equal(ui.render(), null);
  assert.equal(v2Jar.values.get("lilai_meta_assessment"), "meta-assessment.notice.v3.v2.111");
  assert.equal(pvMeta.exports.readMetaPageViewConsent(v2Jar.document.cookie), true);
  assert.equal(v2Jar.values.get("_ga"), "GA1.1.synthetic.123");
  assert.equal(v2Jar.values.get("_fbp"), existingFbp);
  assert.equal(v2Jar.values.get("_fbc"), existingFbc);

  // assessment.v1 preserves v2-only notice copy (no PageView disclosure while PageView is disabled).
  const v1Ui = consentUi(cookieJar(), "assessment.v1");
  assert.doesNotMatch(JSON.stringify(v1Ui.nodes()), /PageView/);
});
