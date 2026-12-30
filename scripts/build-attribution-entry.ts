import assert from "node:assert/strict";
import { build } from "esbuild";
import { readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import { execFileSync } from "node:child_process";

async function main() {
  const gas = "// Generated from src/lib/analytics/attribution-history.ts; run scripts/build-attribution-entry.ts.\n" +
    ts.transpileModule(readFileSync("src/lib/analytics/attribution-history.ts", "utf8"), {
      compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
    }).outputText.replace(/^export /gm, "");
  assert.ok(!/^import |^export /m.test(gas));
  writeFileSync("scripts/gas/attribution-history.js", gas);
  // Retire the obsolete generated frame even when rebuilding an existing checkout.
  rmSync(".next/attribution-entry/google-measurement.html", { force: true });
  // esbuild is already installed by tsx; no new dependency or deployment step.
  const result = await build({
    entryPoints: ["src/integrations/attribution-entry.tsx"],
    outdir: ".next/attribution-entry",
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2020",
    external: ["/fonts/*"],
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE": JSON.stringify(process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE ?? ""),
      "process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE": JSON.stringify(process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE ?? ""),
      "process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE": JSON.stringify(process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE ?? "disabled"),
      "process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID": JSON.stringify(process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "") },
    minify: true,
    sourcemap: false,
    metafile: true,
  });
  const outputs = Object.keys(result.metafile!.outputs);
  assert.equal(outputs.length, 2, "Shared entry contains only JS/CSS; no measurement frame");
  assert.ok(outputs.some(path => path.endsWith("attribution-entry.js")));
  assert.ok(outputs.some(path => path.endsWith("attribution-entry.css")));
  assert.ok(Object.keys(result.metafile!.inputs).some(path => path.endsWith("analytics/attribution.ts")));
  assert.ok(Object.keys(result.metafile!.inputs).some(path => path.endsWith("analytics/CookieConsent.tsx")));
  assert.ok(Object.keys(result.metafile!.inputs).every(path => !/meta-assessment-server|meta-pageview-server|consult\/proxy|scripts\/gas\//.test(path)), "Server/GAS code must not enter the public bundle");
  const files = outputs.map(path => ({ path, bytes: readFileSync(path).length, sha256: createHash("sha256").update(readFileSync(path)).digest("hex") }));
  writeFileSync(".next/attribution-entry/manifest.json", JSON.stringify({
    commit: process.env.GITHUB_SHA ?? execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    nextBuildId: existsSync(".next/BUILD_ID") ? readFileSync(".next/BUILD_ID", "utf8").trim() : null,
    release: process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE || "disabled",
    googleConsentRelease: process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE || "disabled",
    metaAssessmentRelease: process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE || "disabled",
    ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "", files,
  }, null, 2) + "\n");
  console.log("PASS shared WordPress JS + CSS built in .next/attribution-entry; native Signup uses React");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
