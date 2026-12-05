import assert from "node:assert/strict";
import { test } from "node:test";
import { harness, payload, secret, id, pdf } from "./gas-harness";
import { proxyConsultation } from "../../src/lib/consult/proxy";
import { APPROVED_ATTRIBUTION_POLICY, sanitizeAttribution } from "../../src/lib/analytics/attribution-schema";
import { createAttributionTracker } from "../../src/lib/analytics/attribution";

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
  for (const [key, value] of Object.entries(tracking)) assert.equal(row[key], key === "attributionHistory" ? JSON.stringify(value) : value);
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

test("proxy discards forged tracking claims without the release marker, while legacy valid payload and malicious source values still ACK", async () => {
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

test("Proxy and complete GAS Sheet preserve Unicode, spaces and ordinary UTM", async () => {
  const store = new Map<string,string>();
  const tracker = createAttributionTracker({ storage: { getItem:key=>store.get(key)??null,setItem:(key,value)=>{store.set(key,value);},removeItem:key=>{store.delete(key);} },
    now:()=>Date.now()-1000,consent:()=>({version:"v2",analytics:true,advertising:true}) }, {consentVersion:"v2",retentionMs:180*86400000,enabled:true});
  tracker.capture(new URL("https://lilaiireland.com/ireland-25-plus-8?utm_source=google&utm_medium=cpc&utm_campaign=%E4%B8%AD%E6%96%87%20Sale&utm_content=Winter%20Offer"));
  const tracking = { attributionHistory: tracker.snapshot().history };
  const h = harness(); let forwarded: Record<string,unknown> = {};
  const request = new Request("https://lilaiireland.com/api/consult/submissions", { method: "POST",
    headers: { Origin:"https://lilaiireland.com", "Content-Type":"application/json", "X-Consult-Request":"1", Cookie:"lilai_consent_v1=v2.111" },
    body: JSON.stringify({ ...payload, ...tracking }) });
  const enabled = APPROVED_ATTRIBUTION_POLICY.enabled;
  APPROVED_ATTRIBUTION_POLICY.enabled = true;
  let response: Response;
  try { response = await proxyConsultation(request, false, "https://script.google.com/macros/s/LOCAL_ONLY/exec",
    async (_url, init) => { forwarded = JSON.parse(String(init?.body)); return Response.json(h.post(forwarded)); }, secret); }
  finally { APPROVED_ATTRIBUTION_POLICY.enabled = enabled; }
  assert.equal(response.status, 200);
  const sheet = [...h.sheets.values()].find(sheet=>sheet.rows[0]?.includes("submissionId"))!;
  const row = Object.fromEntries(sheet.rows[0].map((key,index)=>[key,sheet.rows[2][index]]));
  for (const [field,value] of Object.entries({utmSource:"google",utmMedium:"cpc",utmCampaign:"中文 Sale",utmContent:"Winter Offer"})) {
    assert.equal(forwarded[field],value); assert.equal(row[field],value);
  }
  assert.equal(JSON.parse(row.attributionHistory).touches[0].utm_campaign,"中文 Sale");
});

test("full GAS preserves multichannel history and new/old consent evidence for all opt-ins; no raw IDs reach Email/PDF", () => {
  const store = new Map<string,string>(); let now = Date.now() - 10000;
  const tracker = createAttributionTracker({ storage: { getItem:key=>store.get(key)??null,setItem:(key,value)=>{store.set(key,value);},removeItem:key=>{store.delete(key);} },
    now:()=>now,consent:()=>({version:"v2",analytics:true,advertising:true}) }, {consentVersion:"v2",retentionMs:180*86400000,enabled:true});
  for (const source of ["google","dcard","instagram","line"]) { tracker.capture(new URL(`https://lilaiireland.com/?utm_source=${source}&gclid=RAW_PRIVATE_${source}`)); now++; }
  const snapshot = tracker.snapshot();
  const tracking = sanitizeAttribution({ attributionHistory:snapshot.history }, "lilai_consent_v1=v2.111", {consentVersion:"v2",retentionMs:180*86400000,enabled:true});
  for (const contactConsent of [false,true]) for (const marketingConsent of [false,true]) {
    for (const version of ["new", "old-verified", "old-unverified"]) {
      const h=harness();
      if(version==="old-verified") {
        h.props.CONSULT_LEGACY_APPROVED_POLICY_VERSION="agreement-reference.v1";
        h.props.CONSULT_LEGACY_POLICY_EVIDENCE="controlled-fixture-review";
      }
      const contract = version==="new" ? {} : {privacyNoticeVersion:"agreement-reference.v1",consentTextVersion:"free-assessment-consent.v1"};
      const ack=h.post({...payload,...contract,...tracking,contactConsent,marketingConsent,_serverCredential:secret});
      assert.equal(ack.accepted,true);
      const sheet=h.sheets.get("填表資料")!;
      const row=Object.fromEntries(sheet.rows[0].map((key,index)=>[key,sheet.rows[2][index]]));
      const history=JSON.parse(row.attributionHistory);
      assert.equal(history.touches.length,4); assert.equal(history.touches[0].utm_source,"google"); assert.equal(row.utmSource,"line");
      const queued=JSON.parse(h.sheets.get("報告佇列")!.rows[1][4]);
      assert.equal(h.ctx.assessmentConsent(queued,"contact"),contactConsent&&version!=="old-unverified");
      assert.equal(h.ctx.assessmentConsent(queued,"marketing"),marketingConsent&&version!=="old-unverified");
      assert.equal(h.ctx.processAssessmentQueue(),true);
      assert(!JSON.stringify(h.mails).includes("RAW_PRIVATE"));
      if(contactConsent&&version!=="old-unverified") h.ctx.withdrawAssessmentConsent(id,"contact");
      assert.equal(h.ctx.assessmentConsent(queued,"contact"),false);
    }
  }
  for(const changes of [{privacyNoticeVersion:"unknown"},{consentTextVersion:"free-assessment-consent.v1"}]) {
    const h=harness(); assert.throws(()=>h.post({...payload,...changes,_serverCredential:secret}));
  }
});
