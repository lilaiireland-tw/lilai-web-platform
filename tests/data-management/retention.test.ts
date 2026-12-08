import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "../../scripts/marketing-report/model";
import { fixture, first, second, third } from "../marketing-report/fixtures";

const day = 86400000;

test("synthetic calendar worksheet: Taipei dates, twelve calendar months and leap/month boundaries", () => {
  // Test-only arithmetic checks the manually documented worksheet, not a cleanup service.
  const cases = [
    ["2024-02-28T16:00:00.000Z", "2025-02-28"],
    ["2025-01-30T16:00:00.000Z", "2026-01-31"],
    ["2025-12-31T16:00:00.000Z", "2027-01-01"],
    ["2023-03-01T04:00:00.000Z", "2024-03-01"],
  ];
  for (const [receivedAt, expected] of cases) {
    const local = new Date(Date.parse(receivedAt) + 8 * 3600000);
    const year = local.getUTCFullYear() + 1, month = local.getUTCMonth();
    const date = Math.min(local.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
    assert.equal(new Date(Date.UTC(year, month, date)).toISOString().slice(0, 10), expected);
  }
  assert.notEqual(new Date(Date.parse("2023-03-01T04:00:00.000Z") + 365 * day).toISOString().slice(0, 10), "2024-03-01");
  assert.equal(new Date("2026-01-31T00:00:00+08:00").toISOString(), "2026-01-30T16:00:00.000Z");
});

test("synthetic raw-ID worksheet: exact ninety-day boundary is independent of receipt/copy date", () => {
  const captured = Date.parse("2026-10-01T00:00:00.000Z");
  const due = Date.parse("2026-12-30T00:00:00.000Z");
  assert.equal(due - captured, 90 * day);
  assert.ok(due - 1 - captured < 90 * day);
  assert.ok(due - captured >= 90 * day);
  assert.equal(new Date(Date.parse(third.source_captured_at) + 90 * day).toISOString(), "2027-01-19T00:00:00.000Z");
  // A later form snapshot must not reset the original observation's deadline.
  assert.notEqual(new Date(Date.parse("2026-10-30T00:00:00.000Z") + 90 * day).toISOString(), new Date(due).toISOString());
});

test("manually prepared synthetic raw-free snapshots preserve the complete #68 report", () => {
  const before = fixture();
  before.query.asOf = "2027-01-31T00:00:00.000Z";
  before.suppression!.checkedAt = before.query.asOf;
  // Cover ads-only classification as well as tagged First/Last and legacy scalar.
  const adsOnly = { ...third, touch_id: "ads_only", utm_source: null, utm_medium: null,
    utm_campaign: null, utm_content: null, utm_term: null, gbraid: "synthetic_braid", wbraid: "synthetic_wbraid" };
  adsOnly.click_signals = ["gclid", "gbraid", "wbraid"];
  const row = before.assessmentRows[1];
  const history = JSON.parse(String(row.attributionHistory));
  history.touches.push(adsOnly);
  row.attributionHistory = JSON.stringify(history);
  row.gclid = third.gclid;
  row.gbraid = "synthetic_braid";
  row.wbraid = "synthetic_wbraid";
  row.sourceCapturedAt = third.source_captured_at;
  before.assessmentRows[2].gclid = "synthetic_legacy_raw";

  // Explicit manual after-values, only in memory. There is no file/store cleanup function.
  const after = structuredClone(before);
  const clearedFirst = { ...first, gclid: null };
  const clearedSecond = { ...second, gclid: null };
  const clearedThird = { ...third, gclid: null };
  const clearedAdsOnly = { ...adsOnly, gclid: null, gbraid: null, wbraid: null };
  const firstEnvelope = JSON.parse(String(after.assessmentRows[0].attributionHistory));
  firstEnvelope.touches = [clearedFirst, clearedSecond];
  after.assessmentRows[0].attributionHistory = JSON.stringify(firstEnvelope);
  const laterEnvelope = JSON.parse(String(after.assessmentRows[1].attributionHistory));
  laterEnvelope.touches = [clearedFirst, clearedSecond, clearedThird, clearedAdsOnly];
  Object.assign(after.assessmentRows[1], { gclid: null, gbraid: null, wbraid: null, attributionHistory: JSON.stringify(laterEnvelope) });
  after.assessmentRows[2].gclid = null;
  const application = after.signupPages[0].applications[0];
  const signupEnvelope = JSON.parse(String(application.attribution_history_json));
  signupEnvelope.touches = [clearedFirst, clearedSecond, clearedThird];
  application.attribution_history_json = JSON.stringify(signupEnvelope);
  const original = JSON.stringify(before);
  assert.doesNotMatch(JSON.stringify(after), /synthetic_raw_click_DO_NOT_EXPORT|synthetic_braid|synthetic_wbraid|synthetic_legacy_raw/);
  const report = buildReport(before);
  assert.deepEqual(buildReport(after), report);
  assert.ok(report.summary.channels.some(c => c.channel === "google_ads_signal" && c.touches === 1));
  assert.equal(report.summary.submissions, 7);
  assert.equal(JSON.stringify(before), original);
});

test("unknown historical dates remain undated; no calendar date or authorization is invented", () => {
  const input = fixture();
  delete input.assessmentRows[2].receivedAt;
  input.assessmentRows[2]["時間"] = "01/02/25";
  input.query.cohort = "undated";
  const report = buildReport(input);
  assert.equal(report.submissions.length, 1);
  assert.equal(report.submissions[0].submittedAt, null);
  assert.equal(report.customers[0].firstSubmittedAt, null);
  assert.equal(report.customers[0].marketing, "unknown");
  assert.equal(report.summary.legacyChannels[0].channel, "legacy_campaign");
  assert.equal(report.dcard.length, 1);
});

test("restore rehearsal: current suppression defeats an old granted export and resubmission", () => {
  const restored = fixture();
  assert.ok(buildReport(restored).marketingCandidates.some(c => c.email === "alpha@example.test"));
  restored.suppression!.contactEmails = ["alpha@example.test"];
  restored.suppression!.marketingEmails = ["alpha@example.test"];
  const report = buildReport(restored);
  assert.ok(!report.marketingCandidates.some(c => c.email === "alpha@example.test"));
  assert.ok(!report.contactCandidates.some(c => c.email === "alpha@example.test"));
  assert.equal(report.customers.find(c => c.customer === "email:alpha@example.test")?.marketing, "withdrawn");
  restored.suppression!.complete = false;
  assert.deepEqual(buildReport(restored).marketingCandidates, []);
});
