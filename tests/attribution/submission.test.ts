import assert from "node:assert/strict";
import { test } from "node:test";
import { sanitizeAttribution, APPROVED_ATTRIBUTION_POLICY } from "../../src/lib/analytics/attribution-schema";

const now = Date.parse("2026-12-05T12:00:00.000Z");
const policy = { consentVersion: "v2", retentionMs: 86400000 };
const sourceInput = {
  utmSource: "google", utmMedium: "cpc", utmCampaign: "25plus8", utmContent: "ad_a", utmTerm: "ireland",
  gclid: "click_a", gbraid: "braid_a", wbraid: "web_a", landingPath: "/ireland-25-plus-8",
  sourceCapturedAt: "2026-12-05T11:00:00.000Z",
};

test("receiving cookie/version gates every source field; legacy preferences never grant the new purpose", () => {
  assert.equal(APPROVED_ATTRIBUTION_POLICY.retentionMs, 180 * 86400000);
  assert.equal(APPROVED_ATTRIBUTION_POLICY.enabled, false);
  for (const cookie of ["", "lilai_consent_v1=v1.111", "lilai_consent_v1=v2.000", "lilai_consent_v1=%invalid"]) {
    const data = sanitizeAttribution({ ...sourceInput, consent: true, attributionStatus: "captured" }, cookie, policy, now);
    assert.equal(data.attributionStatus, "not_authorized");
    assert(Object.entries(data).every(([key, value]) => ["attributionStatus", "attributionHistory"].includes(key) || value === null));
  }
  assert.equal(sanitizeAttribution(sourceInput, "lilai_consent_v1=v2.111").attributionStatus, "not_authorized");
  for (const [key, value] of Object.entries(sourceInput)) assert.equal(sanitizeAttribution(sourceInput, "lilai_consent_v1=v2.111", policy, now)[key as keyof typeof sourceInput], value);
  const analytics = sanitizeAttribution(sourceInput, "lilai_consent_v1=v2.100", policy, now);
  assert.equal(analytics.utmSource, "google"); assert.equal(analytics.gclid, null); assert.equal(analytics.wbraid, null);
  const ads = sanitizeAttribution(sourceInput, "lilai_consent_v1=v2.010", policy, now);
  assert.equal(ads.gbraid, "braid_a"); assert.equal(ads.utmSource, null); assert.equal(ads.sourceCapturedAt, sourceInput.sourceCapturedAt); assert.equal(ads.landingPath, null);
});

test("invalid, expired, future or malicious tracking is discarded without blocking a required service", () => {
  for (const sourceCapturedAt of ["invalid", "2026-12-05T13:00:00.000Z", "2026-06-05T12:00:00.000Z", "2026-12-05T11:00:00Z"]) {
    const data = sanitizeAttribution({ ...sourceInput, sourceCapturedAt }, "lilai_consent_v1=v2.111", policy, now);
    assert.equal(data.attributionStatus, "unconfirmed"); assert.equal(data.gclid, null); assert.equal(data.utmSource, null);
  }
  for (const value of ["=IMPORTXML()", "@private.test", "https://evil.test/?token=secret", "a".repeat(257), {}, ["google"]]) {
    const data = sanitizeAttribution({ utmSource: value, gclid: value, landingPath: "/consult?email=private" }, "lilai_consent_v1=v2.111", policy, now);
    assert.equal(data.attributionStatus, "unconfirmed"); assert.equal(data.landingPath, null);
  }
  for (const path of ["/api/consult", "/consult/unsubscribe", "/feedback/token", "//evil.test", "/student@example.test"]) {
    assert.equal(sanitizeAttribution({ ...sourceInput, landingPath: path }, "lilai_consent_v1=v2.111", policy, now).landingPath, null);
  }
  assert.equal(sanitizeAttribution({}, "lilai_consent_v1=v2.111", policy, now).attributionStatus, "unconfirmed");
});
