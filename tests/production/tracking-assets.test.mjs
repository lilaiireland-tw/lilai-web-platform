import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { packageTrackingAssets, assertTrackingBuild, trackingLoader, verifyTrackingAssets } from "../../scripts/production/tracking-assets.mjs";

function fixture(run) {
  const directory = mkdtempSync(join(tmpdir(), "lilai-tracking-"));
  const cwd = process.cwd();
  const keys = ["GITHUB_SHA", "NEXT_PUBLIC_ATTRIBUTION_RELEASE", "NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE", "NEXT_PUBLIC_META_ASSESSMENT_RELEASE"];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  try {
    process.chdir(directory);
    Object.assign(process.env, { GITHUB_SHA: "a".repeat(40), NEXT_PUBLIC_ATTRIBUTION_RELEASE: "agreement-reference.v2.1", NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE: "google.v3", NEXT_PUBLIC_META_ASSESSMENT_RELEASE: "disabled" });
    mkdirSync(".next/attribution-entry", { recursive: true });
    mkdirSync(".open-next/assets", { recursive: true });
    writeFileSync(".next/BUILD_ID", "build-a\n");
    const files = ["js", "css"].map(ext => {
      const path = `.next/attribution-entry/attribution-entry.${ext}`;
      const body = ext === "js" ? "/* synthetic runtime */" : ":root{--synthetic:1}";
      writeFileSync(path, body);
      return { path, bytes: Buffer.byteLength(body), sha256: createHash("sha256").update(body).digest("hex") };
    });
    writeFileSync(".next/attribution-entry/manifest.json", JSON.stringify({ commit: "a".repeat(40), nextBuildId: "build-a", release: "agreement-reference.v2.1", googleConsentRelease: "google.v3", metaAssessmentRelease: "disabled", ga4MeasurementId: "G-06M3GS0WS0", files }));
    return run(packageTrackingAssets());
  } finally {
    process.chdir(cwd);
    for (const key of keys) if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key];
    rmSync(directory, { recursive: true, force: true });
  }
}

test("production package binds source JS/CSS, commit, build and all release markers without public extras", () => fixture(manifest => {
  assert.deepEqual(assertTrackingBuild(), manifest);
  assert.equal(manifest.assets.length, 4);
  for (const key of ["NEXT_PUBLIC_ATTRIBUTION_RELEASE", "NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE", "NEXT_PUBLIC_META_ASSESSMENT_RELEASE", "GITHUB_SHA"]) {
    const previous = process.env[key]; process.env[key] = "wrong";
    assert.throws(() => assertTrackingBuild(), undefined, key); process.env[key] = previous;
  }
  for (const file of manifest.assets) {
    const path = ".open-next/assets" + file.url;
    const original = readFileSync(path); writeFileSync(path, "stale");
    assert.throws(() => assertTrackingBuild()); writeFileSync(path, original);
  }
  const source = manifest.files[0].path;
  const original = readFileSync(source); writeFileSync(source, "stale");
  assert.throws(() => assertTrackingBuild()); writeFileSync(source, original);
  writeFileSync(".open-next/assets/assets/tracking/secret.map", "not permitted");
  assert.throws(() => assertTrackingBuild());
}));

test("loader pins one integrity-checked pair, waits for CSS, and avoids duplicate/native mounts", () => fixture(manifest => {
  const code = trackingLoader(manifest);
  for (const native of [false, true]) {
    const appended = [];
    const window = {};
    const document = { getElementById: id => native && id === "lilai-google-consent-default" ? {} : null,
      createElement: tag => ({ tag }), head: { append: element => appended.push(element) } };
    const context = { window, document, location: { origin: "https://lilaiireland.com" }, console };
    runInNewContext(code, context); runInNewContext(code, context);
    assert.equal(appended.length, native ? 0 : 1);
    if (native) continue;
    const css = appended[0];
    assert.equal(css.tag, "link"); assert.match(css.href, new RegExp(`/${manifest.version}/.*\\.css$`));
    assert.match(css.integrity, /^sha256-/);
    css.onload();
    assert.equal(appended.length, 2);
    assert.equal(appended[1].type, "module");
    assert.match(appended[1].src, new RegExp(`/${manifest.version}/.*\\.js$`));
    assert.match(appended[1].integrity, /^sha256-/);
  }
}));

test("served release verification rejects stale bytes, wrong MIME/cache, redirects and missing-asset HTML fallback", async () => {
  // Capture fixture bytes before cleanup; no real network or production data.
  const data = fixture(manifest => ({ manifest, bodies: Object.fromEntries(manifest.assets.map(file => [file.url, readFileSync(".open-next/assets" + file.url, "utf8")])) }));
  for (const mode of ["ok", "hash", "mime", "cache", "redirect", "fallback", "manifest"]) {
    const request = async path => {
      const isManifest = path.endsWith("manifest.json");
      const missing = path.endsWith("missing.js") || path.includes("/" + "0".repeat(64) + "/");
      return { status: missing ? mode === "fallback" ? 200 : 404 : 200,
        redirects: mode === "redirect" ? [{ status: 302 }] : [],
        type: mode === "mime" ? "text/html" : isManifest ? "application/json" : path.endsWith(".css") ? "text/css" : "text/javascript",
        cacheControl: mode === "cache" ? "public, max-age=86400" : path.includes(`/${data.manifest.version}/`) ? "public, max-age=31536000, immutable" : "no-store",
        body: isManifest ? JSON.stringify(mode === "manifest" ? { ...data.manifest, version: "stale" } : data.manifest) : mode === "hash" ? "stale" : data.bodies[path] ?? "" };
    };
    if (mode === "ok") assert.deepEqual(await verifyTrackingAssets(request, data.manifest), data.manifest);
    else await assert.rejects(verifyTrackingAssets(request, data.manifest), undefined, mode);
  }
});

test("candidate packaging precedes audit/upload and public/private runtime boundaries remain explicit", () => {
  const build = readFileSync("scripts/cloudflare-production.ts", "utf8");
  assert(build.indexOf('"scripts/build-attribution-entry.ts"') < build.indexOf('"scripts/production/tracking-assets.mjs"'));
  for (const workflow of ["production-private-deploy.yml", "production-deploy.yml"]) {
    const yaml = readFileSync(`.github/workflows/${workflow}`, "utf8");
    assert(yaml.indexOf("cf:build:production-platform") < yaml.indexOf("tracking-assets.mjs check"));
  }
  for (const path of ["src/app/layout.tsx", "src/components/language-school-signup/LanguageSchoolSignupPage.tsx"]) {
    assert.doesNotMatch(readFileSync(path, "utf8"), /assets\/tracking\/|integrations\/attribution-entry/);
  }
  assert.match(readFileSync("src/integrations/attribution-entry.tsx", "utf8"), /!document.getElementById\("lilai-google-consent-default"\)/);
  assert.match(readFileSync("scripts/build-attribution-entry.ts", "utf8"), /sourcemap: false/);
});
