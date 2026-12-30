import { sanitizeAttribution } from "../../src/lib/analytics/attribution-schema";
import { DISCOVERY_CODES } from "../../src/lib/discovery";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as consentContract from "../../src/lib/analytics/consent";
import * as googleConsentContract from "../../src/lib/analytics/google-consent";
import * as ackContract from "../../src/lib/consult/ack";
import * as metaIdentifiers from "../../src/lib/analytics/meta-identifiers";
import { proxyConsultation } from "../../src/lib/consult/proxy";
import { CONSULT_SUBMISSIONS_PATH, CONSULT_FEEDBACK_PATH } from "../../src/lib/consult/ack";
import { assessmentFormContract } from "../../src/components/consult/consult-content";
import { productionRouteOwner } from "../../cloudflare/production-routing-policy";
import { routeProductionRequest } from "../../cloudflare/production-router";
import { runConsultationSubmission } from "../../src/lib/consult/submission";
import { requestConsultation } from "../../src/lib/consult/request";
import { prepareMetaAssessment, sendMetaAssessment } from "../../src/lib/analytics/meta-assessment-server";
import { handleMetaPageViewRequest, sendMetaPageView, type MetaPageViewCapiEvent } from "../../src/lib/analytics/meta-pageview-server";
import { META_PAGEVIEW_PATH } from "../../src/lib/analytics/meta-pageview-path";

process.env.CONSULT_GAS_CREDENTIAL = "controlled-test-credential-only-32-bytes";

const id = "11111111-1111-4111-8111-111111111111";
const jobId = "22222222-2222-4222-8222-222222222222";
const endpoint = "https://script.google.com/macros/s/CONTROLLED_MOCK_ONLY/exec";
const ack = { status: "ok", accepted: true, jobId };
const payload = { ...assessmentFormContract, submissionId: id, name: "Synthetic", nickname: "QA", email: "qa@example.test",
  contactConsent: false, marketingConsent: false, discoveryChannels: [], discoveryOther: "", dcardExposure: null, wantWork: false };
const feedback = { submissionId: id, jobId, type: "accuracy_feedback", name: "Synthetic", nickname: "QA", email: "qa@example.test", accuracyAnswer: "還好" };
function request(body: unknown = payload, headers: Record<string, string> = {}) {
  return new Request(`https://lilaiireland.com${CONSULT_SUBMISSIONS_PATH}`, { method: "POST", body: JSON.stringify(body), headers: {
    Origin: "https://lilaiireland.com", "Content-Type": "application/json", "X-Consult-Request": "1", ...headers,
  } });
}
const respond = (value: unknown, status = 200): typeof fetch => async () => Response.json(value, { status });

test("Meta uses the first confirmed receipt, advertising consent and renewed notice and a minimal payload", async () => {
  const cookie = "lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010";
  const headers = { "X-Meta-Assessment-Notice": "meta-assessment.notice.v2", Cookie: cookie, "User-Agent": "Synthetic browser", "CF-Connecting-IP": "203.0.113.10", Referer: "https://lilaiireland.com/consult?email=qa@example.test" };
  const cfg = { enabled: true, accessToken: "test-token" };
  const accepted = request(payload, headers);
  const event = prepareMetaAssessment(accepted, id, cfg, 123_456);
  assert.ok(event);
  assert.deepEqual(event, { data: [{
    event_name: "assessment_completed", event_id: id, event_time: 123, action_source: "website",
    event_source_url: "https://lilaiireland.com/consult", user_data: { client_user_agent: "Synthetic browser", client_ip_address: "203.0.113.10" },
  }] });
  let delivered = 0;
  await sendMetaAssessment(event, cfg.accessToken, async (url, init) => {
    assert.equal(url, "https://graph.facebook.com/v25.0/1479187930273929/events");
    assert.deepEqual(JSON.parse(String(init?.body)), event);
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer test-token");
    delivered++;
    return Response.json({ events_received: 1 });
  });
  assert.equal(delivered, 1);
  for (const denied of ["", "lilai_google_consent=v3.111; lilai_consent_v1=v2.111",
    cookie.replace("meta-assessment.notice.v2", "meta-assessment.notice.v1"), "lilai_meta_assessment=v1.1", "lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=v2.010", `${cookie}; lilai_meta_assessment=meta-assessment.notice.v2.v2.000`,
    "lilai_consent_v1=v2.000; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010"]) {
    assert.equal(prepareMetaAssessment(request(payload, { ...headers, Cookie: denied }), id, cfg), null);
  }
  for (const notice of ["", "v2", "meta-assessment.notice.v1"]) assert.equal(prepareMetaAssessment(request(payload, { ...headers, "X-Meta-Assessment-Notice": notice }), id, cfg), null);
  assert.equal(prepareMetaAssessment(accepted, id, { ...cfg, enabled: false }), null);
  assert.equal(prepareMetaAssessment(accepted, id, { enabled: true }), null);
  assert.equal(prepareMetaAssessment(accepted, "bad-id", cfg), null);
  assert.equal(prepareMetaAssessment(new Request("https://staging.example.test/consult", { headers }), id, cfg), null);

  let recorded = 0;
  const capture = (submissionId: string) => { assert.equal(submissionId, id); recorded++; return true; };
  for (const receipt of [{ ...ack, accepted: false }, { ...ack, deduplicated: true }, ack]) {
    const response = await proxyConsultation(request(payload, headers), false, endpoint, respond(receipt), undefined, capture);
    const result = await response.json();
    assert.equal(result.metaAssessmentEventId, receipt === ack ? id : undefined);
  }
  assert.equal(recorded, 1);
});

test("the isolated Pixel sends only the same custom event and ID from the trusted parent", () => {
  const html = readFileSync(new URL("../../public/assets/meta-assessment-pixel.html", import.meta.url), "utf8");
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
  assert.ok(script);
  const listeners = new Map<string, (message: unknown) => void>();
  const sent: unknown[] = [];
  const tags: unknown[] = [];
  const parent = { postMessage: (...data: unknown[]) => sent.push(data) };
  const window = {
    parent,
    addEventListener: (name: string, listener: (message: unknown) => void) => listeners.set(name, listener),
    removeEventListener: (name: string) => listeners.delete(name),
  };
  const document = { createElement: () => ({}), head: { append: (tag: unknown) => tags.push(tag) } };
  runInNewContext(script, { window, document });
  assert.deepEqual(sent, [["lilai:meta-pixel-ready", "https://lilaiireland.com"]]);
  listeners.get("message")?.({ source: parent, origin: "https://elsewhere.test", data: { eventId: id } });
  listeners.get("message")?.({ source: parent, origin: "https://lilaiireland.com", data: { eventId: "invalid" } });
  assert.equal(tags.length, 0);
  listeners.get("message")?.({ source: parent, origin: "https://lilaiireland.com", data: { eventId: id, email: "qa@example.test" } });
  const fbq = (window as typeof window & { fbq: { queue: ArrayLike<unknown>[] } }).fbq;
  const queue = fbq.queue.map(args => Array.from(args));
  assert.deepEqual(JSON.parse(JSON.stringify(queue)), [
    ["set", "autoConfig", false, "1479187930273929"],
    ["init", "1479187930273929"],
    ["trackSingleCustom", "1479187930273929", "assessment_completed", {}, { eventID: id }],
  ]);
  assert.equal(tags.length, 1);
  assert.equal(listeners.has("message"), false);
});

test("existing ACK; four opt-ins preserve the complete payload, false and unanswered survey", async () => {
  for (const contactConsent of [false, true]) for (const marketingConsent of [false, true]) {
    const body = { ...payload, contactConsent, marketingConsent };
    const response = await proxyConsultation(request(body), false, endpoint, async (url, init) => {
      assert.equal(String(url), endpoint);
      assert.equal(init?.redirect, "manual");
      assert.deepEqual(JSON.parse(String(init?.body)), {...body, ...sanitizeAttribution({}, ""), formType: "free_assessment", _serverCredential:process.env.CONSULT_GAS_CREDENTIAL});
      assert.deepEqual(init?.headers, { "Content-Type": "text/plain;charset=utf-8" });
      return Response.json(ack);
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ...ack, submissionId: id });
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
});

test("survey accepts all 12 codes and retains historical exposure compatibility", async () => {
  for (const dcardExposure of [null, "yes", "maybe_dcard", "maybe_other", "no_recall"]) {
    const body = { ...payload, discoveryChannels: ["instagram", "dcard", "google_ads"], dcardExposure };
    const response = await proxyConsultation(request(body), false, endpoint, async (_url, init) => {
      assert.deepEqual(JSON.parse(String(init?.body)), { ...body, ...sanitizeAttribution({}, ""), formType: "free_assessment", _serverCredential: process.env.CONSULT_GAS_CREDENTIAL });
      return Response.json(ack);
    });
    assert.equal(response.status, 200);
  }
  for (const discoveryChannels of [...DISCOVERY_CODES.map(code => [code]), ["google_ads", "line_community"], DISCOVERY_CODES.filter(code => code !== "unknown")]) {
    const response = await proxyConsultation(request({ ...payload, discoveryChannels }), false, endpoint, async (_url, init) => {
      assert.deepEqual(JSON.parse(String(init?.body)).discoveryChannels, discoveryChannels);
      return Response.json(ack);
    });
    assert.equal(response.status, 200);
  }
  for (const discoveryChannels of [["dcard", "dcard"], ["unknown", "dcard"], ["invalid"]]) {
    let forwarded = false;
    const response = await proxyConsultation(request({ ...payload, discoveryChannels }), false, endpoint, async () => {
      forwarded = true; return Response.json(ack);
    });
    assert.equal(response.status, 400);
    assert.equal(forwarded, false);
  }
});

test("HTTP 200 cannot complete gate for error/HTML/missing or malformed jobId/false/IN_FLIGHT/mismatched ID", async () => {
  for (const value of [{ status: "error" }, "<html>error</html>", { status: "ok", accepted: true },
    { ...ack, jobId: "IN_FLIGHT" }, { ...ack, jobId: " " }, { ...ack, accepted: false },
    { ...ack, status: "IN_FLIGHT" }, { status: "ok", accepted: true, deduplicated: true },
    { ...ack, submissionId: jobId }, { ...ack, submissionId: null }]) {
    const gate = { completed: false, inFlight: false };
    let successes = 0;
    await assert.rejects(runConsultationSubmission({ gate, validate: () => true,
      request: async () => {
        const response = await proxyConsultation(request(), false, endpoint, typeof value === "string" ? async () => new Response(value) : respond(value));
        assert.equal(response.status, 502);
        throw new Error("invalid ACK");
      }, onResolved: () => { successes++; },
    }));
    assert.deepEqual(gate, { completed: false, inFlight: false });
    assert.equal(successes, 0);
  }
  assert.equal((await proxyConsultation(request(), false, endpoint, respond(ack, 500))).status, 502);
  assert.equal((await proxyConsultation(request(), false, endpoint, async () => { throw new Error("network"); })).status, 502);
});

test("only one ContentService 302/303 GET redirect; no forwarded body, credentials or headers", async () => {
  for (const status of [302, 303]) {
    let calls = 0;
    const response = await proxyConsultation(request(), false, endpoint, async (_url, init) => {
      if (++calls === 1) return new Response(null, { status, headers: { Location: "https://script.googleusercontent.com/macros/echo?user_content_key=mock" } });
      assert.equal(init?.method, "GET");
      assert.equal(init?.body, undefined);
      assert.equal(init?.headers, undefined);
      return Response.json(ack);
    });
    assert.equal(response.status, 200);
    assert.equal(calls, 2);
  }
  for (const location of ["https://evil.test/", "https://script.googleusercontent.com.evil.test/macros/echo", "http://script.googleusercontent.com/macros/echo",
    "https://script.googleusercontent.com:444/macros/echo", "https://user:secret@script.googleusercontent.com/macros/echo", "https://script.google.com/macros/s/OTHER/exec", "/macros/echo", "https://script.googleusercontent.com/other"]) {
    let calls = 0;
    assert.equal((await proxyConsultation(request(), false, endpoint, async () => { calls++; return new Response(null, { status: 302, headers: { Location: location } }); })).status, 502);
    assert.equal(calls, 1);
  }
  let calls = 0;
  assert.equal((await proxyConsultation(request(), false, endpoint, async () => {
    calls++; return new Response(null, { status: 302, headers: { Location: "https://script.googleusercontent.com/macros/echo?k=mock" } });
  })).status, 502);
  assert.equal(calls, 2);
  assert.equal((await proxyConsultation(request(), false, endpoint, async () => new Response(null, { status: 307, headers: { Location: "https://script.googleusercontent.com/macros/echo" } }))).status, 502);
});

test("timeout covers stalled upstream and ACK body; never retries", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let calls = 0;
  const response = proxyConsultation(request(), false, endpoint, async () => { calls++; return new Promise<Response>(() => {}); });
  // Let the bounded request stream finish before advancing time.
  await new Promise<void>(resolve => setImmediate(resolve));
  t.mock.timers.tick(15_000);
  assert.equal((await response).status, 504);
  assert.equal(calls, 1);
  const stalledBody = proxyConsultation(request(), false, endpoint, async () => new Response(new ReadableStream({ start() {} })));
  await new Promise<void>(resolve => setImmediate(resolve));
  t.mock.timers.tick(15_000);
  assert.equal((await stalledBody).status, 504);
});

test("trust boundaries reject cross-origin, simple requests, unsupported actions, unbounded bodies and endpoints", async () => {
  let calls = 0;
  const upstream: typeof fetch = async () => { calls++; return Response.json(ack); };
  for (const [req, expected] of [[request(payload, { Origin: "https://evil.test" }), 403],
    [request(payload, { "Sec-Fetch-Site": "cross-site" }), 403], [request(payload, { "X-Consult-Request": "" }), 415],
    [request(payload, { "Content-Type": "text/plain" }), 415], [request({ ...payload, type: "send_25plus8_greeting" }), 400],
    [request({ ...payload, _stepState: { email: true } }), 400], [request({ ...payload, url: "https://evil.test" }), 400],
    [request({ ...payload, discoveryChannels: ["unrecognized"] }), 400], [request({ ...payload, contractVersion: "unrecognized" }), 400],
    [request({ ...payload, marketingConsent: "false" }), 400], [request({ ...payload, name: "x".repeat(33 * 1024) }), 413]] as const) {
    assert.equal((await proxyConsultation(req, false, endpoint, upstream)).status, expected);
  }
  for (const target of [undefined, "invalid", "https://evil.test/", `${endpoint}?url=evil`, "http://script.google.com/macros/s/mock/exec"]) {
    assert.equal((await proxyConsultation(request(), false, target, upstream)).status, 503);
  }
  assert.equal(calls, 0);
  const localRequest = new Request("http://localhost:3100/api/consult/submissions", { method: "POST", body: JSON.stringify(payload),
    headers: { Host: "127.0.0.1:3100", Origin: "http://127.0.0.1:3100", "Content-Type": "application/json", "X-Consult-Request": "1" } });
  assert.equal((await proxyConsultation(localRequest, false, endpoint, respond(ack))).status, 200);
  assert.equal((await proxyConsultation(request(payload, { "X-Forwarded-Host": "evil.test", Origin: "https://evil.test" }), false, endpoint, upstream)).status, 403);
  assert.equal((await proxyConsultation(request(), false, endpoint, async () => new Response("x".repeat(17 * 1024)))).status, 502);
});

test("browser ACK parser rejects raw HTML/invalid JSON, failed status, network and missing fields before completing gate", async t => {
  for (const response of [new Response("<html>error</html>"), new Response("{"), Response.json({ status: "error" }),
    Response.json({ status: "ok", accepted: true }), Response.json(ack, { status: 503 })]) {
    t.mock.method(globalThis, "fetch", async () => response);
    await assert.rejects(requestConsultation(payload));
    t.mock.restoreAll();
  }
  t.mock.method(globalThis, "fetch", async () => { throw new DOMException("timeout", "TimeoutError"); });
  await assert.rejects(requestConsultation(payload));
  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", async () => Response.json({ status: "error" }));
  await assert.rejects(requestConsultation(feedback, true));
  t.mock.restoreAll();
});

test("feedback follows actual status:ok ACK, keeps original IDs and rejects urgent client authorization", async () => {
  const submitted = await proxyConsultation(request(), false, endpoint, respond(ack));
  const Cookie = submitted.headers.get("set-cookie")!.split(";")[0];
  const authorized = () => request(feedback, {Cookie});
  assert.equal((await proxyConsultation(request(feedback), true, endpoint, respond({status:"ok"}))).status, 403);
  assert.equal((await proxyConsultation(authorized(), true, endpoint, respond({ status: "ok" }))).status, 200);
  for (const value of [{ status: "error" }, { status: "ok", accepted: false }, { status: "ok", accepted: "false" }, { status: "ok", submissionId: jobId }, {}]) {
    assert.equal((await proxyConsultation(authorized(), true, endpoint, respond(value))).status, 502);
  }
  assert.equal((await proxyConsultation(request({ ...feedback, urgentFollowUp: true }), true, endpoint, respond({ status: "ok" }))).status, 400);
});

test("only exact API ownership reaches existing platform binding; method/body preserved; staging dispatch precedes read-only guard", async () => {
  for (const path of [CONSULT_SUBMISSIONS_PATH, CONSULT_FEEDBACK_PATH]) {
    assert.equal(productionRouteOwner(path), "platform");
    const req = new Request(`https://lilaiireland.com${path}`, request());
    const response = await routeProductionRequest(req, { platform: { async fetch(received) {
      assert.equal(received, req); assert.equal(received.method, "POST"); assert.deepEqual(await received.json(), payload); return Response.json(ack);
    } }, originFetch: async () => { throw new Error("wrong owner"); } });
    assert.equal(response.status, 200);
  }
  for (const path of ["/api/consult", `${CONSULT_SUBMISSIONS_PATH}/`, `${CONSULT_SUBMISSIONS_PATH}/child`, "/api/revalidate", "/api/other", "/wp-json/", "/shop/"]) assert.equal(productionRouteOwner(path), "wordpress");
  assert.equal(productionRouteOwner(`${CONSULT_SUBMISSIONS_PATH}?rest_route=/wp/v2/posts`), "platform");
  assert.equal(productionRouteOwner(`https://other.test${CONSULT_SUBMISSIONS_PATH}`), "wordpress");
  assert.equal(productionRouteOwner("/"), "platform");
  assert.equal(productionRouteOwner("/language-school-signup/api/applications"), "signup");
  const staging = readFileSync("cloudflare/staging-worker.ts", "utf8");
  assert(staging.indexOf("if (isConsultApiPath(url.pathname))") < staging.indexOf('if (!["GET", "HEAD"]'));
});


test("Meta scheduling errors and delivery failures never change the existing accepted ACK", async () => {
  const response = await proxyConsultation(request(), false, endpoint, respond(ack), undefined, () => { throw new Error("synthetic scheduling failure"); });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ...ack, submissionId: id });
  const event = prepareMetaAssessment(request(payload, {
    "X-Meta-Assessment-Notice": "meta-assessment.notice.v2", Cookie: "lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010", "User-Agent": "Synthetic browser", "CF-Connecting-IP": "203.0.113.10",
  }), id, { enabled: true, accessToken: "synthetic-token" })!;
  await sendMetaAssessment(event, "synthetic-token", async () => { throw new Error("synthetic network failure"); });
  await sendMetaAssessment(event, "synthetic-token", async () => new Response(null, { status: 500 }));
});


test("Pixel release, same ID dedup, slash paths, withdrawal and failed storage gate browser and CAPI header", () => {
  const source = readFileSync("src/lib/analytics/meta-assessment.ts", "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  for (const release of ["disabled", "assessment.v1"]) for (const pathname of ["/consult", "/consult/"]) {
    const listeners = new Map<string, (event?: unknown) => void>();
    const frames: Array<{ removed?: boolean; contentWindow: object }> = [];
    const sent: unknown[] = [];
    const document = {
      cookie: "lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010",
      createElement: () => ({ sandbox: { add(value: string) { assert.equal(value, "allow-scripts"); } },
        contentWindow: { postMessage(value: unknown) { sent.push(value); } }, remove() { Object.assign(this, { removed: true }); } }),
      body: { append(frame: typeof frames[number]) { frames.push(frame); } },
    };
    const window = { location: { origin: "https://lilaiireland.com", pathname },
      addEventListener(name: string, handler: (event?: unknown) => void) { listeners.set(name, handler); },
      removeEventListener(name: string) { listeners.delete(name); },
      setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 2; }, clearInterval() {},
    };
    const exports: Record<string, (...args: unknown[]) => unknown> = {};
    runInNewContext(js, { exports, document, window, process: { env: { NEXT_PUBLIC_META_ASSESSMENT_RELEASE: release } },
      require(name: string) {
        if (name === "./consent") return consentContract;
        if (name === "./google-consent") return googleConsentContract;
        if (name === "../consult/ack") return ackContract;
        if (name === "./meta-identifiers") return metaIdentifiers;
        throw new Error("unexpected dependency");
      } });
    exports.trackMetaAssessmentPixel(id);
    exports.trackMetaAssessmentPixel(id);
    assert.equal(frames.length, release === "assessment.v1" ? 1 : 0);
    if (!frames.length) continue;
    listeners.get("message")?.({ source: frames[0].contentWindow, origin: "null", data: "lilai:meta-pixel-ready" });
    assert.deepEqual(JSON.parse(JSON.stringify(sent)), [{ eventId: id }]);
    listeners.get(consentContract.CONSENT_CHANGE_EVENT)?.();
    exports.trackMetaAssessmentPixel(id);
    assert.equal(frames.length, 1); // Same consent confirmation never replays the conversion.
    document.cookie = "lilai_consent_v1=v2.000; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010";
    listeners.get(consentContract.CONSENT_CHANGE_EVENT)?.();
    assert.equal(frames[0].removed, true);
    assert.equal(exports.metaAssessmentRequestAllowed(), false);
    document.cookie = "lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010";
    exports.suspendMetaAssessmentMeasurement();
    assert.equal(exports.metaAssessmentRequestAllowed(), false);
    exports.trackMetaAssessmentPixel(jobId);
    assert.equal(frames.length, 1);
  }
});

test("Meta CAPI PageView endpoint validates route ownership, origin, v3 consent, safe public URL, IP/fbp/fbc and sends minimal official payload", async () => {
  assert.equal(productionRouteOwner(META_PAGEVIEW_PATH), "platform");
  for (const other of [`${META_PAGEVIEW_PATH}/`, `${META_PAGEVIEW_PATH}/child`, "/api/meta", "/api/meta/other"]) {
    assert.equal(productionRouteOwner(other), "wordpress", other);
  }

  const now = 1_767_091_200_000;
  const fbp = `fb.1.${now - 10_000}.123456789`;
  const fbc = `fb.1.${now - 10_000}.synthetic_click`;
  const v3Cookie = `lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v3.v2.010; _fbp=${fbp}; _fbc=${fbc}`;
  const validBody = { eventId: id, pageLocation: "https://lilaiireland.com/ireland-25-plus-8?utm_source=ig&utm_medium=paid_social&utm_campaign=120210123456789" };
  const makeReq = (body: unknown = validBody, headers: Record<string, string> = {}, method = "POST", url = `https://lilaiireland.com${META_PAGEVIEW_PATH}`) =>
    new Request(url, {
      method,
      headers: {
        Origin: "https://lilaiireland.com",
        "Sec-Fetch-Site": "same-origin",
        "Content-Type": "application/json",
        "X-Meta-PageView-Request": "1",
        "X-Meta-Assessment-Notice": "meta-assessment.notice.v3",
        "User-Agent": "Synthetic browser",
        "CF-Connecting-IP": "203.0.113.10",
        Cookie: v3Cookie,
        ...headers,
      },
      ...(method === "POST" ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}),
    });

  const cfg = { enabled: true, accessToken: "synthetic-token" };
  const scheduled: MetaPageViewCapiEvent[] = [];
  const res = await handleMetaPageViewRequest(makeReq(), cfg, event => scheduled.push(event), now);
  assert.equal(res.status, 202);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(scheduled.length, 1);
  assert.deepEqual(scheduled[0], {
    data: [{
      event_name: "PageView",
      event_id: id,
      event_time: Math.floor(now / 1000),
      action_source: "website",
      event_source_url: validBody.pageLocation,
      user_data: {
        client_user_agent: "Synthetic browser",
        client_ip_address: "203.0.113.10",
        fbp,
        fbc,
      },
    }],
  });

  let delivered = 0;
  await sendMetaPageView(scheduled[0], "synthetic-token", async (url, init) => {
    assert.equal(url, "https://graph.facebook.com/v25.0/1479187930273929/events");
    assert.equal(new Headers(init?.headers).get("Authorization"), "Bearer synthetic-token");
    assert.deepEqual(JSON.parse(String(init?.body)), scheduled[0]);
    delivered++;
    return Response.json({ events_received: 1 });
  });
  assert.equal(delivered, 1);
  for (const pageLocation of [
    "https://lilaiireland.com/?page_id=123",
    "https://lilaiireland.com/language-school-signup/?intent=direct_application",
  ]) {
    const accept = await handleMetaPageViewRequest(makeReq({ eventId: id, pageLocation }), cfg, event => {
      assert.equal(event.data[0].event_source_url, pageLocation);
    }, now);
    assert.equal(accept.status, 202);
  }
  const scheduleFailed = await handleMetaPageViewRequest(makeReq(), cfg, () => { throw new Error("schedule_failed"); }, now);
  assert.equal(scheduleFailed.status, 503);
  assert.deepEqual(await scheduleFailed.json(), { error: "scheduling_failed" });

  // Reject wrong method, cross-origin, missing headers, oversized body, invalid/private/unsanitized URLs, extra keys, stale v2/denied consent, disabled/missing token, and untrusted worker IP.
  let blockedCalls = 0;
  const neverSchedule = () => { blockedCalls++; };
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, {}, "GET"), cfg, neverSchedule, now)).status, 405);
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, { Origin: "https://evil.test" }), cfg, neverSchedule, now)).status, 403);
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, { "Sec-Fetch-Site": "cross-site" }), cfg, neverSchedule, now)).status, 403);
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, { "X-Meta-PageView-Request": "" }), cfg, neverSchedule, now)).status, 415);
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, { "Content-Type": "text/plain" }), cfg, neverSchedule, now)).status, 415);
  assert.equal((await handleMetaPageViewRequest(makeReq("x".repeat(2100)), cfg, neverSchedule, now)).status, 413);
  assert.equal((await handleMetaPageViewRequest(makeReq(), { ...cfg, enabled: false }, neverSchedule, now)).status, 204);
  assert.equal((await handleMetaPageViewRequest(makeReq(), { enabled: true }, neverSchedule, now)).status, 204);
  const deniedHeaderCases: Record<string, string>[] = [
    { "X-Meta-Assessment-Notice": "meta-assessment.notice.v2" },
    { Cookie: "lilai_consent_v1=v2.010; lilai_google_consent=v3.010; lilai_meta_assessment=meta-assessment.notice.v2.v2.010" },
    { Cookie: "lilai_consent_v1=v2.100; lilai_google_consent=v3.100" },
    { Cookie: "" },
  ];
  for (const deniedHeaders of deniedHeaderCases) {
    assert.equal((await handleMetaPageViewRequest(makeReq(validBody, deniedHeaders), cfg, neverSchedule, now)).status, 403);
  }
  for (const badBody of [
    "{",
    { ...validBody, email: "qa@example.test" },
    { eventId: "not-a-uuid", pageLocation: validBody.pageLocation },
    { eventId: id, pageLocation: "https://evil.test/ireland-25-plus-8" },
    { eventId: id, pageLocation: "https://lilaiireland.com/wp-admin/" },
    { eventId: id, pageLocation: "https://lilaiireland.com/checkout/" },
    { eventId: id, pageLocation: "https://user:password@lilaiireland.com/consult" },
    { eventId: id, pageLocation: "https://lilaiireland.com/consult?token=secret" },
    { eventId: id, pageLocation: "https://lilaiireland.com/ireland-25-plus-8?fbclid=raw" },
    { eventId: id, pageLocation: "https://lilaiireland.com/ireland-25-plus-8?unknown=1" },
    { eventId: id, pageLocation: "https://lilaiireland.com/ireland-25-plus-8#secret" },
  ]) {
    assert.equal((await handleMetaPageViewRequest(makeReq(badBody), cfg, neverSchedule, now)).status, 400);
  }
  for (const query of [
    "s=Private+Search", "gclid=synthetic", "gbraid=synthetic", "wbraid=synthetic", "_gl=1*abc", "gtm_debug=x", "_dbg=x",
    "utm_source=google&utm_medium=paid_social", "utm_source=ig&utm_medium=free_text",
    "utm_source=ig&utm_medium=paid_social&utm_campaign=Free+Text",
    "utm_source=ig&utm_medium=paid_social&utm_content=120230987654321&utm_content=120230987654322",
    "utm_source=ig&utm_medium=paid_social&utm_id=120210123456789", "intent=custom",
  ]) {
    const pageLocation = "https://lilaiireland.com/language-school-signup/?" + query;
    assert.equal((await handleMetaPageViewRequest(makeReq({ eventId: id, pageLocation }), cfg, neverSchedule, now)).status, 400, query);
  }
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, { "CF-Worker": "1" }), cfg, neverSchedule, now)).status, 204);
  assert.equal((await handleMetaPageViewRequest(makeReq(validBody, { "CF-Connecting-IP": "" }), cfg, neverSchedule, now)).status, 204);
  assert.equal(blockedCalls, 0);
});
