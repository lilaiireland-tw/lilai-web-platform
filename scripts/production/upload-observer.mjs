import { channel } from "node:diagnostics_channel";
import { appendFileSync } from "node:fs";

const unavailable = "unavailable";
// Header values are untrusted: reject anything outside the documented metadata format.
export function sessionMetadata({ request, response }, target) {
  if (String(request.origin) !== "https://api.cloudflare.com" || request.method !== "POST" || request.path !== target) return null;
  const headers = new Map();
  for (let i = 0; i < response.headers.length; i += 2) {
    headers.set(String(response.headers[i]).toLowerCase(), String(response.headers[i + 1]));
  }
  const safe = (name, pattern) => pattern.test(headers.get(name) ?? "") ? headers.get(name) : unavailable;
  return {
    utc: new Date().toISOString(),
    httpStatus: Number.isInteger(response.statusCode) && response.statusCode >= 100 && response.statusCode <= 599 ? response.statusCode : unavailable,
    cfRay: safe("cf-ray", /^[a-f0-9]{16,32}-[A-Z]{3}$/i),
    cfAuditlogId: safe("cf-auditlog-id", /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i),
    retryAfter: safe("retry-after", /^(?:\d{1,8}|[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT)$/),
  };
}

if (process.env.RELEASE_SESSION_OBSERVER_FILE && process.env.RELEASE_SESSION_PATH) {
  channel("undici:request:headers").subscribe(event => {
    try {
      const metadata = sessionMetadata(event, process.env.RELEASE_SESSION_PATH);
      if (metadata) appendFileSync(process.env.RELEASE_SESSION_OBSERVER_FILE, JSON.stringify(metadata) + "\n", { mode: 0o600 });
    } catch { /* Missing diagnostics must never change the upload or expose an event. */ }
  });
}
