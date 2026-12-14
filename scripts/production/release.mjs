import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { baseline, platformConfig, backendConfig, scriptPath, api, github,
  run, save, read, capture, assertSource, assertInfrastructure, assertCiRun, uploadedVersion,
  assertAttributionRelease, assertVersionBinding, routerConfig, releaseStages, assertCandidate,
  assertWorkerVersions, assertReleaseProgress } from "./lib.mjs";
import { preflightSmoke, publicSmoke, bindingSmoke, request } from "./smoke.mjs";
import { withPlatformSecrets, assertPlatformSecrets } from "./platform-secrets.mjs";
import { assertGoogleRelease, assertGoogleBuild, verifyGooglePages } from "./google-release.mjs";
import { assertTrackingBuild, verifyTrackingAssets } from "./tracking-assets.mjs";

const directory = ".cloudflare/release";
const first = process.env.RELEASE_MODE === "first-cutover";
const includeRouter = process.env.INCLUDE_ROUTER === "true";
const identity = { commit: process.env.GITHUB_SHA, runId: process.env.GITHUB_RUN_ID, attempt: process.env.GITHUB_RUN_ATTEMPT };
const message = `git:${process.env.GITHUB_SHA};run:${process.env.GITHUB_RUN_ID};attempt:${process.env.GITHUB_RUN_ATTEMPT}`;
function command(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${command} failed`);
}
async function sourceAndProtection({ currentMain = true } = {}) {
  assertSource();
  const main = await github("git/ref/heads/main");
  if (currentMain) assert.equal(main.object.sha, process.env.GITHUB_SHA, "main advanced: dispatch a new release");
  const environment = await github("environments/production");
  const reviewers = environment.protection_rules?.find(r => r.type === "required_reviewers");
  assert(reviewers?.reviewers?.length > 0, "Configure production Required Reviewers first");
  const policy = environment.deployment_branch_policy;
  assert(policy?.custom_branch_policies === true, "production must allow only main");
  const rules = await github("environments/production/deployment-branch-policies");
  assert.deepEqual(rules.branch_policies.map(r => ({ name: r.name, type: r.type })), [{ name: "main", type: "branch" }]);
}
async function listArtifacts(path) {
  const artifacts = [];
  for (let page = 1; ; page++) {
    const result = await github(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    assert(Array.isArray(result.artifacts), "Invalid artifact listing");
    artifacts.push(...result.artifacts);
    if (result.artifacts.length < 100) return artifacts;
  }
}
async function downloadRecord(runId, artifactName, expectedArtifact) {
  assert.match(String(runId), /^\d+$/);
  const runInfo = await github(`actions/runs/${runId}`);
  assert.equal(runInfo.head_branch, "main");
  assert([".github/workflows/production-deploy.yml", ".github/workflows/production-rollback.yml"].includes(runInfo.path));
  assert.equal(runInfo.event, "workflow_dispatch");
  const artifacts = await listArtifacts(`actions/runs/${runId}/artifacts`);
  const matching = artifacts.filter(a => a.name === artifactName);
  assert(matching.some(a => !a.expired), "Release record missing/expired");
  if (expectedArtifact) {
    // gh downloads by name: do not let an ambiguous rerun select another artifact.
    assert.equal(matching.length, 1, "Ambiguous verified artifacts for workflow run");
    assert.equal(matching[0].id, expectedArtifact.id, "Verified artifact changed during selection");
  }
  const destination = `${directory}/source-${runId}-${artifactName}`;
  command("gh", ["run", "download", String(runId), "--repo", process.env.GITHUB_REPOSITORY,
    "--name", artifactName, "--dir", destination]);
  return { runInfo, directory: destination };
}
async function lastVerified() {
  const artifacts = await listArtifacts("actions/artifacts?name=production-verified");
  const candidates = artifacts.filter(artifact => artifact.name === "production-verified" && !artifact.expired)
    .map(artifact => {
      const publishedAt = Date.parse(artifact.created_at);
      assert(Number.isFinite(publishedAt), "Missing verified artifact publication time");
      return { artifact, publishedAt };
    }).sort((a, b) => b.publishedAt - a.publishedAt);
  let latest;
  for (const { artifact, publishedAt } of candidates) {
    // Validate every tied candidate, but never inspect older records after success.
    if (latest && publishedAt < latest.publishedAt) return latest.record;
    assert(artifact.workflow_run && typeof artifact.workflow_run.head_branch === "string", "Missing artifact workflow source");
    if (artifact.workflow_run.head_branch !== "main") continue;
    const source = await github(`actions/runs/${artifact.workflow_run.id}`);
    assert([source.head_branch, source.event, source.path].every(value => typeof value === "string"), "Missing workflow source metadata");
    if (source.head_branch !== "main" || source.event !== "workflow_dispatch" ||
        ![".github/workflows/production-deploy.yml", ".github/workflows/production-rollback.yml"].includes(source.path)) continue;
    const { runInfo, directory } = await downloadRecord(artifact.workflow_run.id, "production-verified", artifact);
    assert.equal(artifact.workflow_run.head_sha, runInfo.head_sha, "Artifact source SHA mismatch");
    const record = read(`${directory}/verified.json`);
    assert.equal(record.status, "verified");
    let attempt = runInfo;
    if (record.release) {
      assert.equal(record.release.commit, runInfo.head_sha);
      assert.equal(record.release.runId, String(runInfo.id));
      assert.match(record.release.attempt, /^[1-9]\d*$/);
      // The latest run status/timestamps can belong to a later failed rerun.
      attempt = await github(`actions/runs/${runInfo.id}/attempts/${record.release.attempt}`);
      for (const key of ["id", "head_sha", "head_branch", "path", "event"]) assert.equal(attempt[key], runInfo[key], `Attempt ${key} mismatch`);
      assert.equal(record.release.attempt, String(attempt.run_attempt));
    } else {
      assert.equal(runInfo.run_attempt, 1, "Legacy record cannot identify a rerun attempt");
    }
    if (attempt.status !== "completed" || attempt.conclusion !== "success") continue;
    const capturedAt = Date.parse(record.capturedAt);
    const startedAt = Date.parse(attempt.run_started_at);
    const completedAt = Date.parse(attempt.updated_at);
    assert([publishedAt, capturedAt, startedAt, completedAt].every(Number.isFinite), "Missing verified release timestamps");
    assert(startedAt <= capturedAt && capturedAt <= publishedAt && publishedAt <= completedAt,
      "Verified artifact does not belong to the successful attempt's time window");
    assert(!latest, "Latest verified release is ambiguous");
    latest = { record, publishedAt };
  }
  if (latest) return latest.record;
  throw new Error("No retained verified release: first-cutover or separately reviewed baseline recovery required");
}
const samePair = assertWorkerVersions;
async function preflight() {
  assertGoogleBuild();
  assertTrackingBuild();
  assertAttributionRelease();
  assert(["first-cutover", "release"].includes(process.env.RELEASE_MODE));
  assert.equal(process.env.COMPATIBILITY_APPROVED, "true", "Review adjacent Router/Platform/Backend and Queue payload compatibility");
  await sourceAndProtection();
  const token = await api(`accounts/${baseline.account_id}/tokens/verify`);
  assert.equal(token.status, "active", "Cloudflare token is inactive");
  const snapshot = await capture();
  assertInfrastructure(snapshot, first);
  if (first) {
    for (const name of Object.keys(baseline.versions)) assert.equal(snapshot.workers[name].version, baseline.versions[name], "Initial production baseline changed: re-audit required");
    snapshot.legacyCommit = baseline.legacy_commit;
  } else {
    const previous = await lastVerified();
    samePair(snapshot, previous);
    snapshot.commit = previous.commit;
    snapshot.trackingAssets = previous.trackingAssets ?? null;
    if (snapshot.trackingAssets) await verifyTrackingAssets(request, snapshot.trackingAssets);
  }
  snapshot.release = { ...identity, includeRouter };
  snapshot.legacy = first;
  snapshot.smoke = await preflightSmoke();
  snapshot.status = "verified-before";
  save(`${directory}/before.json`, snapshot);
  console.log("PASS production preflight; snapshot saved; schema unchanged");
}
async function deploy(name, config, env = []) {
  assertGoogleBuild();
  assertTrackingBuild();
  const attributionRelease = assertAttributionRelease();
  assert.equal(read(".next/attribution-entry/manifest.json").release, attributionRelease,
    "Platform/WP shared bundle was not built with the approved release marker");
  await sourceAndProtection({ currentMain: false });
  assert.equal(process.env.COMPATIBILITY_APPROVED, "true", "Review adjacent Router/Platform/Backend compatibility");
  const before = read(`${directory}/before.json`);
  assert.deepEqual(before.release, { ...identity, includeRouter }, "Preflight identity/options changed");
  const plan = releaseStages(includeRouter);
  const index = plan.findIndex(stage => stage[0] === name);
  assert(index >= 0, "Worker not included in this release");
  const expected = structuredClone(before);
  for (const [priorName, file] of plan.slice(0, index)) {
    const record = read(`${directory}/${file}.json`);
    assertCandidate(record, identity);
    assert.equal(record.status, "verified", "Previous stage/probe did not finish");
    expected.workers[priorName].version = record.version;
  }
  const current = await capture();
  assertInfrastructure(current, first);
  samePair(current, expected);
  const output = `${directory}/${name}-upload.ndjson`;
  writeFileSync(output, "");
  const upload = (secrets = []) => run(["versions", "upload", "--config", config, ...env, ...secrets,
    ...(name === baseline.backend ? ["--var", `ATTRIBUTION_RELEASE:${attributionRelease}`] : []),
    "--keep-vars", "--message", message],
    { WRANGLER_OUTPUT_FILE_PATH: resolve(output) });
  if (name === baseline.platform) withPlatformSecrets(file => upload(["--secrets-file", file]));
  else upload();
  const version = uploadedVersion(readFileSync(output, "utf8"), name);
  const uploaded = await api(`${scriptPath(name)}/versions/${version}`);
  assert.equal(uploaded.id, version);
  assert.equal(uploaded.annotations?.["workers/message"], message, "Uploaded version does not match commit/run");
  if (name === baseline.backend) assertVersionBinding(uploaded, "ATTRIBUTION_RELEASE", attributionRelease);
  if (name === baseline.platform) assertPlatformSecrets(uploaded);
  if (name === baseline.router) {
    const bindings = uploaded.resources?.bindings;
    assert.equal(bindings?.length, 1, "Router binding count changed");
    const { name, type, service, environment } = bindings[0];
    assert.deepEqual({ name, type, service },
      { name: "PLATFORM", type: "service", service: baseline.platform }, "Router binding changed");
    assert(environment === undefined || environment === "production", "Router PLATFORM environment mismatch");
  }
  const file = plan[index][1];
  const record = { version, ...identity, status: "uploaded" };
  // Persist the validated candidate BEFORE activation, including ambiguous API failures.
  save(`${directory}/${file}.json`, record);
  const ready = await capture();
  assertInfrastructure(ready, first);
  samePair(ready, expected);
  await api(`${scriptPath(name)}/deployments`, {
    strategy: "percentage", versions: [{ version_id: version, percentage: 100 }],
    annotations: { "workers/message": message },
  }, { includeRouter: name === baseline.router && includeRouter });
  expected.workers[name].version = version;
  const after = await capture();
  assertInfrastructure(after, first && name !== baseline.backend);
  samePair(after, expected);
  if (name === baseline.platform) await bindingSmoke({ platformOnly: true, trackingAssets: assertTrackingBuild() });
  const completed = await capture();
  assertInfrastructure(completed, first && name !== baseline.backend);
  samePair(completed, expected);
  record.status = "verified";
  save(`${directory}/${file}.json`, record);
}
async function verify() {
  const before = read(`${directory}/before.json`);
  assert.deepEqual(before.release, { ...identity, includeRouter });
  const snapshot = await capture();
  assertInfrastructure(snapshot);
  const expected = structuredClone(before);
  for (const [name, file] of releaseStages(includeRouter)) {
    const recorded = read(`${directory}/${file}.json`);
    assertCandidate(recorded, identity);
    assert.equal(recorded.status, "verified");
    expected.workers[name].version = recorded.version;
    const version = await api(`${scriptPath(name)}/versions/${recorded.version}`);
    assert.equal(version.id, recorded.version);
    assert.equal(version.annotations?.["workers/message"], message, "Worker version does not match commit/run");
  }
  samePair(snapshot, expected);
  snapshot.smoke = await publicSmoke({ previous: before.smoke });
  snapshot.googleConsentPages = await verifyGooglePages(request);
  snapshot.trackingAssets = await verifyTrackingAssets(request, assertTrackingBuild());
  const final = await capture();
  assertInfrastructure(final);
  samePair(final, snapshot);
  snapshot.release = { ...identity, includeRouter };
  snapshot.legacy = false;
  snapshot.commit = process.env.GITHUB_SHA;
  snapshot.status = "verified";
  save(`${directory}/verified.json`, snapshot);
  console.log("PASS selected Workers verified against the same main commit");
}
async function rollback() {
  await sourceAndProtection();
  assert.equal(process.env.COMPATIBILITY_APPROVED, "true", "Confirm schema, Queue and adjacent-version compatibility");
  const targetType = process.env.ROLLBACK_TARGET;
  assert(["before", "verified"].includes(targetType));
  const artifact = targetType === "before" ? "production-evidence" : "production-verified";
  const source = await downloadRecord(process.env.SOURCE_RUN_ID, artifact);
  if (targetType === "verified") assert.equal(source.runInfo.conclusion, "success");
  const target = read(`${source.directory}/${targetType}.json`);
  assert.equal(target.status, targetType === "before" ? "verified-before" : "verified");
  assertInfrastructure(target, target.legacy);
  const current = await capture();
  // Accept partial forward deploys, but never infrastructure/schema drift.
  const currentLegacy = !current.workers[baseline.backend].bindings.some(b => b.name === "PLATFORM");
  assertInfrastructure(current, currentLegacy);
  let routerRecoveryAuthorized = false;
  if (target.release) {
    assert.equal(target.release.commit, source.runInfo.head_sha);
    assert.equal(target.release.runId, String(process.env.SOURCE_RUN_ID));
  }
  if (targetType === "before" && target.release) {
    routerRecoveryAuthorized = target.release.includeRouter;
    const candidates = {};
    if ([baseline.router, baseline.platform, baseline.backend].some(name => current.workers[name].version !== target.workers[name].version)) {
      const results = await downloadRecord(process.env.SOURCE_RUN_ID, "production-results");
      for (const [name, file] of releaseStages(target.release.includeRouter)) {
        const nested = `${results.directory}/.cloudflare/release/${file}.json`;
        const path = existsSync(nested) ? nested : `${results.directory}/${file}.json`;
        if (!existsSync(path)) continue;
        const record = read(path);
        assertCandidate(record, target.release);
        const version = await api(`${scriptPath(name)}/versions/${record.version}`);
        assert.equal(version.id, record.version);
        assert.equal(version.annotations?.["workers/message"], `git:${record.commit};run:${record.runId};attempt:${record.attempt}`, "Recovery candidate identity mismatch");
        candidates[file] = record;
      }
    }
    assertReleaseProgress(current, target, candidates);
  } else if (targetType === "verified") {
    // A successful trusted predecessor authorizes the current triple, never external drift.
    const latest = await lastVerified();
    samePair(current, latest);
    routerRecoveryAuthorized = Boolean(latest.release);
  } else {
    // Historical records have no Router opt-in or candidate provenance.
    assert.equal(current.workers[baseline.router].version, target.workers[baseline.router].version, "Router drift: separate review required");
  }
  const restoreRouter = current.workers[baseline.router].version !== target.workers[baseline.router].version;
  assert(!restoreRouter || routerRecoveryAuthorized, "Artifact cannot authorize Router recovery");
  save(`${directory}/rollback-before.json`, current);
  const order = [...(target.legacy ? [baseline.backend, baseline.platform] : [baseline.platform, baseline.backend]), ...(restoreRouter ? [baseline.router] : [])].filter(name => current.workers[name].version !== target.workers[name].version);
  for (const name of order) {
    const version = await api(`${scriptPath(name)}/versions/${target.workers[name].version}`);
    assert.equal(version.id, target.workers[name].version, "Rollback version unavailable");
  }
  const expected = structuredClone(current);
  for (const name of order) {
    const prior = await capture();
    assertInfrastructure(prior, !prior.workers[baseline.backend].bindings.some(b => b.name === "PLATFORM"));
    samePair(prior, expected);
    await api(`${scriptPath(name)}/deployments`, {
      strategy: "percentage", versions: [{ version_id: target.workers[name].version, percentage: 100 }],
      annotations: { "workers/message": `rollback:${process.env.SOURCE_RUN_ID};${message}` },
    }, { includeRouter: name === baseline.router && restoreRouter });
    expected.workers[name].version = target.workers[name].version;
    const after = await capture();
    assertInfrastructure(after, !after.workers[baseline.backend].bindings.some(b => b.name === "PLATFORM"));
    samePair(after, expected);
  }
  const restored = await capture();
  assertInfrastructure(restored, target.legacy);
  samePair(restored, target);
  if (!target.legacy) await bindingSmoke();
  restored.smoke = await publicSmoke({ legacy: target.legacy, previous: target.smoke });
  restored.trackingAssets = target.trackingAssets ?? null;
  if (restored.trackingAssets) await verifyTrackingAssets(request, restored.trackingAssets);
  else console.warn("Rollback target has no shared tracking asset evidence; coordinate WordPress snippet compatibility before restoring measurement.");
  const final = await capture();
  assertInfrastructure(final, target.legacy);
  samePair(final, restored);
  restored.release = { ...identity, includeRouter: restoreRouter };
  restored.commit = target.commit;
  restored.legacy = target.legacy;
  restored.status = "verified";
  restored.restoredFrom = process.env.SOURCE_RUN_ID;
  save(`${directory}/verified.json`, restored);
}
function summary() {
  const success = process.env.RELEASE_RESULT === "success" && existsSync(`${directory}/verified.json`);
  const lines = [`## Production ${success ? "verified" : "NOT verified"}`, `Commit: ${process.env.GITHUB_SHA}`,
    `Run: ${process.env.GITHUB_RUN_ID}`, "No D1 schema, Route, DNS, Queue consumer or Cron mutations."];
  for (const file of ["before", "verified"]) if (existsSync(`${directory}/${file}.json`)) {
    const record = read(`${directory}/${file}.json`);
    lines.push(`\n${file} (${record.commit}):`);
    for (const name of [baseline.router, baseline.platform, baseline.backend]) lines.push(`- ${name}: ${record.workers[name].version}`);
  }
  if (!success) lines.push("Inspect production-evidence; restore its verified-before pair with Production Rollback if needed. No automatic rollback occurred.");
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
  console.log(lines.join("\n"));
}
const action = process.argv[2];
if (action === "ci") {
  assertGoogleRelease();
  assertAttributionRelease();
  assertSource();
  for (const workflow of ["production-private-deploy.yml", "signup-backend.yml"]) {
    const runs = await github(`actions/workflows/${workflow}/runs?branch=main&event=push&head_sha=${process.env.GITHUB_SHA}&per_page=1`);
    assertCiRun(runs.workflow_runs[0], process.env.GITHUB_SHA, workflow);
  }
  console.log("PASS production and signup CI for the exact main SHA");
}
else if (action === "summary") summary();
else if (action === "preflight") await preflight();
else if (action === "router") await deploy(baseline.router, routerConfig);
else if (action === "platform") await deploy(baseline.platform, platformConfig);
else if (action === "backend") await deploy(baseline.backend, backendConfig, ["--env", "production"]);
else if (action === "verify") await verify();
else if (action === "rollback") await rollback();
else throw new Error("Expected ci, preflight, router, platform, backend, verify, rollback, summary");
