import { CONSENT_CHANGE_EVENT, readConsentRecord } from "./consent";
import { PUBLIC_SITE_URL } from "../deployment";

export const ATTRIBUTION_STORAGE_KEY = "lilai_attribution_v1";
export const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export const CLICK_FIELDS = ["gclid", "gbraid", "wbraid"] as const;
export type Attribution = Record<(typeof UTM_FIELDS)[number] | (typeof CLICK_FIELDS)[number] | "landing_path" | "source_captured_at", string | null>;
export type AttributionPolicy = { consentVersion: string; retentionMs: number };
// Alex must approve the purpose/version, policy evidence and retention before enabling capture.
export const APPROVED_ATTRIBUTION_POLICY: AttributionPolicy | null = null;

type Consent = { version: string; analytics: boolean; advertising: boolean } | null;
type Environment = {
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  consent: () => Consent;
  now: () => number;
};
export type AttributionSnapshot = { data: Attribution | null; capturedAt: number | null };

export function readAttributionConsent(cookie: string): Consent {
  const record = readConsentRecord(cookie);
  return record ? { version: record.version, ...record.preferences } : null;
}

function empty(): Attribution {
  return Object.fromEntries([...UTM_FIELDS, ...CLICK_FIELDS, "landing_path", "source_captured_at"].map(key => [key, null])) as Attribution;
}

function tag(value: unknown, click = false): string | null {
  return typeof value === "string" && value.length <= (click ? 256 : 100) &&
    /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(value) ? value : null;
}

function landingPath(path: unknown): string | null {
  return typeof path === "string" && path.length <= 200 && /^\/(?:[a-z0-9_-]+\/?)*$/.test(path) &&
    !/(?:unsubscribe|token|feedback|\/api(?:\/|$)|wp-admin|wp-login|my-account|checkout)/i.test(path) ? path : null;
}

export function createAttributionTracker(environment: Environment, policy: AttributionPolicy | null) {
  let analytics = false;
  let advertising = false;
  const snapshots = new Set<AttributionSnapshot>();

  function permissions() {
    let consent: Consent = null;
    try { consent = environment.consent(); } catch { /* Denied cookie access means no tracking permission. */ }
    const valid = policy && policy.consentVersion !== "v1" && Number.isSafeInteger(policy.retentionMs) && policy.retentionMs > 0 && consent?.version === policy.consentVersion;
    const nextAnalytics = !!(valid && consent?.analytics);
    const nextAdvertising = !!(valid && consent?.advertising);
    analytics = nextAnalytics;
    advertising = nextAdvertising;
    for (const snapshot of snapshots) {
      const expired = snapshot.capturedAt !== null && policy && environment.now() - snapshot.capturedAt >= policy.retentionMs;
      snapshot.data = expired ? null : snapshot.data && redact(snapshot.data);
      if (!snapshot.data) { snapshot.capturedAt = null; snapshots.delete(snapshot); }
    }
  }

  function redact(data: Attribution): Attribution | null {
    if (!analytics) {
      for (const field of UTM_FIELDS) data[field] = null;
      data.landing_path = data.source_captured_at = null;
    }
    if (!advertising) for (const field of CLICK_FIELDS) data[field] = null;
    return [...UTM_FIELDS, ...CLICK_FIELDS].some(field => data[field]) ? data : null;
  }

  function remove() { try { environment.storage.removeItem(ATTRIBUTION_STORAGE_KEY); } catch { /* Storage is optional. */ } }

  function read(): { data: Attribution; capturedAt: number } | null {
    permissions();
    try {
      const raw = environment.storage.getItem(ATTRIBUTION_STORAGE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      const now = environment.now();
      if (!policy || saved.version !== policy.consentVersion || !Number.isSafeInteger(saved.capturedAt) ||
          saved.capturedAt > now || now - saved.capturedAt >= policy.retentionMs || !saved.data || typeof saved.data !== "object") {
        remove(); return null;
      }
      const data = empty();
      for (const field of UTM_FIELDS) data[field] = tag(saved.data[field]);
      for (const field of CLICK_FIELDS) data[field] = tag(saved.data[field], true);
      data.landing_path = landingPath(saved.data.landing_path);
      data.source_captured_at = saved.data.source_captured_at === new Date(saved.capturedAt).toISOString() ? saved.data.source_captured_at : null;
      const allowed = redact(data);
      if (!allowed) { remove(); return null; }
      // Persist deletions without renewing the original capture time.
      const cleaned = JSON.stringify({ version: policy.consentVersion, capturedAt: saved.capturedAt, data: allowed });
      if (cleaned !== raw) environment.storage.setItem(ATTRIBUTION_STORAGE_KEY, cleaned);
      return { data: allowed, capturedAt: saved.capturedAt };
    } catch { remove(); return null; }
  }

  return {
    sync: read,
    capture(url: URL, handled = false): boolean {
      read();
      if (handled || !policy || (!analytics && !advertising)) return handled;
      const data = empty();
      // A repeated key is ambiguous; ignore it rather than choosing an attacker-controlled value.
      for (const field of UTM_FIELDS) data[field] = url.searchParams.getAll(field).length === 1 ? tag(url.searchParams.get(field)) : null;
      for (const field of CLICK_FIELDS) data[field] = url.searchParams.getAll(field).length === 1 ? tag(url.searchParams.get(field), true) : null;
      if (![...UTM_FIELDS, ...CLICK_FIELDS].some(field => data[field])) return false;
      const capturedAt = environment.now();
      data.landing_path = landingPath(url.pathname);
      data.source_captured_at = new Date(capturedAt).toISOString();
      const allowed = redact(data);
      // A new campaign replaces the entire previous campaign, even if its only tags are denied.
      remove();
      if (allowed) try {
        environment.storage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify({ version: policy.consentVersion, capturedAt, data: allowed }));
      } catch { /* A blocked browser store must never prevent submitting a form. */ }
      return true;
    },
    snapshot(previous?: AttributionSnapshot | null): AttributionSnapshot {
      const current = read();
      const snapshot = previous ?? { data: current && { ...current.data }, capturedAt: current?.capturedAt ?? null };
      const expired = snapshot.capturedAt !== null && policy && environment.now() - snapshot.capturedAt >= policy.retentionMs;
      snapshot.data = expired ? null : snapshot.data && redact(snapshot.data);
      if (snapshot.data) snapshots.add(snapshot);
      else snapshot.capturedAt = null;
      return snapshot;
    },
  };
}

let browserTracker: ReturnType<typeof createAttributionTracker> | undefined;
export function getAttributionTracker() {
  browserTracker ??= createAttributionTracker({
    // Access localStorage lazily: even its getter can throw in restricted browsers.
    storage: {
      getItem: key => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
      removeItem: key => window.localStorage.removeItem(key),
    },
    consent: () => readAttributionConsent(document.cookie),
    now: Date.now,
  }, APPROVED_ATTRIBUTION_POLICY);
  return browserTracker;
}

export function captureAttributionEntry(tracker = getAttributionTracker()) {
  const handled = tracker.capture(new URL(window.location.href), !!window.history.state?.lilaiAttributionHandled);
  if (handled) window.history.replaceState({ ...window.history.state, lilaiAttributionHandled: true }, "");
}

// Used by Next, WordPress and the independent signup entry; one schema/lifecycle.
export function startAttributionCapture(tracker = getAttributionTracker()) {
  const sync = () => captureAttributionEntry(tracker);
  const storage = () => { tracker.sync(); };
  sync();
  window.addEventListener(CONSENT_CHANGE_EVENT, sync);
  window.addEventListener("storage", storage);
  window.addEventListener("pageshow", sync);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, sync);
    window.removeEventListener("storage", storage);
    window.removeEventListener("pageshow", sync);
  };
}

export function legacySignupAttribution(snapshot: AttributionSnapshot) {
  const data = snapshot.data;
  return {
    utmSource: data?.utm_source ?? "", utmMedium: data?.utm_medium ?? "", utmCampaign: data?.utm_campaign ?? "",
    utmContent: data?.utm_content ?? "", utmTerm: data?.utm_term ?? "", gclid: data?.gclid ?? "",
    landingPageUrl: data?.landing_path ? `${PUBLIC_SITE_URL}${data.landing_path}` : "",
  };
}
