import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { buildReport, STAGES } from "../../scripts/marketing-report/model";
import { csv, run } from "../../scripts/marketing-report";
import { fixture, first, second, third } from "./fixtures";
import { assessmentCsv } from "../../scripts/marketing-report/sheet-csv";

test("three forms, repeated customers, first/last/history, shared touch dedup and Dcard cross analysis", () => {
  const report = buildReport(fixture());
  assert.equal(report.summary.submissions, 7);
  assert.equal(report.summary.customers, 5);
  assert.deepEqual(report.summary.byFormType.map(x => [x.submissions, x.customers]), [[5, 4], [1, 1], [1, 1]]);
  assert.equal(report.touches.length, 3);
  assert.deepEqual(report.summary.channels.map(x => [x.channel, x.touches, x.customers, x.first, x.last, x.assisted]),
    [["dcard", 1, 1, 0, 0, 1], ["google", 1, 1, 1, 0, 1], ["instagram", 1, 1, 0, 1, 0]]);
  const a = report.customers.find(c => c.customer === "email:alpha@example.test")!;
  assert.equal(a.firstSubmittedAt, "2026-10-10T00:00:00.000Z");
  assert.equal(a.lastSubmittedAt, "2026-10-30T00:00:00.000Z");
  assert.equal(a.firstObservedAt, "2026-10-01T00:00:00.000Z");
  assert.equal(a.currentStatus, "enrolled");
  assert.equal(a.touchToFirstSubmissionDays, 9);
  assert.equal(a.truncated, true);
  assert.equal(report.summary.validRespondents, 2);
  assert.equal(report.summary.discovery.find(x => x.code === "dcard")!.shareOfValidRespondents, 1);
  assert.equal(report.summary.overlap.find(x => x.a === "instagram" && x.b === "dcard")!.customers, 1);
  assert.equal(report.dcard.length, 2);
  assert.deepEqual(report.dcard.find(c => c.customer.includes("alpha"))!.actualChannels.sort(), ["dcard", "google", "instagram"]);
  assert.deepEqual(report.dcard.find(c => c.customer.includes("legacy"))!.actualChannels, []);
  assert.equal(report.submissions.find(s => s.id === "C1")!.legacyLast!.utm_source, "legacy_campaign");
});

test("source/date/form/consent filters keep global identity dates and suppression history", () => {
  const input = fixture();
  Object.assign(input.query, { formTypes: ["direct_application"], mode: "first", touch: { utm_source: "google", utm_medium: "paid", utm_campaign: "autumn", utm_content: "article", utm_term: "language school", landing_path: "/consult" },
    touchFrom: "2026-10-01T00:00:00.000Z", touchUntil: "2026-10-02T00:00:00.000Z", contact: "granted" });
  const report = buildReport(input);
  assert.equal(report.summary.submissions, 1);
  assert.equal(report.customers[0].firstSubmittedAt, "2026-10-10T00:00:00.000Z");
  assert.equal(report.summary.costs[0].cpl, null);
  input.query.mode = "last";
  assert.equal(buildReport(input).summary.submissions, 0);
  input.query.mode = "assisted";
  assert.equal(buildReport(input).summary.submissions, 1);
  input.query.discovery = "dcard";
  assert.equal(buildReport(input).summary.submissions, 0);
});

test("cohort separates repeat submissions from new customers, unknown times and no Direct inference", () => {
  const input = fixture();
  input.query.from = "2026-10-20T00:00:00.000Z";
  input.costs = [];
  assert.equal(buildReport(input).summary.customers, 1);
  input.query.cohort = "submissions";
  assert.equal(buildReport(input).summary.customers, 2);
  input.assessmentRows[0].receivedAt = "unavailable";
  const report = buildReport(input);
  assert.equal(report.summary.excludedUnknownSubmissionDates, 1);
  assert.ok(!JSON.stringify(report.summary.channels).includes("Direct"));
  assert.equal(report.summary.costDataStatus, "insufficient_data");
});

test("known milestones, unknown denominators, cycles and first/last cost models", () => {
  const report = buildReport(fixture());
  for (const stage of report.summary.funnel) { assert.equal(stage.reached, 1); assert.equal(stage.unknown, 3); assert.equal(stage.rate, null); }
  assert.equal(report.summary.funnel.find(s => s.stage === "deposit_paid")!.cycle.meanDays, 22);
  assert.equal(report.summary.funnel.find(s => s.stage === "won")!.cycle.meanDays, 31);
  assert.equal(report.summary.submissionToConsultation.meanDays, 18);
  assert.equal(report.summary.submissionToConsultation.missing, 4);
  assert.equal(report.summary.costs[0].cpl, 100);
  assert.equal(report.summary.costs[0].cpql, 100);
  assert.equal(report.summary.costs[0].cac, 120);
  assert.equal(report.summary.costs[1].cpl, null);
  const input = fixture();
  for (const s of input.assessmentRows) input.operations!.push({ submissionKey: `assessment:${s.submissionId}`, observedAt: input.query.asOf, evidenceRef: "synthetic-confirmed", stages: Object.fromEntries(STAGES.map(s => [s, { reached: false }])) });
  input.operations = input.operations!.filter((op, i, ops) => ops.findLastIndex(x => x.submissionKey === op.submissionKey) === i);
  const complete = buildReport(input);
  // Signup B still has no stage history: zeros cannot replace its unknown status.
  assert.equal(complete.summary.funnel[0].unknown, 1);
  input.costs![0].adSpend = 0;
  assert.equal(buildReport(input).summary.costs[0].cpl, 0);
  input.costs![0].adSpend = null;
  assert.equal(buildReport(input).summary.costs[0].cpl, null);
});

test("withdrawal wins across all submissions, filters cannot revive it, external suppression wins", () => {
  const input = fixture();
  input.assessmentRows[0].marketingConsentState = "withdrawn";
  input.assessmentRows[0].contactWithdrawnAt = "2026-10-11T00:00:00.000Z";
  input.query.formTypes = ["direct_application"];
  const report = buildReport(input);
  assert.equal(report.customers[0].marketing, "withdrawn");
  assert.equal(report.customers[0].contact, "withdrawn");
  assert.deepEqual(report.marketingCandidates, []);
  assert.deepEqual(report.contactCandidates, []);
  input.query.marketing = "granted";
  assert.equal(buildReport(input).summary.customers, 0);
  const external = fixture();
  external.suppression.marketingEmails = ["ALPHA@example.test"];
  assert.equal(buildReport(external).customers.find(c => c.customer.includes("alpha"))!.marketing, "withdrawn");
  const future = fixture();
  future.assessmentRows[1].receivedAt = "2027-01-01T00:00:00.000Z";
  future.assessmentRows[1].marketingConsentState = "withdrawn";
  assert.equal(buildReport(future).customers.find(c => c.customer.includes("alpha"))!.marketing, "withdrawn");
  assert.equal(buildReport(future).summary.exportReady, false);
});

test("evidence rules, independent preferences, no resurrection, incomplete/stale suppression blocks export", () => {
  const input = fixture();
  const granted = buildReport(input);
  assert.deepEqual(granted.marketingCandidates, [{ email: "alpha@example.test", submissionId: "A2" }]);
  input.assessmentRows[1].marketingConsent = false; input.assessmentRows[1].marketingConsentState = "declined";
  assert.equal(buildReport(input).customers.find(c => c.customer.includes("alpha"))!.marketing, "declined");
  assert.equal(buildReport(input).contactCandidates.length, 1);
  input.suppression.complete = false;
  assert.deepEqual(buildReport(input).contactCandidates, []);
  input.suppression.complete = true; input.suppression.checkedAt = "2026-12-05T00:00:00.000Z";
  assert.deepEqual(buildReport(input).contactCandidates, []);
  input.approvedPolicies = [];
  assert.ok(buildReport(input).customers.every(c => c.marketing === "unknown"));
  const legacy = fixture();
  legacy.assessmentRows[0].importId = legacy.assessmentRows[0].submissionId;
  delete legacy.assessmentRows[0].submissionId;
  legacy.assessmentRows[1].marketingConsent = false; legacy.assessmentRows[1].marketingConsentState = "declined";
  assert.equal(buildReport(legacy).marketingCandidates.length, 0);
  legacy.assessmentRows[0].marketingConsentState = "withdrawn";
  legacy.assessmentRows[1].marketingConsent = true; legacy.assessmentRows[1].marketingConsentState = "granted";
  assert.equal(buildReport(legacy).customers.find(c => c.customer.includes("alpha"))!.marketing, "withdrawn");
});

test("legacy policy evidence is compatible without fabricating independent Signup authorization", () => {
  const input = fixture();
  for (const row of input.assessmentRows.slice(0, 2)) { row.privacyNoticeVersion = "agreement-reference.v1"; row.consentTextVersion = "free-assessment-consent.v1"; }
  assert.equal(buildReport(input).marketingCandidates.length, 0);
  input.approvedPolicies.push({ privacyNoticeVersion: "agreement-reference.v1", consentTextVersion: "free-assessment-consent.v1", evidenceRef: "synthetic-original-approval" });
  assert.equal(buildReport(input).marketingCandidates.length, 1);
  assert.equal(buildReport(input).customers.find(c => c.customer.includes("beta"))!.marketing, "unknown");
  input.signupPages[0].applications[1].discovery_source = "Google 搜尋";
  assert.deepEqual(buildReport(input).submissions.find(s => s.id === "ST-SYNTHETIC-B")!.discovery, ["google_website"]);
});

test("verified identity only, no email aliases/names/touch IDs used for person matching", () => {
  const input = fixture();
  input.signupPages[0].applications[1].email = "alpha+other@example.test";
  input.signupPages[0].applications[1].attribution_history_json = input.assessmentRows[0].attributionHistory;
  assert.equal(buildReport(input).summary.customers, 5);
  assert.equal(buildReport(input).touches.length, 5);
  input.identityLinks = [{ email: "alpha@example.test", studentId: "student-1", evidenceRef: "synthetic-verified" }, { email: "alpha+other@example.test", studentId: "student-1", evidenceRef: "synthetic-verified" }];
  assert.equal(buildReport(input).summary.customers, 4);
  input.identityLinks.push({ email: "alpha@example.test", studentId: "different-student", evidenceRef: "synthetic-conflict" });
  assert.throws(() => buildReport(input), /Conflicting student/);
});

test("invalid/denied/expired-at-receipt history is unknown; archive age never resets browser windows", () => {
  const input = fixture();
  const history = JSON.parse(String(input.assessmentRows[0].attributionHistory));
  history.touches = [{ ...first, source_captured_at: null }, { ...second, source_captured_at: "2025-01-01T00:00:00.000Z" }];
  input.assessmentRows[0].attributionHistory = JSON.stringify(history);
  assert.equal(buildReport(input).submissions.find(s => s.id === "A1")!.historyKind, "invalid_or_filtered");
  history.consent.analytics = false; history.consent.advertising = false; history.touches = [first, second, third];
  input.assessmentRows[0].attributionHistory = JSON.stringify(history);
  assert.deepEqual(buildReport(input).submissions.find(s => s.id === "A1")!.touches, []);
  input.query.asOf = "2027-06-01T00:00:00.000Z";
  assert.equal(buildReport(input).touches.length, 3);
});

test("trust boundaries reject incomplete pagination, conflicting submissions, bad dates/costs", () => {
  const input = fixture(); input.signupPages[0].total = 3;
  assert.throws(() => buildReport(input), /Incomplete admin/);
  const duplicate = fixture(); duplicate.assessmentRows.push({ ...duplicate.assessmentRows[0], Email: "other@example.test" });
  assert.throws(() => buildReport(duplicate), /Conflicting duplicate/);
  const exact = fixture(); exact.assessmentRows.push({ ...exact.assessmentRows[0] }); assert.equal(buildReport(exact).summary.submissions, 7);
  const date = fixture(); date.operations![0].stages!.won!.at = "2026-02-30T00:00:00.000Z";
  assert.throws(() => buildReport(date), /Invalid stage date/);
  const costs = fixture(); costs.costs![0].adSpend = -1; assert.throws(() => buildReport(costs), /Invalid cost/);
});

test("allowlisted JSON/CSV contain no raw Click ID, secrets, names or extra questionnaire fields", () => {
  const input = fixture(); input.assessmentRows[0].gclid = "raw-forbidden";
  const report = buildReport(input), serialized = JSON.stringify(report);
  for (const forbidden of ["synthetic_raw_click", "synthetic-secret", "SYNTHETIC DO NOT EXPORT", "raw-forbidden", '"gclid":']) assert.ok(!serialized.includes(forbidden));
  assert.match(csv([{ cell: "  =HYPERLINK(\"bad\")", another: "+CMD", plain: "safe,quoted\"" }]), /'  =HYPERLINK/);
  assert.match(csv([{ email: "@formula" }]), /'@formula/);
  assert.match(csv([{ formula: "\t-1+2" }]), /'\t-1\+2/);
  assert.equal(report.customers.find(c => c.customer.includes("beta"))!.stages.deposit_paid.reached, null);
});

test("CLI refuses outside backups and overwrites; produces private CSV/JSON without changing input", async () => {
  mkdirSync("backups", { recursive: true });
  const root = mkdtempSync(resolve("backups", "issue68-test-"));
  const inputPath = resolve(root, "input.json"), output = resolve(root, "output");
  const { writeFileSync } = await import("node:fs");
  const original = JSON.stringify(fixture()); writeFileSync(inputPath, original);
  try {
    run(inputPath, output);
    assert.ok(existsSync(resolve(output, "touches.csv")));
    assert.equal(JSON.parse(readFileSync(resolve(output, "report.json"), "utf8")).summary.submissions, 7);
    assert.equal(readFileSync(inputPath, "utf8"), original);
    const data = fixture();
    writeFileSync(resolve(root, "assessment.csv"), csv(data.assessmentRows));
    writeFileSync(resolve(root, "page.json"), JSON.stringify(data.signupPages[0]));
    const { assessmentRows, signupPages, ...config } = data;
    assert.equal(assessmentRows.length + signupPages[0].applications.length, 7);
    const fileConfig = resolve(root, "config.json"), fileOutput = resolve(root, "from-files");
    writeFileSync(fileConfig, JSON.stringify({ ...config, assessmentCsvPath: "assessment.csv", signupPagePaths: ["page.json"] }));
    run(fileConfig, fileOutput);
    const fileReport = JSON.parse(readFileSync(resolve(fileOutput, "report.json"), "utf8"));
    assert.deepEqual(fileReport.summary, buildReport(data).summary);
    assert.ok(readFileSync(resolve(fileOutput, "submissions.csv"), "utf8").includes('"first_utm_source"'));
    assert.ok(!readFileSync(resolve(fileOutput, "report.json"), "utf8").includes("synthetic_raw_click"));
    assert.equal(readdirSync(fileOutput).filter(name => name.endsWith(".csv")).length, 11);
    const undatedConfig = fixture();
    undatedConfig.assessmentRows[2].receivedAt = null;
    undatedConfig.query.cohort = "undated";
    writeFileSync(resolve(root, "undated.json"), JSON.stringify(undatedConfig));
    run(resolve(root, "undated.json"), resolve(root, "undated"));
    assert.ok(readFileSync(resolve(root, "undated", "customers.csv"), "utf8").includes("legacy@example.test"));
    assert.ok(readFileSync(resolve(root, "undated", "channels.csv"), "utf8").includes("legacy_scalar"));
    assert.equal(readdirSync(resolve(root, "undated")).filter(name => name.endsWith(".csv")).length, 11);
    assert.throws(() => run(inputPath, output));
    assert.throws(() => run(inputPath, resolve("outside-report")), /Output must/);
  } finally {
    assert.ok(root.startsWith(resolve("backups") + "/") || root.startsWith(resolve("backups") + "\\"));
    rmSync(root, { recursive: true });
  }
});

test("undated history remains independently searchable, deduplicated and exportable without assigning a month", () => {
  const input = fixture();
  const legacy = input.assessmentRows[2];
  legacy.receivedAt = null;
  legacy["時間"] = "10/12/26 8:00"; // Ambiguous locale and timezone: never guess.
  legacy.marketingConsentState = "withdrawn";
  input.operations![1].stages!.qualified = { reached: true, at: "2026-11-01T00:00:00.000Z" };
  input.assessmentRows.push({ ...legacy });
  const dated = buildReport(input);
  assert.equal(dated.summary.undatedInventory.submissions, 1);
  assert.ok(!dated.submissions.some(s => s.id === "C1"));
  input.query.cohort = "undated";
  input.query.mode = "legacy";
  input.query.touch = { utm_source: "legacy_campaign" };
  const report = buildReport(input);
  assert.equal(report.summary.submissions, 1);
  assert.equal(report.summary.customers, 1);
  assert.deepEqual(report.customers[0].discovery, ["dcard"]);
  assert.equal(report.customers[0].marketing, "withdrawn");
  assert.equal(report.customers[0].contact, "unknown");
  assert.equal(report.customers[0].firstSubmittedAt, null);
  assert.equal(report.customers[0].stageDays.won, null);
  assert.equal(report.customers[0].stages.qualified.at, "2026-11-01T00:00:00.000Z");
  assert.equal(report.customers[0].stageDays.qualified, null);
  assert.deepEqual(report.dcard[0].legacyChannels, ["legacy_campaign"]);
  assert.equal(report.summary.touchToSubmission.known, 0);
  assert.equal(report.summary.costs[0].cpl, null);
  assert.equal(report.summary.legacyChannels[0].customers, 1);
  assert.equal(report.summary.legacyChannels[0].touches, null);
  assert.deepEqual(report.touches, []);
  assert.deepEqual(report.marketingCandidates, []);
  input.query.from = "2025-01-01T00:00:00.000Z";
  input.costs = [];
  assert.equal(buildReport(input).summary.submissions, 1); // Undated is not silently assigned to either year.
});

test("GAS 時間 converts only explicit UTC or evidenced zh-TW h12 Taipei, never repairs consent evidence", () => {
  const input = fixture();
  input.operations = [];
  input.costs = [];
  const row = input.assessmentRows[0];
  row.receivedAt = null;
  row["時間"] = "2026/10/10 上午8:00:00";
  input.query.cohort = "submissions";
  assert.ok(!buildReport(input).submissions.some(s => s.id === "A1"));
  input.legacyAssessmentTime = { format: "zh-TW-h12", timeZone: "Asia/Taipei", evidenceRef: "synthetic-source-format-proof" };
  let converted = buildReport(input).submissions.find(s => s.id === "A1")!;
  assert.equal(converted.submittedAt, "2026-10-10T00:00:00.000Z");
  assert.equal(converted.dateProvenance, "legacy_time_Asia/Taipei");
  assert.equal(converted.marketing, "unknown");
  for (const [source, expected] of [["2026/10/10 上午12:00:00", "2026-10-09T16:00:00.000Z"], ["2026/10/10 下午12:00:00", "2026-10-10T04:00:00.000Z"], ["2026/10/10 下午11:59:59", "2026-10-10T15:59:59.000Z"], ["2026-10-10T00:00:00.000Z", "2026-10-10T00:00:00.000Z"]]) {
    row["時間"] = source;
    assert.equal(buildReport(input).submissions.find(s => s.id === "A1")!.submittedAt, expected);
  }
  for (const invalid of ["2026/2/30 上午8:00:00", "2026/10/10 上午0:00:00", "2026/10/10 08:00:00", "10/11/2026", "2026/10/10 下午13:00:00"]) {
    row["時間"] = invalid;
    assert.ok(!buildReport(input).submissions.some(s => s.id === "A1"));
  }
  row.receivedAt = "2026-10-10T00:00:00.000Z";
  assert.equal(buildReport(input).submissions.find(s => s.id === "A1")!.dateProvenance, "receivedAt");
});

test("legacy scalar source/medium/campaign filters and safe landing URL conversion remain separate from v2", () => {
  const input = fixture();
  input.query.mode = "legacy";
  input.assessmentRows[2].utmMedium = "email";
  input.assessmentRows[2].utmCampaign = "historical";
  input.assessmentRows[2].landingPath = "https://lilaiireland.com/consult?email=private%40example.test#secret";
  input.query.touch = { utm_source: "legacy_campaign", utm_medium: "email", utm_campaign: "historical", landing_path: "/consult" };
  const report = buildReport(input);
  assert.equal(report.summary.submissions, 1);
  assert.equal(report.summary.legacyChannels[0].customers, 1);
  assert.deepEqual(report.summary.channels, []);
  assert.deepEqual(report.touches, []);
  assert.equal(report.customers[0].first, null);
  assert.equal(report.customers[0].acquisition.first, null);
  assert.equal(report.submissions[0].legacyLast!.provenance, "legacy_scalar");
  assert.ok(!JSON.stringify(report).includes("private%40"));
  input.assessmentRows[2].sourceCapturedAt = "2027-01-01T00:00:00.000Z";
  assert.equal(buildReport(input).submissions[0].legacyLast!.source_captured_at, null);
  input.query.touchFrom = "2026-10-01T00:00:00.000Z";
  assert.equal(buildReport(input).summary.submissions, 0);
  delete input.query.touchFrom;
  delete input.query.touch;
  const signup = input.signupPages[0].applications[1];
  signup.utm_source = "old_signup";
  signup.landing_page_url = "https://lilaiireland.com/language-school-signup/?gclid=DO_NOT_EXPORT";
  assert.equal(buildReport(input).submissions.find(s => s.id === "ST-SYNTHETIC-B")!.legacyLast!.landing_path, "/language-school-signup/");
  for (const url of ["https://private.example.test/consult", "https://user:password@lilaiireland.com/consult", "https://lilaiireland.com/checkout", "javascript:alert(1)"]) {
    signup.landing_page_url = url;
    assert.equal(buildReport(input).submissions.find(s => s.id === "ST-SYNTHETIC-B")!.legacyLast!.landing_path, null);
  }
});

test("post-submission touches cannot rewrite CPL; lifecycle and dated milestone attribution stay available", () => {
  const input = fixture();
  input.costs!.push({ ...input.costs![0], channel: "dcard", adSpend: 70, otherAcquisitionCost: 0 });
  const report = buildReport(input), alpha = report.customers.find(c => c.customer.includes("alpha"))!;
  assert.equal(alpha.acquisition.at, "2026-10-10T00:00:00.000Z");
  assert.equal(alpha.acquisition.first!.channel, "google");
  assert.equal(alpha.acquisition.last!.channel, "dcard");
  assert.equal(alpha.lifecycle.last!.channel, "instagram");
  assert.equal(alpha.lifecycle.milestones.won.last!.channel, "instagram");
  assert.equal(alpha.lifecycle.milestones.qualified.at, "2026-10-25T00:00:00.000Z");
  assert.equal(report.summary.costs.find(c => c.channel === "dcard" && c.model === "last")!.cpl, 70);
  const envelope = JSON.parse(String(input.assessmentRows[1].attributionHistory));
  envelope.touches.push({ ...third, touch_id: "touch_after_submission", utm_source: "youtube", source_captured_at: "2026-10-29T00:00:00.000Z" });
  input.assessmentRows[1].attributionHistory = JSON.stringify(envelope);
  const changed = buildReport(input);
  assert.deepEqual(changed.summary.costs, report.summary.costs);
  assert.equal(changed.customers.find(c => c.customer.includes("alpha"))!.lifecycle.milestones.won.last!.channel, "youtube");
});

test("cross-month conversion uses an explicit acquisition cohort/cost period; undated events or mismatched costs return insufficient data", () => {
  const input = fixture();
  let cost = buildReport(input).summary.costs[0];
  assert.equal(cost.cac, 120); // October acquired lead, November 10 win, observed through December 6.
  assert.equal(cost.cohortUntil, "2026-11-01T00:00:00.000Z");
  assert.equal(cost.costUntil, "2026-11-01T00:00:00.000Z");
  assert.equal(cost.conversionEvent, "won.at");
  assert.equal(cost.outcomeThrough, input.query.asOf);
  assert.equal(cost.attributionCutoff, "first_submission_snapshot");
  delete input.operations![0].stages!.won!.at;
  delete input.operations![0].stages!.qualified!.at;
  cost = buildReport(input).summary.costs[0];
  assert.equal(cost.cpl, 100);
  assert.equal(cost.cac, null);
  assert.equal(cost.cpql, null);
  assert.equal(cost.cacStatus, "insufficient_event_dates");
  assert.equal(cost.cpqlStatus, "insufficient_event_dates");
  input.costs![0].from = "2026-09-01T00:00:00.000Z";
  cost = buildReport(input).summary.costs[0];
  assert.equal(cost.cpl, null);
  assert.equal(cost.status, "incomparable_cost_period");
});

test("Admin duplicate pages cannot satisfy total while omitting real records, including UUID/reference aliases", () => {
  const input = fixture();
  const [a, b] = input.signupPages[0].applications;
  input.signupPages = [
    { ok: true, applications: [a], total: 2, pagination: { offset: 0, limit: 1 } },
    { ok: true, applications: [{ ...a }], total: 2, pagination: { offset: 1, limit: 1 } },
  ];
  assert.throws(() => buildReport(input), /Duplicate.*admin record/);
  input.signupPages[1].applications = [b];
  assert.equal(buildReport(input).summary.submissions, 7);
  a.id = "same-internal-uuid";
  input.signupPages[1].applications = [{ ...a, reference_code: "ST-OTHER-REFERENCE" }];
  assert.throws(() => buildReport(input), /Duplicate.*admin record/);
  input.signupPages[1].applications = [{ ...a, id: "different-uuid" }];
  assert.throws(() => buildReport(input), /Duplicate.*admin record/);
});

test("malformed history, conflicting touch snapshots and Dcard selection are explicitly visible", () => {
  const input = fixture();
  input.assessmentRows[0].discoveryChannels = '["dcard","unknown"]';
  input.assessmentRows[1].attributionHistory = JSON.stringify({ ...JSON.parse(String(input.assessmentRows[1].attributionHistory)), touches: [{ ...first, utm_source: "changed" }, second, third] });
  const report = buildReport(input);
  assert.ok(report.dcard.some(c => c.customer.includes("alpha")));
  assert.equal(report.summary.conflictingTouchCustomers, 1);
  assert.equal(report.touches.length, 3);
  assert.equal(report.summary.validRespondents, 2); // Alpha's separate valid Signup answer remains usable.
  input.assessmentRows[1].attributionHistory = "malformed";
  assert.equal(buildReport(input).submissions.find(s => s.id === "A2")!.historyKind, "invalid_or_filtered");
});

test("rates calculate only on known stages, contact/status filters and unknown customer chronology", () => {
  const input = fixture();
  input.query.formTypes = ["direct_application"];
  input.query.currentStatus = "enrolled";
  const report = buildReport(input);
  assert.ok(report.summary.funnel.every(stage => stage.rate === 1 && stage.fromPreviousRate === 1));
  input.query.attributionStatus = "not_authorized";
  assert.equal(buildReport(input).summary.customers, 0);
  delete input.query.attributionStatus; delete input.query.formTypes; delete input.query.currentStatus;
  input.assessmentRows[0].receivedAt = "";
  assert.ok(!buildReport(input).customers.some(c => c.customer.includes("alpha")));
  input.query.cohort = "submissions";
  const customer = buildReport(input).customers.find(c => c.customer.includes("alpha"))!;
  assert.equal(customer.firstSubmittedAt, null);
  assert.equal(customer.touchToFirstSubmissionDays, null);
  assert.equal(customer.submissionDatesIncomplete, true);
});

test("Sheet CSV preserves quoted JSON, Unicode, multi-line cells, booleans, blanks and stable IDs", () => {
  const rows = assessmentCsv('\uFEFFEmail,submissionId,discoveryChannels,contactConsent,marketingConsent,notes\r\n"alpha@example.test","0001","[""dcard"",""instagram""]",TRUE,FALSE,"多行\r\nwith ""quotes"""\r\nlegacy@example.test,0002,,,,\r\n');
  assert.equal(rows[0].submissionId, "0001");
  assert.equal(rows[0].discoveryChannels, '["dcard","instagram"]');
  assert.equal(rows[0].contactConsent, true);
  assert.equal(rows[0].marketingConsent, false);
  assert.equal(rows[1].contactConsent, null);
  assert.equal(rows[0].notes, '多行\r\nwith "quotes"');
  assert.throws(() => assessmentCsv('Email,Email\na,b'), /headers/);
  assert.throws(() => assessmentCsv('Email,x\na'), /width/);
  assert.throws(() => assessmentCsv('Email\n"unclosed'), /Unclosed/);
  assert.throws(() => assessmentCsv('Email\n"closed"bad'), /quoting/);
});
