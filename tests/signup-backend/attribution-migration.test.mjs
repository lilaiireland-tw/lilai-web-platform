import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { unstable_splitSqlQuery } from "wrangler";
import { createSignupTestBackend } from "./fixture.ts";
import { createApplication } from "../../worker/signup/repositories/application-repository.ts";
import { parseApplicationInput } from "../../worker/signup/validation/application-schema.ts";

const payload = {
  serviceType: "consultation", chineseName: "Synthetic", email: "same@example.invalid", phone: "0900000000",
  currentLocation: "Taiwan", preferredCity: "Dublin", courseType: "25+8", expectedStartMonth: "2027-01",
  courseDuration: "25", accommodationNeeded: "不需要", budgetRange: "200000", consultationGoal: "compare", agreements: { terms: true },
};

test("additive migration preserves old rows, legacy writes and queued jobs; new backend requires the additive schema", async () => {
  const { mf, db, state } = await createSignupTestBackend({ migrations: ["0001_create_application_tables.sql", "0002_add_application_reference_codes.sql"] });
  // This is the old writer contract: explicit existing columns, no new fields.
  const legacyWrite = id => db.prepare(`INSERT INTO applications
    (id, service_type, chinese_name, email, phone, current_location, preferred_city, course_type, expected_start_month,
     course_duration, accommodation_needed, budget_range, discovery_source, agreements_json, agreement_version, consented_at, created_at, updated_at)
    VALUES (?1, 'consultation', 'Historical', 'same@example.invalid', '0900000000', 'Taiwan', 'Dublin', '25+8', '2027-01',
     '25', 'none', '200000', 'legacy-dcard', '{}', 'legacy', '2026-01-01', '2026-01-01', '2026-01-01')`).bind(id).run();
  const legacyId = crypto.randomUUID();
  try {
    await legacyWrite(legacyId);
    const before = await db.prepare("SELECT * FROM applications WHERE id = ?1").bind(legacyId).first();
    const newId = crypto.randomUUID();
    await assert.rejects(createApplication(db, parseApplicationInput(payload), newId, new Date().toISOString()), /no column named discovery_channels_json/);
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM integration_jobs").first()).n, 0);
    const sql = await readFile("migrations/signup/0003_add_submission_attribution.sql", "utf8");
    await db.batch(unstable_splitSqlQuery(sql).map(statement => db.prepare(statement)));
    const migrated = await db.prepare("SELECT * FROM applications WHERE id = ?1").bind(legacyId).first();
    for (const [key, value] of Object.entries(before)) assert.equal(migrated[key], value, key);
    for (const key of ["discovery_channels_json", "discovery_other", "gbraid", "wbraid", "source_captured_at", "attribution_status"]) assert.equal(migrated[key], null);
    await assert.rejects(createApplication(db, parseApplicationInput(payload), newId, new Date().toISOString()), /no column named attribution_history_json/);
    const historySql = await readFile("migrations/signup/0004_add_attribution_history.sql", "utf8");
    await db.batch(unstable_splitSqlQuery(historySql).map(statement => db.prepare(statement)));
    assert.equal((await db.prepare("SELECT attribution_history_json FROM applications WHERE id = ?1").bind(legacyId).first()).attribution_history_json, null);
    for (const invalid of ["[]", "{}", '{"version":"wrong","touches":[],"truncated":false}', '{"version":"attribution.v2","touches":{},"truncated":false}',
      '{"version":"attribution.v2","touches":[],"consent":{}}', '{"version":"attribution.v2","touches":[],"truncated":false}',
      JSON.stringify({version:"attribution.v2",touches:Array(33).fill({}),truncated:true,consent:{}}),
      JSON.stringify({version:"attribution.v2",touches:[],truncated:false,consent:{},extra:"字".repeat(4096)})]) {
      await assert.rejects(db.prepare("UPDATE applications SET attribution_history_json = ?1 WHERE id = ?2").bind(invalid,legacyId).run());
    }
    await legacyWrite(crypto.randomUUID());
    const input = parseApplicationInput({ ...payload, discoveryChannels: ["dcard", "google_ads"] });
    assert.equal(await createApplication(db, input, newId, new Date().toISOString()), "created");
    assert.equal(await createApplication(db, input, newId, new Date().toISOString()), "duplicate");
    const worker = await mf.getWorker();
    for (const id of [legacyId, newId]) {
      if (id === legacyId) {
        for (const job of ["student_email", "internal_email", "notion_sync"]) {
          await db.prepare("INSERT INTO integration_jobs(id, application_id, job_type, created_at, updated_at) VALUES(?1, ?2, ?3, '2026-01-01', '2026-01-01')").bind(crypto.randomUUID(), id, job).run();
        }
      }
      await worker.queue("signup-test", [{ id: crypto.randomUUID(), timestamp: new Date(), attempts: 1, body: { applicationId: id } }]);
    }
    const jobs = await db.prepare("SELECT * FROM integration_jobs").all();
    assert.equal(jobs.results.length, 6); assert(jobs.results.every(job => job.status === "succeeded"));
    assert.equal(state.gmailSends, 4); assert.equal(state.notionCreates, 2);
    await assert.rejects(db.batch(unstable_splitSqlQuery(sql).map(statement => db.prepare(statement))), /duplicate column/);
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM applications").first()).n, 3);
    assert.deepEqual(state.unexpected, []);
  } finally { await mf.dispose(); }
});
