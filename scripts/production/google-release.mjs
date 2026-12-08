import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export function assertGoogleRelease(value = process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE) {
  assert.equal(value, "google.v3", "Production Google consent marker missing/unapproved; Alex must approve google.v3 before release");
  return value;
}

export function assertGoogleBuild(read = path => readFileSync(path, "utf8")) {
  const marker = assertGoogleRelease();
  const manifest = JSON.parse(read(".next/attribution-entry/manifest.json"));
  assert.equal(manifest.googleConsentRelease, marker, "WP bundle Google marker differs from release");
  assert.equal(manifest.nextBuildId, read(".next/BUILD_ID").trim(), "WP bundle belongs to a different Next build");
  // Signup is served by this same Next build, with the shared root head/runtime.
  for (const page of ["index", "consult", "language-school-signup"]) {
    assert.match(read(`.next/server/app/${page}.html`), /<meta name="lilai-google-consent-release" content="google\.v3"\s*\/>/,
      `${page}: compiled Google marker missing`);
  }
  assert.equal(manifest.files.length, 2, "Expected shared JS/CSS only");
  assert.deepEqual(manifest.files.map(file => file.path).sort(), [".next/attribution-entry/attribution-entry.css", ".next/attribution-entry/attribution-entry.js"]);
  for (const file of manifest.files) {
    assert.match(file.path, /^\.next\/attribution-entry\/attribution-entry\.(js|css)$/);
    assert.equal(createHash("sha256").update(read(file.path)).digest("hex"), file.sha256, "Shared asset hash mismatch");
  }
  return marker;
}

export async function verifyGooglePages(request) {
  const marker = assertGoogleRelease();
  const pages = [];
  for (const path of ["/", "/consult", "/language-school-signup/"]) {
    const result = await request(path, { headers: { "Cache-Control": "no-cache" } });
    assert.equal(result.status, 200, `${path}: Google release verification HTTP failure`);
    assert.match(result.body, /<meta name="lilai-google-consent-release" content="google\.v3"\s*\/>/,
      `${path}: served Google marker missing/stale`);
    pages.push({ path, marker });
  }
  return pages;
}
