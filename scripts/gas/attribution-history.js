// Generated from src/lib/analytics/attribution-history.ts; run scripts/build-attribution-entry.ts.
// Pure contract shared with the generated GAS helper; no browser, provider or service access.
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const CLICK_FIELDS = ["gclid", "gbraid", "wbraid"];
const ATTRIBUTION_RETENTION_MS = 180 * 86400000;
const CLICK_RETENTION_MS = 90 * 86400000;
const MAX_HISTORY_TOUCHES = 32;
const MAX_HISTORY_BYTES = 12 * 1024;
const ATTRIBUTION_POLICY_VERSION = "agreement-reference.v2.1";
function attributionBytes(value) {
    // encodeURIComponent also works in Apps Script, which has no TextEncoder.
    return encodeURIComponent(JSON.stringify(value)).replace(/%[A-F\d]{2}|./g, "x").length;
}
function attributionTag(value, click = false) {
    return typeof value === "string" && value.length <= (click ? 256 : 100) &&
        (click ? /^[a-zA-Z0-9][a-zA-Z0-9_.~-]*$/.test(value) : /^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._+/-]*$/u.test(value)) ? value : null;
}
function attributionLandingPath(path) {
    return typeof path === "string" && path.length <= 200 && /^\/(?:[a-z0-9_-]+\/?)*$/.test(path) &&
        !/(?:unsubscribe|token|feedback|\/api(?:\/|$)|wp-admin|wp-login|my-account|checkout)/i.test(path) ? path : null;
}
function emptyAttribution() {
    return Object.fromEntries([...UTM_FIELDS, ...CLICK_FIELDS, "landing_path", "source_captured_at"].map(key => [key, null]));
}
function attributionTime(value, now) {
    if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value))
        return null;
    const time = Date.parse(value);
    return Number.isFinite(time) && new Date(time).toISOString() === value && time <= now && now - time < ATTRIBUTION_RETENTION_MS ? time : null;
}
function cleanAttributionTouch(value, consent, now) {
    if (consent.version !== "v2" || consent.policyVersion !== ATTRIBUTION_POLICY_VERSION || !value || typeof value !== "object" || Array.isArray(value))
        return null;
    const input = value;
    const time = attributionTime(input.source_captured_at, now);
    if (time === null || typeof input.touch_id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(input.touch_id))
        return null;
    const data = { ...emptyAttribution(), touch_id: input.touch_id, click_signals: [] };
    for (const key of UTM_FIELDS)
        data[key] = consent.analytics ? attributionTag(input[key]) : null;
    for (const key of CLICK_FIELDS) {
        const raw = attributionTag(input[key], true);
        if (consent.advertising && (raw || (Array.isArray(input.click_signals) && input.click_signals.includes(key))))
            data.click_signals.push(key);
        data[key] = consent.advertising && now - time < CLICK_RETENTION_MS ? raw : null;
    }
    if (!UTM_FIELDS.some(key => data[key]) && !data.click_signals.length)
        return null;
    data.landing_path = consent.analytics ? attributionLandingPath(input.landing_path) : null;
    data.source_captured_at = String(input.source_captured_at);
    return data;
}
function boundAttributionHistory(history) {
    const result = { ...history, touches: [...history.touches] };
    while (result.touches.length > MAX_HISTORY_TOUCHES || attributionBytes(result) > MAX_HISTORY_BYTES) {
        // Keep earliest/latest; discard the oldest intermediate observation first.
        if (result.touches.length <= 2) {
            result.touches = [];
            result.truncated = true;
            break;
        }
        result.touches.splice(1, 1);
        result.truncated = true;
    }
    return result;
}
function cleanAttributionHistory(value, consent, now) {
    const input = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    const touches = [], seen = new Set();
    const raw = input.version === "attribution.v2" && Array.isArray(input.touches) ? input.touches : [];
    for (const value of raw.length > 256 ? [raw[0], ...raw.slice(-255)] : raw) {
        const touch = cleanAttributionTouch(value, consent, now);
        if (touch && !seen.has(touch.touch_id)) {
            touches.push(touch);
            seen.add(touch.touch_id);
        }
    }
    touches.sort((a, b) => Date.parse(a.source_captured_at) - Date.parse(b.source_captured_at));
    return boundAttributionHistory({ version: "attribution.v2", touches, consent, truncated: input.truncated === true || raw.length > 256 });
}
function lastAttribution(history) {
    const last = history?.touches[history.touches.length - 1];
    return Object.fromEntries(Object.keys(emptyAttribution()).map(key => [key, last?.[key] ?? null]));
}
function summarizeAttributionHistory(value) {
    const history = value && typeof value === "object" ? value : {};
    const touches = history.version === "attribution.v2" && Array.isArray(history.touches) ? history.touches.slice(0, 32) : [];
    const summary = (value) => {
        if (!value || typeof value !== "object")
            return null;
        const touch = value;
        return { touch_id: attributionTag(touch.touch_id), source_captured_at: typeof touch.source_captured_at === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(touch.source_captured_at) ? touch.source_captured_at : null,
            ...Object.fromEntries(UTM_FIELDS.map(key => [key, attributionTag(touch[key])])), landing_path: attributionLandingPath(touch.landing_path),
            click_signals: CLICK_FIELDS.filter(key => Array.isArray(touch.click_signals) && touch.click_signals.includes(key)) };
    };
    return { first: summary(touches[0]), last: summary(touches[touches.length - 1]), count: touches.length, truncated: history.truncated === true };
}
const ATTRIBUTION_FIELDS = {
    utmSource: "utm_source", utmMedium: "utm_medium", utmCampaign: "utm_campaign", utmContent: "utm_content", utmTerm: "utm_term",
    gclid: "gclid", gbraid: "gbraid", wbraid: "wbraid", landingPath: "landing_path", sourceCapturedAt: "source_captured_at",
};
function submissionAttribution(data, history) {
    const fields = Object.fromEntries(Object.entries(ATTRIBUTION_FIELDS).map(([key, field]) => [key, data?.[field] ?? null]));
    return { ...fields, ...(history !== undefined ? { attributionHistory: history } : {}) };
}
function fitAttributionPayload(payload, maxBytes = 32768) {
    const input = payload, original = input.attributionHistory;
    if (!original?.touches)
        return payload;
    const history = { ...original, touches: [...original.touches] };
    const project = () => {
        const fields = submissionAttribution(lastAttribution(history), history);
        if ("landingPageUrl" in input) {
            const { landingPath, ...rest } = fields;
            const signup = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, key === "attributionHistory" ? value : value ?? ""]));
            return { ...payload, ...signup, landingPageUrl: landingPath ? `https://lilaiireland.com${landingPath}` : "" };
        }
        return { ...payload, ...fields };
    };
    let result = project();
    while (attributionBytes(result) > maxBytes && history.touches.length) {
        if (history.touches.length > 2)
            history.touches.splice(1, 1);
        else
            history.touches = [];
        history.truncated = true;
        result = project();
    }
    return result;
}
