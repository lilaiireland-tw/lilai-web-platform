import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";
import { DISCOVERY_CODES, DCARD_EXPOSURE_CODES } from "../../src/lib/discovery";
import { harness, source, payload, secret, id } from "./gas-harness";
import { proxyConsultation } from "../../src/lib/consult/proxy";

assert.ok(process.env.GAS_ACCEPTED_PATH, "Set GAS_ACCEPTED_PATH to the private PR77 accepted baseline");
const baseline = readFileSync(process.env.GAS_ACCEPTED_PATH, "utf8");
const plain = (value: unknown) => JSON.parse(JSON.stringify(value));

test("complete private candidate preserves PR85 core outside reviewed helper, Sheet JSON append and E2E policy check", () => {
  assert.ok(process.env.GAS_PR85_PATH);
  const previous = readFileSync(process.env.GAS_PR85_PATH!, "utf8").replace(/\r\n/g, "\n");
  assert.equal(createHash("sha256").update(readFileSync(process.env.GAS_PR85_PATH!)).digest("hex"), "4d8bc054b2ef21070f588e4912d4bd31e6859deeebed5f1e9ee287cae2e57d14");
  const marker = "// Non-secret support functions";
  const prefix = previous.slice(0, previous.indexOf(marker))
    .replace("      contactWithdrawnAt:'', marketingUnsubscribedAt:''", "      attributionHistory:data.attributionHistory ? JSON.stringify(data.attributionHistory) : '',\n      contactWithdrawnAt:'', marketingUnsubscribedAt:''")
    .replace("record.privacyNoticeVersion === 'agreement-reference.v1' && record.consentTextVersion === 'free-assessment-consent.v1'", "assessmentPolicyContract(record)")
    .replace("privacyNoticeVersion: 'agreement-reference.v1', consentTextVersion: 'free-assessment-consent.v1'", "privacyNoticeVersion: 'agreement-reference.v2.1', consentTextVersion: 'free-assessment-consent.v2'");
  const shared = readFileSync("scripts/gas/attribution-history.js", "utf8").replace(/\r\n/g, "\n");
  const helper = readFileSync("scripts/gas/assessment-compat.js", "utf8").replace(/\r\n/g, "\n");
  assert.ok(source.replace(/\r\n/g, "\n") === prefix + shared + helper, "only the reviewed exact append/helper diff is permitted; private source is never printed");
  const h = harness();
  assert.deepEqual(plain(vm.runInContext("ASSESSMENT_OPTIONS.discoveryChannels", h.ctx)), DISCOVERY_CODES);
  assert.deepEqual(plain(vm.runInContext("ASSESSMENT_OPTIONS.dcardExposure", h.ctx)), [...DCARD_EXPOSURE_CODES]);
});

test("actual complete GAS doPost -> Sheet JSON array -> Queue preserves every valid source and optional other", () => {
  const selections = [[], ["unknown"], ["instagram", "dcard", "google_ads"], ["google_ads", "line_community"],
    ...DISCOVERY_CODES.map(code => [code]), DISCOVERY_CODES.filter(code => code !== "unknown")];
  for (const discoveryChannels of selections) {
    const h = harness();
    const discoveryOther = discoveryChannels.includes("other") ? "x".repeat(200) : "";
    const ack = h.post({ ...payload, discoveryChannels, discoveryOther, _serverCredential: secret });
    assert.equal(ack.status, "ok"); assert.equal(ack.accepted, true);
    const expected = DISCOVERY_CODES.filter(code => discoveryChannels.includes(code));
    const sheet = h.sheets.get("填表資料")!;
    const row = sheet.rows.find(row => row[sheet.rows[0].indexOf("submissionId")] === id)!;
    assert.deepEqual(JSON.parse(row[sheet.rows[0].indexOf("discoveryChannels")]), expected);
    assert.equal(row[sheet.rows[0].indexOf("discoveryOther")], discoveryOther);
    assert.equal(row[sheet.rows[0].indexOf("dcardExposure")], "");
    const queued = JSON.parse(h.sheets.get("報告佇列")!.rows[1][4]);
    assert.deepEqual(queued.discoveryChannels, expected);
    assert.equal(queued.discoveryOther, discoveryOther); assert.equal(queued.dcardExposure, null);
  }
});

test("Proxy forwards new multiselect answers into the complete GAS and Sheet without loss", async () => {
  for (const discoveryChannels of [["instagram", "dcard", "google_ads"], ["google_ads", "line_community"]]) {
    const h = harness();
    const request = new Request("https://lilaiireland.com/api/consult/submissions", { method: "POST",
      headers: { Origin: "https://lilaiireland.com", "Content-Type": "application/json", "X-Consult-Request": "1" },
      body: JSON.stringify({ ...payload, discoveryChannels }) });
    const response = await proxyConsultation(request, false, "https://script.google.com/macros/s/LOCAL_ONLY/exec",
      async (_url, init) => Response.json(h.post(JSON.parse(String(init?.body)))), secret);
    assert.equal(response.status, 200);
    const sheet = h.sheets.get("填表資料")!;
    assert.deepEqual(JSON.parse(sheet.rows[2][sheet.rows[0].indexOf("discoveryChannels")]), DISCOVERY_CODES.filter(code => discoveryChannels.includes(code)));
  }
});

test("full GAS rejects duplicates, invalid codes, mixed unknown and invalid other before writes; formula text stays safe", () => {
  for (const changes of [{ discoveryChannels: ["dcard", "dcard"] }, { discoveryChannels: ["invalid"] },
    { discoveryChannels: ["unknown", "dcard"] }, { discoveryChannels: "google_ads" },
    { discoveryOther: "stale" }, { discoveryChannels: ["other"], discoveryOther: "x".repeat(201) }]) {
    const h = harness();
    const before = JSON.stringify([...h.sheets]);
    assert.throws(() => h.post({ ...payload, ...changes, _serverCredential: secret }));
    assert.equal(JSON.stringify([...h.sheets]), before);
  }
  for (const discoveryOther of ["", "=SUM(1)", "+SUM(1)", "@SUM(1)", "-SUM(1)", "  =SUM(1)"]) {
    const h = harness();
    h.post({ ...payload, discoveryChannels: ["other"], discoveryOther, _serverCredential: secret });
    const sheet = h.sheets.get("填表資料")!;
    const saved = sheet.rows[2][sheet.rows[0].indexOf("discoveryOther")];
    assert.equal(saved, discoveryOther ? "'" + discoveryOther.trim() : "");
  }
});

test("legacy payload/exposure and historical cells/header order survive; survey never changes assessment results", () => {
  const seed = (snapshot: string) => {
    const h = harness(true, snapshot);
    h.sheets.get("填表資料")!.rows = [["人工欄", "dcardExposure", "Email", "submissionId"],
      ["KEEP", "maybe_dcard", "legacy@example.test", "legacy-record"]];
    return h;
  };
  const before = seed(baseline), after = seed(source);
  before.props.CONSULT_APPROVED_POLICY_VERSION = "agreement-reference.v1";
  before.post({ ...payload, privacyNoticeVersion: "agreement-reference.v1", consentTextVersion: "free-assessment-consent.v1", _serverCredential: secret });
  after.post({ ...payload, discoveryChannels: ["instagram", "dcard", "google_ads"], _serverCredential: secret });
  assert.deepEqual(after.sheets.get("填表資料")!.rows[0].filter(key => before.sheets.get("填表資料")!.rows[0].includes(key)), before.sheets.get("填表資料")!.rows[0]);
  assert.deepEqual(after.sheets.get("填表資料")!.rows[1], ["KEEP", "maybe_dcard", "legacy@example.test", "legacy-record"]);
  assert.deepEqual(after.sheets.get("報告佇列")!.rows[0], before.sheets.get("報告佇列")!.rows[0]);
  const h = harness();
  const reference = h.ctx.prepareAssessmentData(payload);
  for (const dcardExposure of [null, ...DCARD_EXPOSURE_CODES]) {
    const data = h.ctx.prepareAssessmentData({ ...payload, discoveryChannels: ["google_ads", "line_community"], dcardExposure });
    assert.equal(data.dcardExposure, dcardExposure);
    for (const key of ["stage", "leadQuality", "routeResult", "stageName", "stageDescription", "nextSteps", "followUp"]) {
      assert.deepEqual(plain(data[key] ?? null), plain(reference[key] ?? null), key);
    }
  }
  const legacy: Record<string, unknown> = { ...payload, _serverCredential: secret };
  for (const key of ["contractVersion", "privacyNoticeVersion", "consentTextVersion", "consentSource", "submissionId", "contactConsent", "marketingConsent", "discoveryChannels", "discoveryOther", "dcardExposure"]) delete legacy[key];
  const old = harness(); assert.equal(old.post(legacy).accepted, true);
  const queued = JSON.parse(old.sheets.get("報告佇列")!.rows[1][4]);
  assert.equal(queued.discoveryChannels, null); assert.equal(queued.dcardExposure, null);
});
