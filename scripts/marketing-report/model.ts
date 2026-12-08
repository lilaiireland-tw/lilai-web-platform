import { DISCOVERY_CODES, DISCOVERY_OPTIONS } from "../../src/lib/discovery";
import { attributionTag, attributionLandingPath, cleanAttributionHistory, UTM_FIELDS } from "../../src/lib/analytics/attribution-history";

type Row = Record<string, unknown>;
export const FORM_TYPES = ["free_assessment", "direct_application", "consultation"] as const;
export const STAGES = ["contacted", "replied", "qualified", "consultation_booked", "deposit_paid", "won"] as const;
type Stage = typeof STAGES[number];
type State = "granted" | "declined" | "unknown" | "withdrawn";
type Touch = { touch_id: string; source_captured_at: string; channel: string; landing_path: string | null; click_signals: string[] } & Record<typeof UTM_FIELDS[number], string | null>;
type Progress = { reached: boolean; at?: string };
type LegacySource = Record<typeof UTM_FIELDS[number], string | null> & { landing_path: string | null; source_captured_at: string | null; channel: string; provenance: "legacy_scalar" };
export interface ReportInput {
  assessmentRows: Row[];
  signupPages: { ok: boolean; applications: Row[]; total: number; pagination: { offset: number; limit: number } }[];
  approvedPolicies: { privacyNoticeVersion: string; consentTextVersion: string; evidenceRef: string }[];
  legacyAssessmentTime?: { format: "zh-TW-h12"; timeZone: "Asia/Taipei"; evidenceRef: string };
  identityLinks?: { email: string; studentId: string; evidenceRef: string }[];
  operations?: { submissionKey: string; observedAt: string; evidenceRef: string; currentStatus?: string; consultedAt?: string; stages?: Partial<Record<Stage, Progress>> }[];
  suppression: { complete: boolean; checkedAt: string; evidenceRef: string; contactEmails: string[]; marketingEmails: string[] };
  costs?: { from: string; until: string; channel: string; campaign: string | null; currency: string; adSpend: number | null; otherAcquisitionCost: number | null; evidenceRef: string }[];
  query: {
    from: string; until: string; asOf: string; cohort: "first_submission" | "submissions" | "undated";
    formTypes?: string[]; mode?: "first" | "last" | "assisted" | "history" | "legacy";
    touch?: Partial<Record<typeof UTM_FIELDS[number] | "landing_path" | "channel", string>>;
    touchFrom?: string; touchUntil?: string; discovery?: string; contact?: State; marketing?: State;
    attributionStatus?: string; currentStatus?: string;
  };
}
type Submission = {
  key: string; id: string; formType: string; email: string | null; customer: string; submittedAt: string | null; dateProvenance: string;
  discovery: string[]; discoveryKind: string; attributionStatus: string; historyKind: string; truncated: boolean;
  touches: Touch[]; legacyLast: LegacySource | null; contact: State; marketing: State;
  status: string | null; statusAt: string | null; consultedAt: string | null; stages: Partial<Record<Stage, Progress>>;
};
const DAY = 86400000;
const CRM_STATUSES = ["new", "contacted", "qualified", "quoted", "deposit_pending", "enrolled", "closed_lost"];
// Exact options from the Signup form before f30f8b3; preserve provenance instead of fuzzy matching.
const LEGACY_DISCOVERY: Record<string, typeof DISCOVERY_CODES[number]> = {
  "Google 搜尋": "google_website", Instagram: "instagram", "朋友推薦（請朋友私訊我們登記才享推薦好禮）": "referral", "說明會": "accupass",
};
const unique = <T>(values: T[]) => [...new Set(values)];
const text = (value: unknown) => typeof value === "string" && value.trim() ? value.trim() : null;
const parse = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  try { return JSON.parse(value); } catch { return null; }
};
export function utc(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString().replace(".000Z", "Z") === value.replace(".000Z", "Z") ? new Date(ms).toISOString() : null;
}
function submissionDate(row: Row, assessment: boolean, config: ReportInput["legacyAssessmentTime"]) {
  const native = utc(row[assessment ? "receivedAt" : "created_at"]);
  if (native) return { submittedAt: native, dateProvenance: assessment ? "receivedAt" : "created_at" };
  if (!assessment) return { submittedAt: null, dateProvenance: "unknown" };
  const explicit = utc(row["時間"]);
  if (explicit) return { submittedAt: explicit, dateProvenance: "legacy_time_utc" };
  const parts = config && typeof row["時間"] === "string" ? /^(\d{4})\/(\d{1,2})\/(\d{1,2}) (上午|下午)(\d{1,2}):(\d{2}):(\d{2})$/.exec(row["時間"]) : null;
  if (parts) {
    const [, year, month, day, period, hour, minute, second] = parts;
    if (+hour >= 1 && +hour <= 12) {
      const h = +hour % 12 + (period === "下午" ? 12 : 0);
      const local = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${String(h).padStart(2, "0")}:${minute}:${second}.000Z`;
      if (utc(local)) {
        const time = new Date(Date.parse(local) - 8 * 3600000);
        const actual = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }).formatToParts(time).map(p => [p.type, p.value]));
        // Verify the named timezone too; do not assume historical Taipei offsets or DST.
        if ([actual.year, actual.month, actual.day, actual.hour, actual.minute, actual.second].map(Number).join() === [+year, +month, +day, h, +minute, +second].join())
          return { submittedAt: time.toISOString(), dateProvenance: "legacy_time_Asia/Taipei" };
      }
    }
  }
  return { submittedAt: null, dateProvenance: "unknown" };
}
function legacyLandingPath(value: unknown): string | null {
  const path = attributionLandingPath(value);
  if (path) return path;
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" && ["lilaiireland.com", "www.lilaiireland.com"].includes(url.hostname) && !url.port && !url.username && !url.password ? attributionLandingPath(url.pathname) : null;
  } catch { return null; }
}
export function email(value: unknown): string | null {
  const result = text(value)?.toLowerCase();
  return result && result.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result) && !/[\r\n\x00-\x1f]/.test(result) ? result : null;
}
function requireValue(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
const inRange = (value: string | null, from: string, until: string) => !!value && value >= from && value < until;
const ratio = (a: number, b: number) => b ? a / b : null;
const days = (a: string | null, b: string | null) => a && b && b >= a ? (Date.parse(b) - Date.parse(a)) / DAY : null;
function duration(values: (number | null)[]) {
  const known = values.filter((x): x is number => x !== null).sort((a, b) => a - b);
  return { known: known.length, missing: values.length - known.length, meanDays: known.length ? known.reduce((a, b) => a + b, 0) / known.length : null,
    medianDays: known.length ? (known[Math.floor((known.length - 1) / 2)] + known[Math.floor(known.length / 2)]) / 2 : null };
}
function discovery(row: Row, assessment: boolean) {
  const original = row[assessment ? "discoveryChannels" : "discovery_channels_json"];
  const raw = parse(original);
  if (Array.isArray(raw)) {
    const codes = unique(raw.filter((x): x is typeof DISCOVERY_CODES[number] => DISCOVERY_CODES.includes(x as typeof DISCOVERY_CODES[number])));
    return { codes, kind: codes.length !== raw.length || codes.includes("unknown") && codes.length > 1 ? "invalid" : codes.length ? "multi" : "unanswered" };
  }
  if (original !== null && original !== undefined && original !== "") return { codes: [], kind: "invalid" };
  const legacy = text(row[assessment ? "discoverySource" : "discovery_source"]);
  const code = DISCOVERY_CODES.find(code => code === legacy || DISCOVERY_OPTIONS[code] === legacy) ?? (legacy && Object.hasOwn(LEGACY_DISCOVERY, legacy) ? LEGACY_DISCOVERY[legacy] : undefined);
  // Only exact historical codes/labels are compatible; no inference from free text or exposure answers.
  return { codes: code ? [code] : [], kind: code ? "legacy" : legacy ? "legacy_unmapped" : "unanswered" };
}
function consent(row: Row, purpose: "contact" | "marketing", approved: ReportInput["approvedPolicies"], asOf: string): State {
  const withdrawn = row[purpose === "contact" ? "contactWithdrawnAt" : "marketingUnsubscribedAt"];
  const state = row[`${purpose}ConsentState`];
  if (withdrawn || state === "withdrawn") return "withdrawn";
  const timestamp = utc(row.consentTimestamp), received = utc(row.receivedAt);
  const validPair = row.privacyNoticeVersion === "agreement-reference.v1" && row.consentTextVersion === "free-assessment-consent.v1" ||
    row.privacyNoticeVersion === "agreement-reference.v2.1" && row.consentTextVersion === "free-assessment-consent.v2";
  const evidence = text(row.submissionId) && email(row.Email) && row.contractVersion === "free-assessment.v1" && row.consentSource === "free_assessment" && validPair &&
    timestamp && timestamp === row.consentTimestamp && timestamp === received && timestamp === row.receivedAt && timestamp <= asOf &&
    approved.some(p => text(p.evidenceRef) && p.privacyNoticeVersion === row.privacyNoticeVersion && p.consentTextVersion === row.consentTextVersion);
  if (!evidence) return "unknown";
  return row[`${purpose}Consent`] === true && state === "granted" ? "granted" : row[`${purpose}Consent`] === false && state === "declined" ? "declined" : "unknown";
}
const channel = (touch: { utm_source: string | null; click_signals: string[] }) => touch.utm_source ?? (touch.click_signals.length ? "google_ads_signal" : "unknown");
function attribution(row: Row, assessment: boolean, submittedAt: string | null, asOf: string) {
  const original = row[assessment ? "attributionHistory" : "attribution_history_json"];
  const value = parse(original);
  const raw = value && typeof value === "object" && !Array.isArray(value) ? value as Row : null;
  const consent = raw?.consent as Parameters<typeof cleanAttributionHistory>[1];
  // Validate at receipt, preserving lawful archived observations beyond the browser's rolling window.
  const cleaned = submittedAt && raw && consent && typeof consent.analytics === "boolean" && typeof consent.advertising === "boolean"
    ? cleanAttributionHistory(raw, consent, Date.parse(submittedAt)) : null;
  const touches: Touch[] = cleaned?.touches.map(t => ({ touch_id: t.touch_id, source_captured_at: t.source_captured_at!,
    ...Object.fromEntries(UTM_FIELDS.map(k => [k, t[k]])) as Record<typeof UTM_FIELDS[number], string | null>,
    landing_path: t.landing_path, click_signals: t.click_signals, channel: channel(t) })) ?? [];
  const fields = Object.fromEntries(UTM_FIELDS.map(k => [k, attributionTag(row[assessment ? k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()) : k])])) as Record<typeof UTM_FIELDS[number], string | null>;
  const legacy: LegacySource = { ...fields, landing_path: legacyLandingPath(row[assessment ? "landingPath" : "landing_page_url"]),
    source_captured_at: utc(row[assessment ? "sourceCapturedAt" : "source_captured_at"]), channel: fields.utm_source ?? "unknown", provenance: "legacy_scalar" };
  if (legacy.source_captured_at && (legacy.source_captured_at > asOf || submittedAt && legacy.source_captured_at > submittedAt)) legacy.source_captured_at = null;
  const historyKind = !raw ? original === null || original === undefined || original === "" ? "unknown" : "invalid_or_filtered" : !cleaned || cleaned.touches.length !== (Array.isArray(raw.touches) ? raw.touches.length : -1) ? "invalid_or_filtered" : "available";
  return { touches, historyKind, truncated: raw?.truncated === true || cleaned?.truncated === true,
    legacyLast: !raw && (UTM_FIELDS.some(k => legacy[k]) || legacy.landing_path || legacy.source_captured_at) ? legacy : null };
}
function normalize(input: ReportInput): Submission[] {
  requireValue(Array.isArray(input.assessmentRows) && Array.isArray(input.signupPages) && Array.isArray(input.approvedPolicies), "Missing input tables");
  if (input.legacyAssessmentTime) requireValue(input.legacyAssessmentTime.format === "zh-TW-h12" && input.legacyAssessmentTime.timeZone === "Asia/Taipei" && text(input.legacyAssessmentTime.evidenceRef), "Invalid legacy date evidence");
  const identities = new Map<string, string>();
  for (const link of input.identityLinks ?? []) {
    const address = email(link.email);
    requireValue(address && text(link.studentId) && text(link.evidenceRef), "Invalid verified identity link");
    requireValue(!identities.has(address) || identities.get(address) === link.studentId, "Conflicting student identity");
    identities.set(address, link.studentId);
  }
  let offset = 0;
  const signup: Row[] = [];
  const adminIds = new Set<string>(), adminReferences = new Set<string>();
  for (const page of input.signupPages) {
    requireValue(page.ok === true && Array.isArray(page.applications) && page.pagination.offset === offset && Number.isInteger(page.total) && page.total >= 0, "Invalid or non-contiguous admin pages");
    requireValue(page.total === input.signupPages[0].total && page.applications.length <= page.pagination.limit, "Inconsistent admin page total");
    for (const row of page.applications) {
      const id = text(row.id), reference = text(row.reference_code);
      requireValue((id || reference) && !(id && adminIds.has(id)) && !(reference && adminReferences.has(reference)), "Duplicate or unidentified admin record; re-export all pages");
      if (id) adminIds.add(id);
      if (reference) adminReferences.add(reference);
    }
    signup.push(...page.applications); offset += page.applications.length;
  }
  requireValue(!input.signupPages.length || offset === input.signupPages[0].total, "Incomplete admin export");
  const seen = new Map<string, string>();
  const output: Submission[] = [];
  for (const [assessment, rows] of [[true, input.assessmentRows], [false, signup]] as const) for (const row of rows) {
    requireValue(row && typeof row === "object" && !Array.isArray(row), "Invalid source row");
    const id = text(row[assessment ? "submissionId" : "reference_code"]) ?? text(row[assessment ? "importId" : "id"]);
    requireValue(id, "Missing submission ID: supply a stable private importId for a legacy Sheet row");
    const key = `${assessment ? "assessment" : "signup"}:${id}`;
    const fingerprint = JSON.stringify(row);
    if (seen.has(key)) { requireValue(seen.get(key) === fingerprint, "Conflicting duplicate submission"); continue; }
    seen.set(key, fingerprint);
    const formType = assessment ? "free_assessment" : String(row.service_type);
    requireValue(FORM_TYPES.includes(formType as typeof FORM_TYPES[number]), "Unknown form type");
    const date = submissionDate(row, assessment, input.legacyAssessmentTime), { submittedAt } = date;
    const address = email(row[assessment ? "Email" : "email"]);
    const d = discovery(row, assessment);
    const statusAt = assessment ? null : utc(row.updated_at) ?? utc(input.query.asOf);
    const status = !assessment && statusAt && statusAt <= utc(input.query.asOf)! && CRM_STATUSES.includes(String(row.crm_status)) ? String(row.crm_status) : null;
    const stages: Submission["stages"] = {};
    if (status === "contacted") stages.contacted = { reached: true };
    if (status === "qualified") stages.qualified = { reached: true };
    if (status === "enrolled") stages.won = { reached: true };
    output.push({ key, id, formType, ...date, email: address,
      customer: address ? identities.has(address) ? `student:${identities.get(address)}` : `email:${address}` : `unlinked:${key}`,
      discovery: d.codes, discoveryKind: d.kind, ...attribution(row, assessment, submittedAt, utc(input.query.asOf)!),
      attributionStatus: ["captured", "unconfirmed", "not_authorized"].includes(String(row[assessment ? "attributionStatus" : "attribution_status"])) ? String(row[assessment ? "attributionStatus" : "attribution_status"]) : "unknown",
      contact: assessment ? consent(row, "contact", input.approvedPolicies, utc(input.query.asOf)!) : "unknown",
      marketing: assessment ? consent(row, "marketing", input.approvedPolicies, utc(input.query.asOf)!) : "unknown", status,
      statusAt, consultedAt: null, stages });
  }
  for (const op of input.operations ?? []) {
    const row = output.find(s => s.key === op.submissionKey);
    requireValue(row && utc(op.observedAt) && text(op.evidenceRef), "Invalid operations reference/evidence");
    if (utc(op.observedAt)! > utc(input.query.asOf)!) continue;
    requireValue(!(input.operations ?? []).some(other => other !== op && other.submissionKey === op.submissionKey), "Duplicate operations row");
    if (op.currentStatus !== undefined) {
      requireValue(CRM_STATUSES.includes(op.currentStatus), "Invalid CRM status");
      row.status = op.currentStatus; row.statusAt = utc(op.observedAt);
    }
    if (op.consultedAt !== undefined) {
      requireValue(utc(op.consultedAt) && (!row.submittedAt || utc(op.consultedAt)! >= row.submittedAt) && utc(op.consultedAt)! <= utc(op.observedAt)!, "Invalid consultation date");
      row.consultedAt = utc(op.consultedAt);
    }
    for (const [stage, progress] of Object.entries(op.stages ?? {})) {
      requireValue(STAGES.includes(stage as Stage) && progress && typeof progress.reached === "boolean", "Invalid progress stage");
      requireValue(!progress.at || progress.reached && utc(progress.at) && (!row.submittedAt || utc(progress.at)! >= row.submittedAt) && utc(progress.at)! <= utc(op.observedAt)!, "Invalid stage date");
      row.stages[stage as Stage] = { reached: progress.reached, ...(progress.at ? { at: utc(progress.at)! } : {}) };
    }
  }
  return output.sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? "") || a.key.localeCompare(b.key));
}
function aggregateState(rows: Submission[], purpose: "contact" | "marketing", suppressed: Set<string>): State {
  if (rows.some(s => s[purpose] === "withdrawn" || s.email && suppressed.has(s.email))) return "withdrawn";
  // Missing legacy/Signup evidence cannot create or revoke an independent, evidenced choice.
  return rows.filter(s => s[purpose] !== "unknown").at(-1)?.[purpose] ?? "unknown";
}
function currentStatus(rows: Submission[]) {
  return rows.filter(s => s.status && s.statusAt).sort((a, b) => a.statusAt!.localeCompare(b.statusAt!)).at(-1)?.status ?? null;
}
function stageValue(rows: Submission[], stage: Stage) {
  const values = rows.map(s => s.stages[stage]);
  const dates = values.flatMap(v => v?.reached && v.at ? [v.at] : []).sort();
  return { reached: values.some(v => v?.reached) ? true : values.every(v => v?.reached === false) ? false : null, at: dates[0] ?? null };
}
function dedupTouches(rows: Submission[]) {
  const map = new Map<string, Touch>();
  for (const row of rows) for (const touch of row.touches) map.set(touch.touch_id, touch);
  return [...map.values()].sort((a, b) => a.source_captured_at.localeCompare(b.source_captured_at) || a.touch_id.localeCompare(b.touch_id));
}
function touchConflicts(rows: Submission[]) {
  const seen = new Map<string, string>(), conflicts = new Set<string>();
  for (const row of rows) for (const touch of row.touches) {
    const value = JSON.stringify(touch);
    if (seen.has(touch.touch_id) && seen.get(touch.touch_id) !== value) conflicts.add(touch.touch_id);
    seen.set(touch.touch_id, value);
  }
  return [...conflicts];
}
function picked(touches: Touch[], mode: ReportInput["query"]["mode"]) {
  return mode === "first" ? touches.slice(0, 1) : mode === "last" ? touches.slice(-1) : mode === "assisted" ? touches.slice(0, -1) : touches;
}
function matchingTouch(t: Touch | LegacySource, q: ReportInput["query"]) {
  return (!q.touchFrom || !!t.source_captured_at && t.source_captured_at >= utc(q.touchFrom)!) && (!q.touchUntil || !!t.source_captured_at && t.source_captured_at < utc(q.touchUntil)!) &&
    Object.entries(q.touch ?? {}).every(([key, value]) => t[key as keyof typeof t] === value);
}
function sourcesAt(touches: Touch[], at: string | null) {
  const history = at ? touches.filter(t => t.source_captured_at <= at) : [];
  return { at, first: history[0] ?? null, last: history.at(-1) ?? null };
}
export function buildReport(input: ReportInput) {
  const q = input.query;
  requireValue(q && Object.keys(q).every(k => ["from", "until", "asOf", "cohort", "formTypes", "mode", "touch", "touchFrom", "touchUntil", "discovery", "contact", "marketing", "attributionStatus", "currentStatus"].includes(k)), "Unknown query field");
  requireValue(q && utc(q.from) && utc(q.until) && utc(q.asOf) && utc(q.from)! < utc(q.until)! && utc(q.until)! <= utc(q.asOf)!, "Invalid UTC reporting interval");
  requireValue(["first_submission", "submissions", "undated"].includes(q.cohort) && (!q.mode || ["first", "last", "assisted", "history", "legacy"].includes(q.mode)), "Invalid cohort/mode");
  requireValue(!q.formTypes || q.formTypes.every(f => FORM_TYPES.includes(f as typeof FORM_TYPES[number])), "Invalid form filter");
  requireValue(!q.touch || Object.keys(q.touch).every(k => [...UTM_FIELDS, "landing_path", "channel"].includes(k)), "Invalid touch filter");
  for (const [key, value] of Object.entries(q.touch ?? {})) requireValue(key === "landing_path" ? attributionLandingPath(value) : attributionTag(value), "Invalid touch value");
  requireValue(!q.discovery || DISCOVERY_CODES.includes(q.discovery as typeof DISCOVERY_CODES[number]), "Invalid discovery filter");
  requireValue(!q.currentStatus || CRM_STATUSES.includes(q.currentStatus), "Invalid CRM filter");
  requireValue(!q.attributionStatus || ["captured", "unconfirmed", "not_authorized", "unknown"].includes(q.attributionStatus), "Invalid attribution filter");
  for (const value of [q.touchFrom, q.touchUntil]) requireValue(value === undefined || utc(value), "Invalid touch date");
  requireValue(!q.touchFrom || !q.touchUntil || utc(q.touchFrom)! < utc(q.touchUntil)!, "Invalid touch interval");
  for (const value of [q.contact, q.marketing]) requireValue(value === undefined || ["granted", "declined", "unknown", "withdrawn"].includes(value), "Invalid consent filter");
  const suppression = input.suppression;
  requireValue(suppression && typeof suppression.complete === "boolean" && Array.isArray(suppression.contactEmails) && Array.isArray(suppression.marketingEmails), "Missing suppression snapshot");
  const suppressed = (values: string[]) => new Set(values.map(value => { const result = email(value); requireValue(result, "Invalid suppression email"); return result; }));
  const contactSuppressed = suppressed(suppression.contactEmails), marketingSuppressed = suppressed(suppression.marketingEmails);
  const all = normalize(input);
  const exportReady = suppression.complete && !!text(suppression.evidenceRef) && !!utc(suppression.checkedAt) && utc(suppression.checkedAt) === utc(q.asOf) &&
    !all.some(s => s.submittedAt && s.submittedAt > utc(q.asOf)!);
  const groups = new Map<string, Submission[]>();
  for (const row of all) if (!row.submittedAt || row.submittedAt <= utc(q.asOf)!) groups.set(row.customer, [...groups.get(row.customer) ?? [], row]);
  const selected: Submission[] = [];
  for (const rows of groups.values()) {
    const first = rows.every(s => s.submittedAt) ? rows[0].submittedAt : null;
    const authorizationRows = all.filter(s => s.customer === rows[0].customer);
    const contact = aggregateState(authorizationRows, "contact", contactSuppressed), marketing = aggregateState(authorizationRows, "marketing", marketingSuppressed);
    for (const row of rows) {
      if (q.cohort === "undated" ? !!row.submittedAt : !inRange(q.cohort === "first_submission" ? first : row.submittedAt, utc(q.from)!, utc(q.until)!)) continue;
      if (q.formTypes && !q.formTypes.includes(row.formType) || q.discovery && !row.discovery.includes(q.discovery) || q.attributionStatus && row.attributionStatus !== q.attributionStatus) continue;
      if (q.contact && contact !== q.contact || q.marketing && marketing !== q.marketing || q.currentStatus && currentStatus(rows) !== q.currentStatus) continue;
      if (q.mode === "legacy" ? !row.legacyLast || !matchingTouch(row.legacyLast, q) :
        (q.touch || q.touchFrom || q.touchUntil) && !picked(row.touches, q.mode).some(t => matchingTouch(t, q))) continue;
      selected.push(row);
    }
  }
  const selectedCustomers = unique(selected.map(s => s.customer));
  const customers = selectedCustomers.map(customer => {
    const rows = groups.get(customer)!;
    const scoped = selected.filter(s => s.customer === customer), touches = dedupTouches(scoped);
    const allTouches = dedupTouches(rows);
    const knownDates = rows.flatMap(s => s.submittedAt ? [s.submittedAt] : []);
    const submissionDatesIncomplete = knownDates.length !== rows.length;
    const firstSubmittedAt = submissionDatesIncomplete ? null : knownDates[0] ?? null;
    const consultedAt = rows.flatMap(s => s.consultedAt ? [s.consultedAt] : []).sort()[0] ?? null;
    const stages = Object.fromEntries(STAGES.map(stage => [stage, stageValue(rows, stage)])) as Record<Stage, ReturnType<typeof stageValue>>;
    const acquisition = sourcesAt(dedupTouches(rows.filter(s => s.submittedAt === firstSubmittedAt)), firstSubmittedAt);
    const milestones = Object.fromEntries([...["qualified", "deposit_paid", "won"].map(stage => [stage, stages[stage as Stage].at] as const), ["consultation", consultedAt] as const]
      .map(([stage, at]) => [stage, sourcesAt(allTouches, at)]));
    const authorizationRows = all.filter(s => s.customer === customer);
    const contact = aggregateState(authorizationRows, "contact", contactSuppressed), marketing = aggregateState(authorizationRows, "marketing", marketingSuppressed);
    return { customer, submissions: scoped.length, totalKnownSubmissions: rows.length, formTypes: unique(scoped.map(s => s.formType)),
      firstObservedAt: allTouches[0]?.source_captured_at ?? null, firstSubmittedAt, lastSubmittedAt: submissionDatesIncomplete ? null : knownDates.at(-1) ?? null,
      submissionDatesIncomplete, firstKnownSubmittedAt: knownDates[0] ?? null, lastKnownSubmittedAt: knownDates.at(-1) ?? null,
      currentStatus: currentStatus(rows), contact, marketing, consentConflict: ["contact", "marketing"].some(p => unique(authorizationRows.map(r => r[p as "contact" | "marketing"])).length > 1),
      multipleEmails: unique(rows.map(r => r.email).filter(Boolean)).length > 1, identityUnlinked: customer.startsWith("unlinked:"),
      discovery: unique(scoped.flatMap(s => s.discovery)), discoveryKinds: unique(scoped.map(s => s.discoveryKind)),
      validDiscovery: unique(scoped.filter(s => s.discoveryKind !== "invalid").flatMap(s => s.discovery)),
      first: touches[0] ?? null, last: touches.at(-1) ?? null, assisted: unique(touches.slice(0, -1).map(t => t.channel)),
      acquisition, lifecycle: { touches: allTouches, ...sourcesAt(allTouches, utc(q.asOf)!), milestones },
      legacySources: scoped.flatMap(s => s.legacyLast ? [{ submissionKey: s.key, ...s.legacyLast }] : []),
      truncated: scoped.some(s => s.truncated), historyKinds: unique(scoped.map(s => s.historyKind)), touchConflictIds: touchConflicts(scoped), stages,
      touchToFirstSubmissionDays: days(allTouches[0]?.source_captured_at ?? null, firstSubmittedAt),
      consultedAt, submissionToConsultationDays: days(firstSubmittedAt, consultedAt),
      stageDays: Object.fromEntries(STAGES.map(stage => [stage, days(firstSubmittedAt, stages[stage].at)])),
      // A local export is a review candidate; #63's live gate remains required at the action point.
      contactExportReady: exportReady && contact === "granted", marketingExportReady: exportReady && marketing === "granted" };
  });
  const touches = customers.flatMap(c => dedupTouches(selected.filter(s => s.customer === c.customer)).map(t => ({ customer: c.customer, ...t,
    submissionKeys: selected.filter(s => s.customer === c.customer && s.touches.some(x => x.touch_id === t.touch_id)).map(s => s.key),
    matchesQuery: matchingTouch(t, q) })));
  const channels = unique(touches.map(t => t.channel)).sort().map(channel => ({ channel,
    provenance: "attribution.v2",
    touches: touches.filter(t => t.channel === channel).length, customers: unique(touches.filter(t => t.channel === channel).map(t => t.customer)).length,
    first: customers.filter(c => c.first?.channel === channel).length, last: customers.filter(c => c.last?.channel === channel).length,
    assisted: customers.filter(c => c.assisted.includes(channel)).length,
    dcardSelfReported: customers.filter(c => c.discovery.includes("dcard") && touches.some(t => t.customer === c.customer && t.channel === channel)).length }));
  const legacyRows = selected.filter(s => s.legacyLast);
  const legacyChannels = unique(legacyRows.map(s => s.legacyLast!.channel)).sort().map(channel => {
    const rows = legacyRows.filter(s => s.legacyLast!.channel === channel);
    return { channel, provenance: "legacy_scalar", submissions: rows.length, customers: unique(rows.map(s => s.customer)).length,
      touches: null, first: null, last: null, assisted: null,
      dcardSelfReported: unique(rows.filter(s => customers.find(c => c.customer === s.customer)?.discovery.includes("dcard")).map(s => s.customer)).length };
  });
  const validRespondents = customers.filter(c => c.validDiscovery.some(code => code !== "unknown"));
  const discoveryStats = DISCOVERY_CODES.map(code => ({ code, label: DISCOVERY_OPTIONS[code],
    customers: customers.filter(c => c.validDiscovery.includes(code)).length,
    shareOfValidRespondents: code === "unknown" ? null : ratio(validRespondents.filter(c => c.validDiscovery.includes(code)).length, validRespondents.length),
    submissions: selected.filter(s => s.discovery.includes(code) && s.discoveryKind !== "invalid").length }));
  const overlap = DISCOVERY_CODES.flatMap((a, i) => DISCOVERY_CODES.slice(i + 1).map(b => ({ a, b, customers: validRespondents.filter(c => c.validDiscovery.includes(a) && c.validDiscovery.includes(b)).length })));
  const funnel = STAGES.map((stage, i) => {
    const reached = customers.filter(c => c.stages[stage].reached === true).length;
    const unknown = customers.filter(c => c.stages[stage].reached === null).length;
    const previous = i ? customers.filter(c => c.stages[STAGES[i - 1]].reached === true) : customers;
    const transitionKnown = previous.every(c => c.stages[stage].reached !== null);
    return { stage, reached, unknown, denominator: customers.length, rate: unknown ? null : ratio(reached, customers.length),
      previousStageDenominator: previous.length, fromPreviousRate: transitionKnown ? ratio(previous.filter(c => c.stages[stage].reached === true).length, previous.length) : null,
      cycle: duration(customers.map(c => c.stageDays[stage])) };
  });
  const costs = (input.costs ?? []).flatMap(cost => {
    requireValue(utc(cost.from) && utc(cost.until) && utc(cost.from)! < utc(cost.until)! && /^[A-Z]{3}$/.test(cost.currency) && text(cost.evidenceRef) && text(cost.channel), "Invalid cost interval/currency/evidence");
    for (const value of [cost.adSpend, cost.otherAcquisitionCost]) requireValue(value === null || typeof value === "number" && Number.isFinite(value) && value >= 0, "Invalid cost");
    requireValue(!(input.costs ?? []).some(other => other !== cost && other.channel === cost.channel && other.campaign === cost.campaign), "Duplicate cost scope; consolidate the ledger first");
    return (["first", "last"] as const).map(model => {
      const cohort = customers.filter(c => c.acquisition[model]?.channel === cost.channel && (cost.campaign === null || c.acquisition[model]?.utm_campaign === cost.campaign));
      const qualified = cohort.filter(c => c.stages.qualified.reached === true).length, won = cohort.filter(c => c.stages.won.reached === true).length;
      const acquisitionCost = cost.adSpend !== null && cost.otherAcquisitionCost !== null ? cost.adSpend + cost.otherAcquisitionCost : null;
      const qualifiedMissingDates = cohort.filter(c => c.stages.qualified.reached === true && !c.stages.qualified.at).length;
      const wonMissingDates = cohort.filter(c => c.stages.won.reached === true && !c.stages.won.at).length;
      const scopeStatus = q.cohort !== "first_submission" || q.mode === "legacy" || q.formTypes || q.touch || q.discovery || q.contact || q.marketing || q.attributionStatus || q.currentStatus || q.touchFrom || q.touchUntil ? "filtered_scope_not_comparable" :
        utc(cost.from) !== utc(q.from) || utc(cost.until) !== utc(q.until) ? "incomparable_cost_period" : "cohort_estimate";
      const comparable = scopeStatus === "cohort_estimate";
      const cpqlStatus = !comparable ? scopeStatus : cost.adSpend === null ? "missing_cost" : cohort.some(c => c.stages.qualified.reached === null) ? "insufficient_stage_data" : qualifiedMissingDates ? "insufficient_event_dates" : qualified ? "available" : "no_denominator";
      const cacStatus = !comparable ? scopeStatus : acquisitionCost === null ? "missing_cost" : cohort.some(c => c.stages.won.reached === null) ? "insufficient_stage_data" : wonMissingDates ? "insufficient_event_dates" : won ? "available" : "no_denominator";
      return { channel: cost.channel, campaign: cost.campaign, currency: cost.currency, model, adSpend: cost.adSpend, acquisitionCost,
        cohort: q.cohort, requiredCohort: "first_submission", cohortFrom: utc(q.from), cohortUntil: utc(q.until), costFrom: utc(cost.from), costUntil: utc(cost.until),
        attributionCutoff: "first_submission_snapshot", costBasis: "acquisition_period_spend_for_acquired_cohort",
        leadEvent: "first_submission", qualifiedEvent: "qualified.at", conversionEvent: "won.at", outcomeThrough: utc(q.asOf),
        qualifiedMissingDates, wonMissingDates, unattributedCohortCustomers: customers.filter(c => !c.acquisition[model]).length,
        leads: cohort.length, qualified, won, cpl: !comparable || cost.adSpend === null ? null : ratio(cost.adSpend, cohort.length),
        cpql: cpqlStatus === "available" ? ratio(cost.adSpend!, qualified) : null,
        cac: cacStatus === "available" ? ratio(acquisitionCost!, won) : null, cpqlStatus, cacStatus, status: scopeStatus };
    });
  });
  const candidates = (purpose: "contact" | "marketing") => customers.flatMap(c => {
    if (!(purpose === "contact" ? c.contactExportReady : c.marketingExportReady)) return [];
    const rows = groups.get(c.customer)!;
    // Eligibility is per Email and original submission, even when a verified student has several addresses.
    return unique(rows.map(s => s.email).filter((x): x is string => !!x)).flatMap(address => {
      const emailRows = all.filter(s => s.email === address);
      const state = aggregateState(emailRows, purpose, purpose === "contact" ? contactSuppressed : marketingSuppressed);
      const grant = emailRows.filter(s => s[purpose] !== "unknown").at(-1);
      return state === "granted" && grant?.submittedAt ? [{ email: address, submissionId: grant.id }] : [];
    });
  });
  return { summary: { query: q, submissions: selected.length, customers: customers.length,
    identifiedCustomers: customers.filter(c => !c.identityUnlinked).length, customerCountIncludesUnlinked: true,
    byFormType: FORM_TYPES.map(formType => ({ formType, submissions: selected.filter(s => s.formType === formType).length, customers: unique(selected.filter(s => s.formType === formType).map(s => s.customer)).length })),
    excludedUnknownSubmissionDates: q.cohort === "undated" ? 0 : all.filter(s => !s.submittedAt).length, unlinkedCustomers: customers.filter(c => c.identityUnlinked).length,
    undatedInventory: { submissions: all.filter(s => !s.submittedAt).length, customers: unique(all.filter(s => !s.submittedAt).map(s => s.customer)).length, queryCohort: "undated" },
    validRespondents: validRespondents.length, unansweredCustomers: customers.filter(c => !c.discovery.length && c.discoveryKinds.every(k => k === "unanswered")).length,
    unknownDiscoveryCustomers: customers.filter(c => c.validDiscovery.includes("unknown")).length, invalidDiscoveryCustomers: customers.filter(c => c.discoveryKinds.includes("invalid")).length, exportReady,
    consentStates: ["contact", "marketing"].map(purpose => ({ purpose, ...Object.fromEntries(["granted", "declined", "unknown", "withdrawn"].map(state => [state, customers.filter(c => c[purpose as "contact" | "marketing"] === state).length])) })),
    truncatedCustomers: customers.filter(c => c.truncated).length, unknownHistoryCustomers: customers.filter(c => c.historyKinds.includes("unknown")).length,
    conflictingTouchCustomers: customers.filter(c => c.touchConflictIds.length).length,
    legacyUnmappedCustomers: customers.filter(c => c.discoveryKinds.includes("legacy_unmapped")).length,
    sourceCoverage: { assessmentRows: all.filter(s => s.formType === "free_assessment").length, signupRows: all.filter(s => s.formType !== "free_assessment").length,
      customersWithoutObservedTouch: customers.filter(c => !c.first).length },
    touchToSubmission: duration(customers.map(c => c.touchToFirstSubmissionDays)), channels, legacyChannels, discovery: discoveryStats, overlap, funnel, costs,
    submissionToConsultation: duration(customers.map(c => c.submissionToConsultationDays)),
    costDataStatus: input.costs?.length ? "provided" : "insufficient_data", attributionWindow: "180-day observed history at receipt; not Google Ads official conversion attribution",
    warnings: ["Private report: customer keys and submission IDs remain personal data.", "Current authorization snapshot, not historical authorization as of a past date.",
      "Unlinked records are separate provisional customers; exact people count is unknown.", "First observable touch is not first brand exposure; truncated/unknown histories are incomplete.",
      "Offline candidates require the existing live consent/suppression gate before any action."] },
    submissions: selected.map(s => ({ ...s, first: s.touches[0] ?? null, last: s.touches.at(-1) ?? null, assistedChannels: unique(s.touches.slice(0, -1).map(t => t.channel)) })),
    customers, touches, dcard: customers.filter(c => c.discovery.includes("dcard")).map(c => ({ customer: c.customer, discovery: c.discovery, discoveryKinds: c.discoveryKinds,
      actualChannels: unique(touches.filter(t => t.customer === c.customer).map(t => t.channel)), legacyChannels: unique(c.legacySources.map(s => s.channel)), first: c.first?.channel ?? null, last: c.last?.channel ?? null })),
    contactCandidates: candidates("contact"), marketingCandidates: candidates("marketing") };
}
