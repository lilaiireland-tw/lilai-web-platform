import assert from "node:assert/strict";
import { test } from "node:test";
import { harness, payload, secret, id, pdf } from "./gas-harness";
import { proxyConsultation } from "../../src/lib/consult/proxy";
import { sanitizeAttribution } from "../../src/lib/analytics/attribution-schema";

const input = { utmSource: "google", utmMedium: "cpc", utmCampaign: "25plus8", utmContent: "ad", utmTerm: "ireland",
  gclid: "click", gbraid: "braid", wbraid: "web", landingPath: "/ireland-25-plus-8", sourceCapturedAt: new Date(Date.now() - 1000).toISOString() };

test("complete GAS stores a certified source beside self-reported Dcard; appends columns without moving historical data", () => {
  const h = harness();
  const sheet = h.sheets.get("填表資料")!;
  sheet.rows = [["人工欄", "Email", "submissionId"], ["=KEEP()", "legacy@example.test", "legacy-record"]];
  let expanded = false;
  sheet.getMaxColumns = () => 3;
  sheet.insertColumnsAfter = () => { expanded = true; };
  const tracking = sanitizeAttribution(input, "lilai_consent_v1=v2.111", { consentVersion: "v2", retentionMs: 86400000 });
  const ack = h.post({ ...payload, ...tracking, discoveryChannels: ["dcard", "google_ads"], _serverCredential: secret, receivedAt: "forged" });
  assert.equal(ack.accepted, true); assert.equal(ack.submissionId, id); assert.equal(expanded, true);
  assert.deepEqual(sheet.rows[0].slice(0, 3), ["人工欄", "Email", "submissionId"]);
  assert.deepEqual(sheet.rows[1], ["=KEEP()", "legacy@example.test", "legacy-record"]);
  const row = Object.fromEntries(sheet.rows[0].map((key, index) => [key, sheet.rows[2][index]]));
  for (const [key, value] of Object.entries(tracking)) assert.equal(row[key], value);
  assert.equal(row.formType, "free_assessment"); assert.notEqual(row.receivedAt, "forged");
  assert.deepEqual(JSON.parse(row.discoveryChannels), ["google_ads", "dcard"]);
  const queued = JSON.parse(h.sheets.get("報告佇列")!.rows[1][4]);
  assert.equal(queued.utmSource, "google"); assert.equal(queued.submissionId, id);
  assert.equal(queued._attributionVerified, undefined); assert.equal(queued._serverCredential, undefined);
  assert.equal(h.post({ ...payload, ...tracking, _serverCredential: secret }).jobId, ack.jobId);
  assert.equal(sheet.rows.length, 3);
  h.ctx.sendEmailToUser(queued, pdf);
  assert(!JSON.stringify(h.mails).includes("braid"));
  assert(!JSON.stringify(h.mails).includes("utmSource"));
});

test("proxy discards forged tracking claims under the pending policy, while legacy valid payload and malicious source values still ACK", async () => {
  for (const changes of [{}, input, { utmSource: "=IMPORTXML()", gclid: "a".repeat(2000), landingPath: "/consult?token=private", sourceCapturedAt: "invalid" }]) {
    const h = harness();
    const request = new Request("https://lilaiireland.com/api/consult/submissions", { method: "POST",
      headers: { Origin: "https://lilaiireland.com", "Content-Type": "application/json", "X-Consult-Request": "1", Cookie: "lilai_consent_v1=v2.111" },
      body: JSON.stringify({ ...payload, ...changes }) });
    const response = await proxyConsultation(request, false, "https://script.google.com/macros/s/LOCAL_ONLY/exec",
      async (_url, init) => Response.json(h.post(JSON.parse(String(init?.body)))), secret);
    assert.equal(response.status, 200);
    const sheet = h.sheets.get("填表資料")!;
    assert.equal(sheet.rows[2][sheet.rows[0].indexOf("utmSource")], "");
    assert.equal(sheet.rows[2][sheet.rows[0].indexOf("attributionStatus")], "not_authorized");
  }
  const h = harness();
  const data = h.ctx.assessmentInput({ ...payload, ...input, attributionStatus: "captured" });
  assert.equal(data.utmSource, null, "helper alone cannot certify tracking");
  assert.throws(() => h.post({ ...payload, ...input, _attributionVerified: true }));
});
