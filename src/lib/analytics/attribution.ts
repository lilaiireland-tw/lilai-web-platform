import { META_ASSESSMENT_RELEASE } from "./meta-assessment";
import { captureMetaLanding } from "./meta-identifiers";
import { CONSENT_CHANGE_EVENT, readConsentRecord } from "./consent";
import { PUBLIC_SITE_URL } from "../deployment";
import { UTM_FIELDS, CLICK_FIELDS, APPROVED_ATTRIBUTION_POLICY, ATTRIBUTION_POLICY_VERSION, cleanAttributionHistory, cleanAttributionTouch, emptyAttribution, lastAttribution, submissionAttribution, attributionTag, attributionLandingPath, type Attribution, type AttributionPolicy, type AttributionHistory, type AttributionConsent } from "./attribution-schema";
export { UTM_FIELDS, CLICK_FIELDS, APPROVED_ATTRIBUTION_POLICY };
export type { Attribution, AttributionPolicy };
export const ATTRIBUTION_STORAGE_KEY = "lilai_attribution_v1";
type Consent = { version: string; analytics: boolean; advertising: boolean } | null;
type Environment = { storage: Pick<Storage, "getItem" | "setItem" | "removeItem">; consent: () => Consent; now: () => number };
export type AttributionSnapshot = { data: Attribution | null; capturedAt: number | null; history: AttributionHistory };
export function readAttributionConsent(cookie: string): Consent {
  const record = readConsentRecord(cookie);
  return record ? { version: record.version, ...record.preferences } : null;
}
export function createAttributionTracker(environment: Environment, policy: AttributionPolicy | null) {
  const snapshots = new Set<AttributionSnapshot>();
  let selected: Consent = null;
  function permissions(): AttributionConsent {
    try { selected = environment.consent(); } catch { selected = null; }
    const valid = policy?.consentVersion === "v2" && policy.enabled !== false && selected?.version === "v2";
    return { version: selected?.version === "v2" ? "v2" : selected?.version === "v1" ? "v1" : null, policyVersion: ATTRIBUTION_POLICY_VERSION, analytics: !!(valid && selected?.analytics), advertising: !!(valid && selected?.advertising) };
  }
  function empty(consent: AttributionConsent): AttributionHistory { return { version: "attribution.v2", touches: [], truncated: false, consent }; }
  function project(snapshot: AttributionSnapshot, consent: AttributionConsent) {
    snapshot.history = cleanAttributionHistory(snapshot.history, consent, environment.now());
    const last = lastAttribution(snapshot.history);
    snapshot.data = snapshot.history.touches.length ? last : null;
    snapshot.capturedAt = last.source_captured_at ? Date.parse(last.source_captured_at) : null;
    if (!snapshot.data) snapshots.delete(snapshot);
    return snapshot;
  }
  function read(): AttributionHistory {
    const consent = permissions();
    for (const snapshot of snapshots) project(snapshot, consent);
    let history = empty(consent);
    try {
      const raw = environment.storage.getItem(ATTRIBUTION_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        // Only a legal v2 single snapshot can migrate; v1 never grants the new purpose.
        const migrated = saved?.version === "v2" && Number.isSafeInteger(saved.capturedAt) && saved.data?.source_captured_at === new Date(saved.capturedAt).toISOString()
          ? { version: "attribution.v2", touches: [{ ...saved.data, touch_id: `legacy_${saved.capturedAt}` }] } : saved;
        history = cleanAttributionHistory(migrated, consent, environment.now());
      }
      if (history.touches.length) environment.storage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(history));
      else environment.storage.removeItem(ATTRIBUTION_STORAGE_KEY);
    } catch { try { environment.storage.removeItem(ATTRIBUTION_STORAGE_KEY); } catch { /* Optional storage. */ } }
    return history;
  }
  return {
    sync: read,
    capture(url: URL, handled = false): boolean {
      const history = read();
      if (handled) return true;
      const data = emptyAttribution();
      for (const field of [...UTM_FIELDS, ...CLICK_FIELDS]) data[field] = url.searchParams.getAll(field).length === 1 ? attributionTag(url.searchParams.get(field), CLICK_FIELDS.includes(field as typeof CLICK_FIELDS[number])) : null;
      if (![...UTM_FIELDS, ...CLICK_FIELDS].some(field => data[field])) return false;
      const consent = history.consent;
      if (!consent.analytics && !consent.advertising) return selected?.version === "v2";
      data.landing_path = attributionLandingPath(url.pathname);
      data.source_captured_at = new Date(environment.now()).toISOString();
      const touch = cleanAttributionTouch({ ...data, touch_id: crypto.randomUUID() }, consent, environment.now());
      if (touch) {
        const next = cleanAttributionHistory({ ...history, touches: [...history.touches, touch] }, consent, environment.now());
        try { environment.storage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(next)); } catch { /* Tracking cannot prevent a service. */ }
      }
      return true;
    },
    snapshot(previous?: AttributionSnapshot | null): AttributionSnapshot {
      const history = read();
      const snapshot = previous ?? { data: null, capturedAt: null, history };
      project(snapshot, history.consent);
      if (snapshot.data) snapshots.add(snapshot);
      return snapshot;
    },
  };
}
let browserTracker: ReturnType<typeof createAttributionTracker> | undefined;
let lastEntry: { url: URL; handled: boolean } | undefined;
export function getAttributionTracker() {
  browserTracker ??= createAttributionTracker({ storage: {
    getItem: key => window.localStorage.getItem(key), setItem: (key, value) => window.localStorage.setItem(key, value), removeItem: key => window.localStorage.removeItem(key),
  }, consent: () => readAttributionConsent(document.cookie), now: Date.now }, APPROVED_ATTRIBUTION_POLICY);
  return browserTracker;
}
export function captureAttributionEntry(tracker = getAttributionTracker()) {
  if (META_ASSESSMENT_RELEASE) captureMetaLanding();
  const url = new URL(window.location.href);
  const entryUrl = url.href.split("#", 1)[0];
  // Native hash/back navigation can create state without our marker; the same document is not a new arrival.
  const sameEntry = lastEntry?.handled && lastEntry.url.href.split("#", 1)[0] === entryUrl;
  const stateHandled = window.history.state?.lilaiAttributionHandled &&
    (window.history.state.lilaiAttributionUrl === entryUrl || (!lastEntry && !window.history.state.lilaiAttributionUrl));
  const handled = tracker.capture(url, !!stateHandled || !!sameEntry);
  if (handled) window.history.replaceState({ ...window.history.state, lilaiAttributionHandled: true, lilaiAttributionUrl: entryUrl }, "");
  lastEntry = { url, handled };
}
export function syncAttributionEntryUrl() {
  if (!lastEntry) return;
  const url = new URL(window.location.href);
  lastEntry = { ...lastEntry, url };
  if (lastEntry.handled) window.history.replaceState({ ...window.history.state, lilaiAttributionHandled: true, lilaiAttributionUrl: url.href.split("#", 1)[0] }, "");
}
export function startAttributionCapture(tracker = getAttributionTracker()) {
  const sync = () => captureAttributionEntry(tracker);
  const storage = () => { tracker.sync(); };
  sync();
  window.addEventListener(CONSENT_CHANGE_EVENT, sync); window.addEventListener("storage", storage); window.addEventListener("pageshow", sync);
  return () => { window.removeEventListener(CONSENT_CHANGE_EVENT, sync); window.removeEventListener("storage", storage); window.removeEventListener("pageshow", sync); };
}
export function legacySignupAttribution(snapshot: AttributionSnapshot) {
  const { landingPath, ...fields } = submissionAttribution(snapshot.data, snapshot.history);
  return { ...Object.fromEntries(Object.entries(fields).filter(([key]) => key !== "attributionHistory").map(([key,value]) => [key, value ?? ""])),
    attributionHistory: snapshot.history, landingPageUrl: landingPath ? `${PUBLIC_SITE_URL}${landingPath}` : "" } as Record<Exclude<keyof ReturnType<typeof submissionAttribution>, "landingPath" | "attributionHistory"> | "landingPageUrl", string> & { attributionHistory: AttributionHistory };
}
