import assert from "node:assert/strict";
import test from "node:test";
import { createSignupTestBackend } from "./fixture.ts";
import { renderInternalNotificationEmail } from "../../worker/signup/email/templates/internal-notification.ts";
import { mapApplicationToStudentEmailData } from "../../worker/signup/email/application-email-mapper.ts";
import { applicationSourceFields } from "../../worker/signup/shared/application-source.ts";

const direct = {
  serviceType: "direct_application", chineseName: "Synthetic", email: "same@example.invalid", phone: "0900000000",
  currentLocation: "Taiwan", preferredCity: "Dublin", preferredSchool: "ISI Dublin", courseType: "25+8",
  expectedStartMonth: "2027-01", courseDuration: "25", classSchedule: "AM", accommodationNeeded: "不需要",
  budgetRange: "200000", decisionStage: "ready", agreements: { terms: true, isic: true }, turnstileToken: "local-fixture-token",
};

test("existing Signup API persists each intent's full answer and cookie-approved source; retry keeps its original row and jobs", async () => {
  const { mf, db, state } = await createSignupTestBackend({ attributionPolicy: { consentVersion: "v2", retentionMs: 86400000 } });
  const worker = await mf.getWorker();
  const time = new Date(Date.now() - 1000).toISOString();
  const tracking = { utmSource: "google", utmMedium: "cpc", utmCampaign: "25plus8", utmContent: "ad", utmTerm: "ireland",
    gclid: "click", gbraid: "RAW_BRAID_FIXTURE", wbraid: "RAW_WEB_FIXTURE", landingPageUrl: "https://lilaiireland.com/ireland-25-plus-8?email=private#token", sourceCapturedAt: time };
  const history = {version:"attribution.v2",truncated:false,consent:{version:"v2",policyVersion:"agreement-reference.v2.1",analytics:true,advertising:true},
    touches:["google","dcard","instagram","line"].map((source,index)=>({touch_id:`synthetic_${index}`,utm_source:source,utm_medium:"cpc",utm_campaign:index===3?"中文 Sale":"25plus8",utm_content:index===3?"Winter Offer":"ad",utm_term:"ireland",gclid:`RAW_ID_${index}`,gbraid:null,wbraid:null,click_signals:["gclid"],landing_path:"/ireland-25-plus-8",source_captured_at:new Date(Date.parse(time)-3+index).toISOString()}))};
  const post = (body, id, cookie = "lilai_consent_v1=v2.111") => mf.dispatchFetch("http://localhost/language-school-signup/api/applications", {
    method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": id, Cookie: cookie }, body: JSON.stringify(body),
  });
  try {
    const ids = [crypto.randomUUID(), crypto.randomUUID()];
    for (const [index, serviceType] of ["direct_application", "consultation"].entries()) {
      const body = { ...direct, ...tracking, attributionHistory:history, serviceType, consultationGoal: "compare", discoveryChannels: ["dcard", "google_ads", "other", "line_community"], discoveryOther: "=SUM(1)<script>" };
      const response = await post(body, ids[index]);
      assert.equal(response.status, 201);
      const ack = await response.json();
      const row = await db.prepare("SELECT * FROM applications WHERE id = ?1").bind(ids[index]).first();
      assert.equal(row.reference_code, ack.submissionId); assert.equal(row.service_type, serviceType);
      assert.equal(row.email, direct.email); assert.equal(row.discovery_source, "");
      assert.deepEqual(JSON.parse(row.discovery_channels_json), ["google_ads", "dcard", "line_community", "other"]);
      assert.equal(row.discovery_other, body.discoveryOther); assert.equal(row.attribution_status, "captured");
      assert.equal(row.utm_source, "line"); assert.equal(row.utm_medium, "cpc"); assert.equal(row.utm_campaign, "中文 Sale"); assert.equal(row.utm_content, "Winter Offer"); assert.equal(row.gbraid, ""); assert.equal(row.wbraid, "");
      assert.deepEqual(JSON.parse(row.attribution_history_json).touches.map(t=>t.utm_source),["google","dcard","instagram","line"]);
      assert.equal(row.source_captured_at, time); assert.equal(row.landing_page_url, "https://lilaiireland.com/ireland-25-plus-8");
      assert.match(row.created_at, /^\d{4}-\d{2}-\d{2}T.*Z$/);
      assert.equal((await post({ ...body, utmSource: "new" }, ids[index], "lilai_consent_v1=v2.000")).status, 200);
      assert.equal((await db.prepare("SELECT utm_source FROM applications WHERE id = ?1").bind(ids[index]).first()).utm_source, "line");
      const queue = await worker.queue("signup-test", [{ id: crypto.randomUUID(), timestamp: new Date(), attempts: 1, body: { applicationId: ids[index] } }]);
      assert.equal(queue.outcome, "ok");
      assert(!JSON.stringify(state.notionBodies).includes("RAW_ID_"));
      const notion = state.notionBodies[index];
      assert.deepEqual(Object.keys(notion.properties), ["Name", "Submission ID", "Service Type", "Email", "Phone", "Submitted At"]);
      const content = JSON.stringify(notion.children);
      for (const value of ["Dcard", "Google 廣告", "LINE 社群", "=SUM(1)<script>", row.reference_code, serviceType, time]) assert(content.includes(value));
      const internal = renderInternalNotificationEmail(row);
      assert(internal.text.includes("Dcard")); assert(internal.html.includes("&lt;script&gt;")); assert(!internal.html.includes("<script>"));
      const student = JSON.stringify(mapApplicationToStudentEmailData(row));
      assert(!student.includes("RAW_BRAID_FIXTURE")); assert(!student.includes("SUM(1)")); assert(!student.includes("utm"));
    }
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM applications").first()).n, 2);
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM integration_jobs").first()).n, 6);
    assert.equal(state.gmailSends, 4); assert.equal(state.notionCreates, 2);
    const listing = await mf.dispatchFetch("http://localhost/api/admin/applications?q=same%40example.invalid", { headers: { Authorization: "Bearer local-admin-fixture" } });
    const exported = await listing.json();
    assert.equal(exported.total, 2);
    assert.deepEqual(new Set(exported.applications.map(row => row.service_type)), new Set(["direct_application", "consultation"]));
    assert(exported.applications.every(row => JSON.parse(row.discovery_channels_json).includes("dcard")));
    for (const raw of state.emailBodies) {
      const mime = Buffer.from(JSON.parse(raw).raw, "base64url").toString("utf8");
      const part = /Content-Type: text\/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n([^\r]+)/.exec(mime);
      assert(part);
      const text = Buffer.from(part[1], "base64").toString("utf8");
      if (mime.includes(`To: ${direct.email}\r\n`)) {
        assert(!text.includes("RAW_BRAID_FIXTURE")); assert(!text.includes("SUM(1)"));
      } else {
        assert(text.includes("Dcard")); assert(!text.includes("RAW_BRAID_FIXTURE")); assert(!text.includes("RAW_ID_")); assert(text.includes("SUM(1)"));
      }
    }
    const legacy = { ...direct, discoverySource: "old-single-source" };
    for (const [changes, cookie, expected] of [
      [{}, "", "not_authorized"], [{}, "lilai_consent_v1=v1.111", "not_authorized"],
      [{}, "lilai_consent_v1=v2.000", "not_authorized"],
      [{ utmSource: "=INJECT()", gclid: "a".repeat(257), landingPageUrl: "https://evil.test/token" }, "lilai_consent_v1=v2.111", "unconfirmed"],
      [{ ...tracking, sourceCapturedAt: "invalid" }, "lilai_consent_v1=v2.111", "unconfirmed"],
    ]) {
      const id = crypto.randomUUID();
      assert.equal((await post({ ...legacy, ...changes }, id, cookie)).status, 201);
      const row = await db.prepare("SELECT * FROM applications WHERE id = ?1").bind(id).first();
      assert.equal(row.discovery_source, "old-single-source"); assert.equal(row.discovery_channels_json, null);
      assert.equal(row.attribution_status, expected); assert.equal(row.utm_source, ""); assert.equal(row.gclid, "");
    }
    for (const discoveryChannels of [["dcard", "dcard"], ["unknown", "dcard"], ["invalid"], "dcard"]) {
      assert.equal((await post({ ...direct, discoveryChannels }, crypto.randomUUID())).status, 422);
    }
    assert.equal((await post({ ...direct, discoveryChannels: ["other"], discoveryOther: "x".repeat(201) }, crypto.randomUUID())).status, 422);
    for (const channels of [[], ["unknown"]]) {
      const id = crypto.randomUUID();
      assert.equal((await post({ ...direct, discoveryChannels: channels }, id)).status, 201);
      const row = await db.prepare("SELECT * FROM applications WHERE id = ?1").bind(id).first();
      assert.deepEqual(JSON.parse(row.discovery_channels_json), channels);
      assert.equal(applicationSourceFields(row).find(([key]) => key === "認識管道")[1], channels.length ? "不確定／沒有印象" : "未答");
    }
    assert.deepEqual(state.unexpected, []);
  } finally { await mf.dispose(); }
});
