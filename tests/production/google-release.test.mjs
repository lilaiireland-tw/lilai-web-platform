import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { assertGoogleRelease, assertGoogleBuild, verifyGooglePages } from "../../scripts/production/google-release.mjs";

test("Google release refuses absent/disabled/unreviewed markers", () => {
  for (const value of ["", "disabled", "google.v2", "google.v3 "]) assert.throws(() => assertGoogleRelease(value));
  assert.equal(assertGoogleRelease("google.v3"), "google.v3");
  for (const file of ["production-deploy.yml", "production-private-deploy.yml"]) {
    assert.match(readFileSync(`.github/workflows/${file}`, "utf8"), /NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE: \$\{\{ vars.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE \}\}/);
  }
});

test("forward release checks served public markers; stale pages cannot become verified", async () => {
  const previous = process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE;
  process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE = "google.v3";
  try {
    const calls = [];
    const request = async (path, init) => { calls.push([path, init]); return { status: 200, body: '<meta name="lilai-google-consent-release" content="google.v3"/>' }; };
    assert.equal((await verifyGooglePages(request)).length, 3);
    assert.deepEqual(calls.map(([path]) => path), ["/", "/consult", "/language-school-signup/"]);
    assert(calls.every(([, init]) => !init.method && init.headers["Cache-Control"] === "no-cache"));
    await assert.rejects(verifyGooglePages(async () => ({ status: 200, body: '<meta name="lilai-google-consent-release" content="disabled"/>' })));
    await assert.rejects(verifyGooglePages(async () => ({ status: 503, body: "" })));
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE;
    else process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE = previous;
  }
});

test("release preflight proves compiled Next/Signup and same-build WP asset parity", () => {
  const previous = process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE;
  process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE = "google.v3";
  try {
    const files = Object.fromEntries(["js", "css"].map(ext => [`.next/attribution-entry/attribution-entry.${ext}`, ext]));
    const manifest = { googleConsentRelease: "google.v3", nextBuildId: "build-a", files: Object.entries(files).map(([path, body]) => ({ path, sha256: createHash("sha256").update(body).digest("hex") })) };
    const fixture = { ...files, ".next/BUILD_ID": "build-a\n", ...Object.fromEntries(["index", "consult", "language-school-signup"].map(page => [`.next/server/app/${page}.html`, '<meta name="lilai-google-consent-release" content="google.v3"/>'])) };
    const read = path => path.endsWith("manifest.json") ? JSON.stringify(manifest) : fixture[path];
    assert.equal(assertGoogleBuild(read), "google.v3");
    for (const key of ["googleConsentRelease", "nextBuildId"]) {
      const saved = manifest[key]; manifest[key] = "wrong";
      assert.throws(() => assertGoogleBuild(read)); manifest[key] = saved;
    }
    fixture[".next/server/app/language-school-signup.html"] = '<meta name="lilai-google-consent-release" content="disabled"/>';
    assert.throws(() => assertGoogleBuild(read));
    fixture[".next/server/app/language-school-signup.html"] = fixture[".next/server/app/index.html"];
    fixture[manifest.files[0].path] = "stale asset";
    assert.throws(() => assertGoogleBuild(read));
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE;
    else process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE = previous;
  }
});
