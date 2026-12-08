import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { approvedAttributionRelease, assertAttributionRelease, assertVersionBinding } from "../../scripts/production/lib.mjs";

test("compiled public marker authorizes only the approved release and current purpose consent", async () => {
  for (const marker of ["", "disabled", "agreement-reference.v2.1"]) {
    const result = await build({ entryPoints: ["src/lib/analytics/attribution-schema.ts"], bundle: true, write: false,
      platform: "node", format: "esm", define: { "process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE": JSON.stringify(marker) } });
    const policy = await import("data:text/javascript;base64," + Buffer.from(result.outputFiles[0].text).toString("base64"));
    assert.equal(policy.APPROVED_ATTRIBUTION_POLICY.enabled, marker === "agreement-reference.v2.1");
    assert.equal(policy.APPROVED_ATTRIBUTION_POLICY.retentionMs, 15552000000);
    assert.equal(policy.attributionConsent("lilai_consent_v1=v2.110").analytics, marker === "agreement-reference.v2.1");
    assert.equal(policy.attributionConsent("lilai_consent_v1=v2.000").analytics, false);
    assert.equal(policy.attributionConsent("lilai_consent_v1=v1.111").analytics, false);
  }
  for (const file of ["production-deploy.yml", "production-private-deploy.yml"]) {
    const workflow = readFileSync(`.github/workflows/${file}`, "utf8");
    assert.match(workflow, /NEXT_PUBLIC_ATTRIBUTION_RELEASE: \$\{\{ vars.NEXT_PUBLIC_ATTRIBUTION_RELEASE \}\}/);
    assert.match(workflow, /cf:build:production-platform/);
  }
  const builder = readFileSync("scripts/cloudflare-production.ts", "utf8");
  assert.match(builder, /\.\.\.process.env,[\s\S]*\.\.\.config.vars/);
  assert.match(builder, /env: commandEnv/);
  assert.match(builder, /run\("node_modules\/tsx\/dist\/cli.mjs", \["scripts\/build-attribution-entry.ts"\]\)/);
});

test("the production release requires the same approved marker and verifies the uploaded Signup binding", (t) => {
  const inheritedMarker = process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE;
  t.after(() => {
    if (inheritedMarker === undefined) delete process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE;
    else process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE = inheritedMarker;
  });
  delete process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE;
  const history = readFileSync("src/lib/analytics/attribution-history.ts", "utf8");
  assert.match(history, new RegExp(`ATTRIBUTION_POLICY_VERSION = "${approvedAttributionRelease}"`));
  assert.equal(assertAttributionRelease(approvedAttributionRelease), approvedAttributionRelease);
  for (const marker of [undefined, "", "disabled", "agreement-reference.v1", "other"]) {
    assert.throws(() => assertAttributionRelease(marker));
  }
  assert.throws(() => assertAttributionRelease());
  process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE = "other";
  assert.throws(() => assertAttributionRelease());
  process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE = approvedAttributionRelease;
  assert.equal(assertAttributionRelease(), approvedAttributionRelease);
  assert.doesNotThrow(() => assertVersionBinding({ resources: { bindings: [
    { name: "ATTRIBUTION_RELEASE", type: "plain_text", text: approvedAttributionRelease },
  ] } }, "ATTRIBUTION_RELEASE", approvedAttributionRelease));
  for (const bindings of [[],
    [{ name: "ATTRIBUTION_RELEASE", type: "plain_text", text: "agreement-reference.v1" }],
    [{ name: "ATTRIBUTION_RELEASE", type: "secret_text", text: approvedAttributionRelease }],
    [{ name: "ATTRIBUTION_RELEASE", type: "plain_text", text: approvedAttributionRelease },
      { name: "ATTRIBUTION_RELEASE", type: "plain_text", text: "agreement-reference.v1" }]]) {
    assert.throws(() => assertVersionBinding({ resources: { bindings } }, "ATTRIBUTION_RELEASE", approvedAttributionRelease));
  }
  const release = readFileSync("scripts/production/release.mjs", "utf8");
  assert.match(release, /assertAttributionRelease\(\);[\s\S]*assertSource\(\)/);
  assert.match(release, /\["--var", `ATTRIBUTION_RELEASE:\$\{attributionRelease\}`\]/);
  assert.match(release, /assertVersionBinding\(uploaded, "ATTRIBUTION_RELEASE", attributionRelease\);[\s\S]*await api\(`\$\{scriptPath\(name\)\}\/deployments`/);
  const signup = readFileSync("worker/signup/routes/applications.ts", "utf8");
  assert.match(signup, /env\.ATTRIBUTION_RELEASE === ATTRIBUTION_POLICY_VERSION/);
});
