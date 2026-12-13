import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = ".next/attribution-entry";
const assets = ".open-next/assets";
export const trackingPrefix = "/assets/tracking/";
const hash = body => createHash("sha256").update(body).digest("hex");
const receipt = (url, body) => ({ url, bytes: Buffer.byteLength(body), sha256: hash(body) });
const bootstrapCss = "/* Version-neutral entry. The module loads its matching, integrity-checked stylesheet before mounting. */\n";

export function trackingLoader(manifest) {
  const pair = manifest.assets.filter(file => file.url.includes(`/${manifest.version}/`));
  const css = pair.find(file => file.url.endsWith(".css"));
  const js = pair.find(file => file.url.endsWith(".js"));
  return `// Shared tracking build ${manifest.version}; no consent or tracking logic lives in this loader.
if (location.origin === "https://lilaiireland.com" && !document.getElementById("lilai-google-consent-default") && !document.getElementById("lilai-shared-consent") && !window.__lilaiTrackingLoader) {
  window.__lilaiTrackingLoader = ${JSON.stringify(manifest.version)};
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.id = "lilai-tracking-styles";
  css.href = ${JSON.stringify(css.url)};
  css.integrity = ${JSON.stringify("sha256-" + Buffer.from(css.sha256, "hex").toString("base64"))};
  css.crossOrigin = "anonymous";
  css.onload = () => {
    const js = document.createElement("script");
    js.type = "module";
    js.src = ${JSON.stringify(js.url)};
    js.integrity = ${JSON.stringify("sha256-" + Buffer.from(js.sha256, "hex").toString("base64"))};
    js.crossOrigin = "anonymous";
    js.onerror = () => console.error("Shared tracking module unavailable; reload after checking the release.");
    document.head.append(js);
  };
  css.onerror = () => console.error("Shared tracking styles unavailable; tracking was not mounted.");
  document.head.append(css);
}
`;
}

export function packageTrackingAssets() {
  assert(existsSync(assets), "Build OpenNext assets before packaging tracking");
  assert(!existsSync("public/assets/tracking"), "Tracking namespace collides with repository public assets");
  const manifest = JSON.parse(readFileSync(`${source}/manifest.json`, "utf8"));
  assert.equal(manifest.files.length, 2);
  const bodies = ["js", "css"].map(ext => {
    const path = `${source}/attribution-entry.${ext}`;
    const file = manifest.files.find(file => file.path === path);
    const body = readFileSync(path);
    assert(file && file.sha256 === hash(body) && file.bytes === body.length, "Shared source pair is incomplete/stale");
    return { ext, body };
  });
  // Bind both files and build settings to one content-addressed release, never separate latest aliases.
  const version = hash(JSON.stringify(manifest));
  const directory = `${assets}${trackingPrefix}`;
  assert(!existsSync(directory), "Tracking output already exists; require a fresh OpenNext build");
  mkdirSync(`${directory}${version}`, { recursive: true });
  manifest.version = version;
  manifest.assets = bodies.map(({ ext, body }) => receipt(`${trackingPrefix}${version}/attribution-entry.${ext}`, body));
  const loader = trackingLoader(manifest);
  manifest.assets.push(receipt(`${trackingPrefix}attribution-entry.js`, loader), receipt(`${trackingPrefix}attribution-entry.css`, bootstrapCss));
  for (const { ext, body } of bodies) writeFileSync(`${directory}${version}/attribution-entry.${ext}`, body);
  writeFileSync(`${directory}attribution-entry.js`, loader);
  writeFileSync(`${directory}attribution-entry.css`, bootstrapCss);
  const json = JSON.stringify(manifest, null, 2) + "\n";
  writeFileSync(`${directory}manifest.json`, json);
  writeFileSync(`${source}/manifest.json`, json);
  assertTrackingBuild();
  return manifest;
}

export function assertTrackingBuild() {
  const manifest = JSON.parse(readFileSync(`${source}/manifest.json`, "utf8"));
  assert.match(manifest.commit, /^[a-f0-9]{40}$/);
  if (process.env.GITHUB_SHA) assert.equal(manifest.commit, process.env.GITHUB_SHA);
  assert.equal(manifest.nextBuildId, readFileSync(".next/BUILD_ID", "utf8").trim());
  assert.equal(manifest.release, process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE || "disabled");
  assert.equal(manifest.googleConsentRelease, process.env.NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE || "disabled");
  assert.equal(manifest.metaAssessmentRelease, process.env.NEXT_PUBLIC_META_ASSESSMENT_RELEASE || "disabled");
  assert.equal(manifest.ga4MeasurementId, "G-06M3GS0WS0");
  const { version, assets: packaged, ...original } = manifest;
  assert.equal(version, hash(JSON.stringify(original)), "Tracking version does not match source/build receipt");
  assert.deepEqual(packaged.map(file => file.url).sort(), [
    `${trackingPrefix}${version}/attribution-entry.css`, `${trackingPrefix}${version}/attribution-entry.js`,
    `${trackingPrefix}attribution-entry.css`, `${trackingPrefix}attribution-entry.js`,
  ].sort());
  for (const file of manifest.files) {
    assert.match(file.path, /^\.next\/attribution-entry\/attribution-entry\.(js|css)$/);
    assert.deepEqual(receipt(file.path, readFileSync(file.path)), { url: file.path, bytes: file.bytes, sha256: file.sha256 });
    const distributed = packaged.find(asset => asset.url === `${trackingPrefix}${version}/${file.path.split("/").at(-1)}`);
    assert.equal(distributed.sha256, file.sha256);
  }
  for (const file of packaged) assert.deepEqual(receipt(file.url, readFileSync(assets + file.url)), file);
  assert.equal(readFileSync(`${assets}${trackingPrefix}attribution-entry.js`, "utf8"), trackingLoader(manifest));
  assert.equal(readFileSync(`${assets}${trackingPrefix}attribution-entry.css`, "utf8"), bootstrapCss);
  assert.deepEqual(JSON.parse(readFileSync(`${assets}${trackingPrefix}manifest.json`, "utf8")), manifest);
  // Only these five files are public: never publish source maps, GAS, or build/secret files.
  assert.deepEqual(readdirSync(`${assets}${trackingPrefix}`).sort(), [version, "attribution-entry.css", "attribution-entry.js", "manifest.json"].sort());
  assert.deepEqual(readdirSync(`${assets}${trackingPrefix}${version}`).sort(), ["attribution-entry.css", "attribution-entry.js"]);
  return manifest;
}

export async function verifyTrackingAssets(request, expected) {
  const result = await request(`${trackingPrefix}manifest.json`, { headers: { "Cache-Control": "no-cache" } });
  assert.equal(result.status, 200);
  assert.equal(result.redirects.length, 0, "Tracking manifest redirected");
  assert.match(result.type, /^application\/json\b/);
  assert.equal(result.cacheControl, "no-store");
  const manifest = JSON.parse(result.body);
  assert.deepEqual(manifest, expected, "Served tracking build differs from the release evidence");
  for (const file of manifest.assets) {
    const response = await request(file.url, { headers: { "Cache-Control": "no-cache" } });
    assert.equal(response.status, 200, file.url);
    assert.equal(response.redirects.length, 0, "Tracking asset redirected");
    assert.match(response.type, file.url.endsWith(".css") ? /^text\/css\b/ : /^(?:text|application)\/javascript\b/);
    assert.equal(response.cacheControl, file.url.includes(`/${manifest.version}/`) ? "public, max-age=31536000, immutable" : "no-store");
    assert.deepEqual(receipt(file.url, response.body), file, "Served tracking hash/size mismatch");
  }
  const absentVersion = manifest.version === "0".repeat(64) ? "1".repeat(64) : "0".repeat(64);
  for (const path of [`${trackingPrefix}missing.js`, `${trackingPrefix}${absentVersion}/attribution-entry.js`]) {
    const missing = await request(path);
    assert.equal(missing.status, 404, "Missing/old tracking asset must not fall back");
    assert.equal(missing.redirects.length, 0);
  }
  return manifest;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "check") assertTrackingBuild();
  else packageTrackingAssets();
  console.log("PASS same-build shared tracking pair, manifest, hashes and release settings");
}
