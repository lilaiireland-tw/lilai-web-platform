import assert from "node:assert/strict";
import test from "node:test";
import childProcess from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { createServer } from "node:http";
import { connect } from "node:net";
import { channel } from "node:diagnostics_channel";
import { Agent, request as undiciRequest } from "undici";
import { mkdirSync, mkdtempSync, copyFileSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sessionMetadata } from "../../scripts/production/upload-observer.mjs";
import { run, baseline, platformConfig, uploadedVersion } from "../../scripts/production/lib.mjs";

test("installed Undici emits the real response event shape; transport is loopback only", async () => {
  const server = createServer((req, res) => {
    req.resume();
    res.writeHead(503, { "CF-Ray": "1234567890abcdef-LHR", "Retry-After": "2", "Set-Cookie": "synthetic-secret" });
    res.end('{"success":false,"errors":[{"code":10013}]}');
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const dispatcher = new Agent({ connect: (options, callback) => {
    const socket = connect({ host: "127.0.0.1", port: server.address().port });
    socket.once("connect", () => callback(null, socket));
    socket.once("error", callback);
  } });
  const target = "/client/v4/accounts/synthetic/workers/scripts/synthetic/assets-upload-session";
  const observed = [];
  const observe = event => { const metadata = sessionMetadata(event, target); if (metadata) observed.push(metadata); };
  channel("undici:request:headers").subscribe(observe);
  try {
    const response = await undiciRequest(`https://api.cloudflare.com${target}`, { method: "POST", dispatcher,
      headers: { authorization: "Bearer synthetic-secret" }, body: '{"manifest":{}}' });
    await response.body.dump();
    assert.equal(observed.length, 1);
    assert.equal(observed[0].httpStatus, 503);
    assert.equal(observed[0].cfRay, "1234567890abcdef-LHR");
    assert.doesNotMatch(JSON.stringify(observed), /synthetic-secret|manifest|authorization/i);
  } finally {
    channel("undici:request:headers").unsubscribe(observe);
    await dispatcher.close();
    await new Promise(resolve => server.close(resolve));
  }
});

test("session observer emits only validated metadata and never reads credentials/body", () => {
  const target = "/client/v4/accounts/synthetic/workers/scripts/synthetic/assets-upload-session";
  const request = { origin: "https://api.cloudflare.com", method: "POST", path: target,
    get headers() { throw Error("must not inspect headers"); }, get body() { throw Error("must not consume body"); } };
  const response = { statusCode: 503, headers: [Buffer.from("cf-ray"), Buffer.from("1234567890abcdef-LHR"),
    "CF-Auditlog-ID", "12345678-1234-1234-1234-123456789abc", "Retry-After", "30", "Set-Cookie", "secret-cookie"] };
  const metadata = sessionMetadata({ request, response }, target);
  assert.equal(metadata.httpStatus, 503);
  assert.equal(metadata.cfRay, "1234567890abcdef-LHR");
  assert.equal(metadata.retryAfter, "30");
  assert(!JSON.stringify(metadata).includes("secret"));
  assert.equal(sessionMetadata({ request: { origin: "https://other.invalid", method: "POST", path: target }, response }, target), null);
  for (const value of ["Bearer secret-token", "eyJhbGci.secret.signature", "customer@example.test", "1234567890abcdef-LHR\nsecret"]) {
    const unsafe = sessionMetadata({ request, response: { statusCode: "secret", headers: ["cf-ray", value, "cf-auditlog-id", value, "retry-after", value] } }, target);
    assert.equal(unsafe.httpStatus, "unavailable");
    assert.equal(unsafe.cfRay, "unavailable"); assert.equal(unsafe.cfAuditlogId, "unavailable"); assert.equal(unsafe.retryAfter, "unavailable");
  }
});

test("upload failure is sanitized, stops the caller, and successful output still validates", () => {
  const originalSpawn = childProcess.spawnSync;
  const originalLog = console.log;
  const originalCwd = process.cwd();
  const directory = mkdtempSync(join(tmpdir(), "lilai-upload-mock-"));
  mkdirSync(join(directory, "node_modules/wrangler"), { recursive: true });
  copyFileSync("node_modules/wrangler/package.json", join(directory, "node_modules/wrangler/package.json"));
  const wranglerSource = readFileSync("node_modules/wrangler/wrangler-dist/cli.js", "utf8");
  process.chdir(directory);
  mkdirSync(".cloudflare/release", { recursive: true });
  const output = join(directory, "upload.ndjson");
  const diagnosticPath = `.cloudflare/release/${baseline.platform}-upload-diagnostic.json`;
  const logs = [];
  let success = false, activated = false, backend = false, calls = 0;
  console.log = value => logs.push(value);
  childProcess.spawnSync = (command, args, options) => {
    calls++;
    assert.equal(command, process.execPath);
    assert(args.includes("--import"));
    assert.equal(options.stdio, "pipe");
    assert.equal(options.env.WRANGLER_WRITE_LOGS, "false");
    assert.equal(options.env.WRANGLER_LOG_SANITIZE, "true");
    assert.equal(options.env.RELEASE_SESSION_PATH, `/client/v4/accounts/${baseline.account_id}/workers/scripts/${baseline.platform}/assets-upload-session`);
    writeFileSync(options.env.RELEASE_SESSION_OBSERVER_FILE, JSON.stringify({ utc: new Date().toISOString(), httpStatus: 503, cfRay: "1234567890abcdef-LHR", cfAuditlogId: "unavailable", retryAfter: "30" }) + "\n");
    if (success) writeFileSync(output, JSON.stringify({ type: "version-upload", version: 1, worker_name: baseline.platform, version_id: baseline.versions[baseline.platform] }) + "\n");
    return { status: success ? 0 : 1, stdout: "Authorization: Bearer synthetic-secret", stderr: "JWT synthetic-jwt Cookie synthetic-cookie customer@example.test [code: 10013]" };
  };
  syncBuiltinESMExports();
  try {
    const deploy = () => {
      run(["versions", "upload", "--config", platformConfig], { WRANGLER_OUTPUT_FILE_PATH: output });
      const version = uploadedVersion(readFileSync(output, "utf8"), baseline.platform);
      activated = true;
      return version;
    };
    assert.throws(() => { deploy(); backend = true; }, /Wrangler versions upload failed/);
    assert.equal(calls, 1); assert.equal(activated, false); assert.equal(backend, false);
    const diagnostic = JSON.parse(readFileSync(diagnosticPath, "utf8"));
    assert.equal(diagnostic.cloudflareErrorCode, "10013");
    assert.equal(diagnostic.sessions[0].httpStatus, 503);
    assert.equal(diagnostic.manifestFiles, "unavailable");
    assert.doesNotMatch(logs.join("\n") + JSON.stringify(diagnostic), /synthetic-secret|synthetic-jwt|synthetic-cookie|customer@|Authorization/);
    success = true;
    assert.equal(deploy(), baseline.versions[baseline.platform]);
    assert.match(wranglerSource, /type: "version-upload",\s*version: 1,\s*worker_name:/);
    assert.match(wranglerSource, /version_id: result.versionId/);
    assert.match(wranglerSource, /undici:request:headers/);
  } finally {
    childProcess.spawnSync = originalSpawn; syncBuiltinESMExports(); console.log = originalLog;
    process.chdir(originalCwd);
    rmSync(directory, { recursive: true, force: true });
  }
});
