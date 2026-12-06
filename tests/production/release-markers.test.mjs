import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { build } from "esbuild";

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
