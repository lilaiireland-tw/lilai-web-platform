import assert from "node:assert/strict";
import test from "node:test";
import { DISCOVERY_CODES, toggleDiscoveryChannel, legacyAssessmentDiscovery, DCARD_EXPOSURE_CODES } from "../../src/lib/discovery";
import { ACTIVE_CONSENT_VERSION, NEW_CONSENT_VERSION, ACCEPTED_PREFERENCES, REJECTED_PREFERENCES, readConsentCookie, readCurrentConsentCookie, parseConsent, readConsentRecord, saveConsentCookie, encodeConsent } from "../../src/lib/analytics/consent";
import { calcDimensions, classifyLead, classifyStage, getRouteRecommendation } from "../../src/lib/consult/assessment";

test("shared survey: all 12 codes, canonical order, toggle removal, unknown exclusive and empty optional", () => {
  assert.deepEqual(DISCOVERY_CODES, ["instagram", "threads", "facebook", "google_website", "google_ads", "dcard", "line_community", "youtube", "referral", "accupass", "other", "unknown"]);
  let selected: typeof DISCOVERY_CODES = [];
  for (const code of DISCOVERY_CODES.filter(code => code !== "unknown")) selected = toggleDiscoveryChannel(selected, code);
  assert.deepEqual(selected, DISCOVERY_CODES.filter(code => code !== "unknown"));
  selected = toggleDiscoveryChannel(selected, "unknown");
  assert.deepEqual(selected, ["unknown"]);
  assert.deepEqual(toggleDiscoveryChannel(selected, "unknown"), []);
  assert.deepEqual(toggleDiscoveryChannel(selected, "dcard"), ["dcard"]);
  assert.deepEqual(toggleDiscoveryChannel(["instagram", "dcard"], "dcard"), ["instagram"]);
});

test("v1 payload preserves supported answers, null exposure and withholds an unsupported answer whole", () => {
  assert.deepEqual(legacyAssessmentDiscovery([], "stale"), { discoveryChannels: [], discoveryOther: "", dcardExposure: null });
  assert.deepEqual(legacyAssessmentDiscovery(["instagram", "dcard", "other"], "  source  "), { discoveryChannels: ["instagram", "dcard", "other"], discoveryOther: "source", dcardExposure: null });
  assert.deepEqual(legacyAssessmentDiscovery(["instagram", "dcard", "google_ads", "other"], "source"), { discoveryChannels: [], discoveryOther: "", dcardExposure: null });
  assert.deepEqual(legacyAssessmentDiscovery(["line_community"], ""), { discoveryChannels: [], discoveryOther: "", dcardExposure: null });
  assert.deepEqual(DCARD_EXPOSURE_CODES, ["yes", "maybe_dcard", "maybe_other", "no_recall"]);
  const withSurvey: Record<string, unknown> = { discoveryChannels: DISCOVERY_CODES, discoveryOther: "synthetic", dcardExposure: null };
  for (const score of [calcDimensions, classifyLead, classifyStage, getRouteRecommendation]) {
    assert.deepEqual(score({}), score(withSurvey));
  }
});

test("v2 reader/writer ready; legacy evidence cannot authorize new purposes or migrate on read", () => {
  assert.equal(ACTIVE_CONSENT_VERSION, "v1", "new purposes remain behind approval gate");
  const documentRef = { cookie: `lilai_consent_v1=${encodeConsent(ACCEPTED_PREFERENCES)}` };
  const original = documentRef.cookie;
  assert.deepEqual(readConsentCookie(original), ACCEPTED_PREFERENCES);
  assert.equal(readCurrentConsentCookie(original, NEW_CONSENT_VERSION), null);
  assert.equal(documentRef.cookie, original);
  saveConsentCookie(documentRef, ACCEPTED_PREFERENCES, NEW_CONSENT_VERSION);
  assert.match(documentRef.cookie, /^lilai_consent_v1=v2\.111; Path=\/; Max-Age=15552000; SameSite=Lax; Secure$/);
  assert.deepEqual(readCurrentConsentCookie(documentRef.cookie, NEW_CONSENT_VERSION), ACCEPTED_PREFERENCES);
  assert.deepEqual(readConsentCookie(documentRef.cookie), ACCEPTED_PREFERENCES);
  saveConsentCookie(documentRef, REJECTED_PREFERENCES, NEW_CONSENT_VERSION);
  assert.deepEqual(readConsentCookie(documentRef.cookie), REJECTED_PREFERENCES);
  assert.equal(readConsentRecord("lilai_consent_v1=%invalid"), null);
  assert.equal(parseConsent("v3.111"), null);
  assert.equal(parseConsent("v2.101")?.personalization, false);
});
