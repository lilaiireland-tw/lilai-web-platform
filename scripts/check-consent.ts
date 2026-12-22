import assert from "node:assert/strict";
import { CONSENT_CHANGE_EVENT, encodeConsent, parseConsent, readCurrentConsentCookie, toGoogleConsent, DENIED_CONSENT, REJECTED_PREFERENCES } from "../src/lib/analytics/consent";
import { googlePageContext, sendGoogleEvent } from "../src/lib/analytics/google-measurement";
import { startBlogAssessmentCtaTracking } from "../src/lib/analytics/blog-assessment-cta";
assert.equal(parseConsent("v1.abc"), null);
assert.equal(readCurrentConsentCookie("lilai_consent_v1=v1.111"), null);
assert.deepEqual(toGoogleConsent(REJECTED_PREFERENCES), DENIED_CONSENT);
for (const analytics of [false, true]) for (const advertising of [false, true]) for (const personalization of [false, true]) {
  const preferences = { analytics, advertising, personalization };
  const state = toGoogleConsent(preferences);
  assert.equal(state.ad_personalization, advertising && personalization ? "granted" : "denied");
  const calls: unknown[] = [];
  const browser = { location: { href: "https://lilaiireland.com/consult" },
    document: { cookie: `lilai_consent_v1=${encodeConsent(preferences)}; lilai_google_consent=${encodeConsent(parseConsent(encodeConsent(preferences))!).replace("v2.","v3.")}` },
    __lilaiGoogleSend: (...args: unknown[]) => { calls.push(args); return true; } } as unknown as Window;
  assert.equal(sendGoogleEvent("analytics", "test", {}, browser), analytics);
  assert.equal(sendGoogleEvent("advertising", "test", {}, browser), advertising);
  browser.document.cookie = "lilai_consent_v1=v1.111";
  assert.equal(sendGoogleEvent("analytics", "test", {}, browser), false);
}
for (const path of ["/consult?preview=true", "/?rest_route=/private", "/api/consult/unsubscribe?token=secret", "/wp-json/wp/v2/posts", "/my-account", "/students/jane-smith", "/private-token", "/checkout/order", "/consult/%40private.example"]) {
  assert.equal(googlePageContext(`https://lilaiireland.com${path}`), null, path);
}
for (const path of ["/consult?email=private%40example.test&utm_source=google", "/consult#secret", "/consult?utm_campaign=private%40example.test", "/consult?unknown=secret", "/2026/12/公開文章/?fbclid=unknown"]) {
  assert.ok(googlePageContext(`https://lilaiireland.com${path}`), path);
}
assert.deepEqual(googlePageContext("https://lilaiireland.com/consult?utm_source=google&gclid=synthetic", "", "", true), {
  page_location: "https://lilaiireland.com/consult?utm_source=google&gclid=synthetic", page_referrer: "", page_title: "/consult",
});

assert.deepEqual(googlePageContext("https://lilaiireland.com/consult?utm_source=google&gclid=synthetic", "", "", false), {
  page_location: "https://lilaiireland.com/consult?utm_source=google", page_referrer: "", page_title: "/consult",
});
assert.equal(googlePageContext("https://lilaiireland.com/consult?token=secret", "https://www.google.com/search?q=private")?.page_referrer, "https://www.google.com/search?q=private");
assert.equal(googlePageContext("https://lilaiireland.com/consult", "https://lilaiireland.com/other?token=secret")?.page_referrer, "");
assert.equal(googlePageContext("https://lilaiireland.com/consult", "https://private.example.com/person")?.page_referrer, "");
console.log("PASS Google v3 purpose matrix, preserved CRM v2 and public URL/referrer guards");


// Simulate document visibility, genuine link events and observer/timer delivery.
// All dispatches terminate at an in-memory spy; never submit a real assessment.
function blogCtaFixture(href = "https://lilaiireland.com/consult", marker = true) {
  const calls: unknown[][] = [];
  const timers = new Map<number, { at: number; run: () => void }>();
  const listeners = new Map<string, (event: MouseEvent) => void>();
  let now = 0;
  let nextTimer = 0;
  let notify: (ratio: number) => void = () => {};
  const link = {
    href, isConnected: true,
    addEventListener: (name: string, callback: (event: MouseEvent) => void) => {
      listeners.set(name, callback);
    },
  };
  const doc = Object.assign(new EventTarget(), {
    cookie: "", visibilityState: "visible",
    querySelectorAll: (selector: string) => {
      assert.equal(selector, "#lilai-assessment-cta a[href], a#lilai-assessment-cta[href]");
      return marker ? [link] : [];
    },
  });
  class Observer {
    constructor(callback: IntersectionObserverCallback) {
      notify = ratio => callback([{
        target: link, isIntersecting: ratio > 0, intersectionRatio: ratio,
      } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  }
  const fake = Object.assign(new EventTarget(), {
    document: doc,
    location: { href: "https://lilaiireland.com/2026/12/ppsn/" },
    IntersectionObserver: Observer,
    setTimeout: (run: () => void, delay: number) => {
      const id = ++nextTimer;
      timers.set(id, { at: now + delay, run });
      return id;
    },
    clearTimeout: (id: number) => { timers.delete(id); },
    __lilaiGoogleSend: (...args: unknown[]) => { calls.push(args); return true; },
  });
  const setConsent = (analytics: boolean) => {
    const encoded = encodeConsent({
      analytics, advertising: false, personalization: false,
    });
    doc.cookie = `lilai_consent_v1=${encoded}; lilai_google_consent=${encoded.replace("v2.", "v3.")}`;
    fake.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  };
  const advance = (ms: number) => {
    now += ms;
    for (const [id, timer] of timers) {
      if (timer.at <= now) { timers.delete(id); timer.run(); }
    }
  };
  const install = () => startBlogAssessmentCtaTracking(fake as unknown as Window & typeof globalThis, "G-TESTCTA123");
  install();
  return {
    calls, setConsent, advance, install,
    intersection: (ratio: number) => notify(ratio),
    visibility: (value: string) => {
      doc.visibilityState = value;
      doc.dispatchEvent(new Event("visibilitychange"));
    },
    click: (trusted = true, type = "click", button = 0) =>
      listeners.get(type)?.({ isTrusted: trusted, type, button } as MouseEvent),
    listenerCount: () => listeners.size,
  };
}

const blog = blogCtaFixture();
blog.intersection(1);
blog.advance(2000);
blog.click();
assert.equal(blog.calls.length, 0, "denied analytics must not dispatch");
blog.setConsent(true);
blog.intersection(0.49);
blog.advance(2000);
assert.equal(blog.calls.length, 0, "below 50% is not an impression");
blog.intersection(0.5);
blog.advance(500);
blog.intersection(0.49);
blog.advance(1000);
assert.equal(blog.calls.length, 0, "interrupted dwell is not an impression");
blog.intersection(0.5);
blog.advance(999);
assert.equal(blog.calls.length, 0);
blog.advance(1);
assert.equal(blog.calls.length, 1);
blog.intersection(0);
blog.intersection(1);
blog.advance(2000);
blog.install();
assert.equal(blog.calls.length, 1, "one impression per document");
assert.equal(blog.listenerCount(), 2);
blog.click(false);
blog.click(true, "click", 2);
assert.equal(blog.calls.length, 1, "ignore synthetic and right clicks");
blog.click();
blog.click(true, "auxclick", 1);
assert.deepEqual(blog.calls.map(args => args.slice(0, 3)), [
  ["analytics", "blog_assessment_cta_view", { send_to: "G-TESTCTA123", cta_id: "lilai-assessment-cta", cta_destination: "/consult" }],
  ["analytics", "blog_assessment_cta_click", { send_to: "G-TESTCTA123", cta_id: "lilai-assessment-cta", cta_destination: "/consult" }],
  ["analytics", "blog_assessment_cta_click", { send_to: "G-TESTCTA123", cta_id: "lilai-assessment-cta", cta_destination: "/consult" }],
]);
blog.setConsent(false);
blog.click();
assert.equal(blog.calls.length, 3, "withdrawal blocks subsequent clicks");

const hidden = blogCtaFixture();
hidden.setConsent(true);
hidden.intersection(1);
hidden.advance(500);
hidden.visibility("hidden");
hidden.advance(1500);
assert.equal(hidden.calls.length, 0, "background dwell does not qualify");
hidden.visibility("visible");
hidden.intersection(1);
hidden.advance(500);
hidden.setConsent(false);
hidden.intersection(1);
hidden.advance(1500);
assert.equal(hidden.calls.length, 0, "withdrawal cancels pending impression");
hidden.setConsent(true);
hidden.intersection(1);
hidden.advance(999);
assert.equal(hidden.calls.length, 0, "re-grant starts a fresh dwell");
hidden.advance(1);
assert.equal(hidden.calls.length, 1);

for (const untracked of [
  blogCtaFixture("https://lilaiireland.com/consult", false),
  blogCtaFixture("https://example.com/consult"),
  blogCtaFixture("https://lilaiireland.com/other"),
]) {
  untracked.setConsent(true);
  untracked.click();
  untracked.intersection(1);
  untracked.advance(2000);
  assert.equal(untracked.listenerCount(), 0);
  assert.equal(untracked.calls.length, 0, "unmarked/wrong destination links are excluded");
}
console.log("PASS blog CTA consent, visible dwell, deduplication, click and destination guards");
