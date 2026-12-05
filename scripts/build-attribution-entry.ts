import assert from "node:assert/strict";
import { build } from "esbuild";

async function main() {
  // esbuild is already installed by tsx; no new dependency or deployment step.
  const result = await build({
    entryPoints: ["src/integrations/attribution-entry.tsx"],
    outdir: ".next/attribution-entry",
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2020",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    minify: true,
    metafile: true,
  });
  const outputs = Object.keys(result.metafile!.outputs);
  assert.ok(outputs.some(path => path.endsWith("attribution-entry.js")));
  assert.ok(outputs.some(path => path.endsWith("attribution-entry.css")));
  assert.ok(Object.keys(result.metafile!.inputs).some(path => path.endsWith("analytics/attribution.ts")));
  assert.ok(Object.keys(result.metafile!.inputs).some(path => path.endsWith("analytics/CookieConsent.tsx")));
  console.log("PASS shared WordPress/Signup JS + CSS built locally in .next/attribution-entry (not uploaded)");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
