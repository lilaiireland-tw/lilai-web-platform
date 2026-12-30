import { isIP } from "node:net";
import {
  META_ASSESSMENT_DATASET,
  META_PAGEVIEW_EVENT,
  META_PAGEVIEW_NOTICE_VERSION,
  readMetaPageViewConsent,
} from "./meta-assessment";
import { readMetaIdentifier } from "./meta-identifiers";
import { googlePageContext } from "./google-measurement";
import { hasSensitiveQueryParam } from "./meta-pageview-path";
import { isSubmissionId } from "../consult/ack";

const PUBLIC_ORIGIN = "https://lilaiireland.com";
const BODY_LIMIT = 2048;

export type MetaPageViewServerOptions = { enabled: boolean; accessToken?: string };

export interface MetaPageViewCapiEvent {
  data: [{
    event_name: typeof META_PAGEVIEW_EVENT;
    event_id: string;
    event_time: number;
    action_source: "website";
    event_source_url: string;
    user_data: {
      client_user_agent: string;
      client_ip_address: string;
      fbp?: string;
      fbc?: string;
    };
  }];
}

function response(status: number, body?: Record<string, string>) {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  return body ? Response.json(body, { status, headers }) : new Response(null, { status, headers });
}

async function readBoundedText(request: Request, limit: number): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(bytes);
}

export function validateMetaPageViewSourceUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 1000) return null;
  let url: URL;
  try { url = new URL(value); }
  catch { return null; }
  if (url.origin !== PUBLIC_ORIGIN || url.username || url.password || url.hash) return null;
  if (hasSensitiveQueryParam(url.href)) return null;
  if ([...url.searchParams.keys()].some(key => /^fbclid$/i.test(key))) return null;
  const context = googlePageContext(url.href, "", "", true);
  if (!context || context.page_location !== url.href) return null;
  return context.page_location;
}

export function prepareMetaPageView(
  request: Request,
  payload: { eventId: string; pageLocation: string },
  options: MetaPageViewServerOptions,
  now = Date.now(),
): MetaPageViewCapiEvent | null {
  if (!options.enabled || !options.accessToken || !isSubmissionId(payload.eventId)) return null;
  if (request.headers.get("X-Meta-Assessment-Notice") !== META_PAGEVIEW_NOTICE_VERSION) return null;
  if (new URL(request.url).origin !== PUBLIC_ORIGIN) return null;

  const clientUserAgent = request.headers.get("user-agent")?.trim();
  if (!clientUserAgent || clientUserAgent.length > 512) return null;

  const cookies = request.headers.get("cookie") ?? "";
  if (readMetaPageViewConsent(cookies) !== true) return null;

  const eventSourceUrl = validateMetaPageViewSourceUrl(payload.pageLocation);
  if (!eventSourceUrl) return null;

  // Reuse the same trusted Cloudflare edge IP checks as meta-assessment-server.ts; never fall back to X-Forwarded-For.
  const ip = request.headers.get("CF-Connecting-IP")?.trim();
  const version = ip ? isIP(ip) : 0;
  const workerIp = version === 6 && !ip!.includes("%") && new URL(`http://[${ip}]/`).hostname === "[2a06:98c0:3600::103]";
  const reason = !ip ? "missing_ip" : !version || ip.includes("%") ||
    (version === 4 && Number(ip.split(".")[0]) >= 240) ? "invalid_ip" :
    workerIp || request.headers.has("CF-Worker") ? "untrusted_worker_request" : null;
  if (reason) {
    console.warn("Meta pageview event skipped", { reason });
    return null;
  }

  const fbp = readMetaIdentifier(cookies, "_fbp", now);
  const fbc = readMetaIdentifier(cookies, "_fbc", now);

  return {
    data: [{
      event_name: META_PAGEVIEW_EVENT,
      event_id: payload.eventId,
      event_time: Math.floor(now / 1000),
      action_source: "website",
      event_source_url: eventSourceUrl,
      user_data: {
        client_user_agent: clientUserAgent,
        client_ip_address: ip!,
        ...(fbp ? { fbp } : {}),
        ...(fbc ? { fbc } : {}),
      },
    }],
  };
}

export async function sendMetaPageView(
  event: MetaPageViewCapiEvent,
  accessToken: string,
  upstream: typeof fetch = fetch,
) {
  try {
    const res = await upstream(`https://graph.facebook.com/v25.0/${META_ASSESSMENT_DATASET}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(event),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(3500),
    });
    // Keep credentials, visitor data, cookies, and raw vendor response out of logs.
    if (!res.ok) {
      let errorCode: number | undefined;
      let errorSubcode: number | undefined;
      try {
        const result = await res.json() as { error?: { code?: unknown; error_subcode?: unknown } };
        if (typeof result?.error?.code === "number") errorCode = result.error.code;
        if (typeof result?.error?.error_subcode === "number") errorSubcode = result.error.error_subcode;
      } catch {
        // Do not log raw vendor response.
      }
      console.warn("Meta pageview event rejected", { status: res.status, code: errorCode, subcode: errorSubcode });
      return;
    }
    const result: unknown = await res.json();
    if (!result || typeof result !== "object" || !("events_received" in result) || result.events_received !== 1) {
      console.warn("Meta did not confirm receipt of the pageview event");
    } else {
      console.info("Meta pageview event receipt confirmed");
    }
  } catch {
    console.warn("Meta pageview event delivery failed");
  }
}

export async function handleMetaPageViewRequest(
  request: Request,
  options: MetaPageViewServerOptions,
  schedule: (event: MetaPageViewCapiEvent, accessToken: string) => void,
  now = Date.now(),
): Promise<Response> {
  if (request.method !== "POST") return response(405, { error: "method_not_allowed" });

  let requestOrigin: string;
  try { requestOrigin = new URL(request.url).origin; }
  catch { return response(400, { error: "invalid_request" }); }

  const secFetchSite = request.headers.get("sec-fetch-site");
  if (requestOrigin !== PUBLIC_ORIGIN ||
      request.headers.get("origin") !== PUBLIC_ORIGIN ||
      ![null, "same-origin"].includes(secFetchSite)) {
    return response(403, { error: "origin_rejected" });
  }

  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" ||
      request.headers.get("x-meta-pageview-request") !== "1") {
    return response(415, { error: "json_required" });
  }

  if (Number(request.headers.get("content-length")) > BODY_LIMIT) {
    return response(413, { error: "body_too_large" });
  }

  if (!options.enabled) return response(204);
  if (!options.accessToken) {
    console.warn("Meta pageview configuration missing access token");
    return response(204);
  }

  if (request.headers.get("X-Meta-Assessment-Notice") !== META_PAGEVIEW_NOTICE_VERSION ||
      readMetaPageViewConsent(request.headers.get("cookie") ?? "") !== true) {
    return response(403, { error: "consent_required" });
  }

  const raw = await readBoundedText(request, BODY_LIMIT);
  if (raw === null) return response(413, { error: "body_too_large" });

  let parsed: unknown;
  try { parsed = JSON.parse(raw); }
  catch { return response(400, { error: "invalid_json" }); }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return response(400, { error: "invalid_payload" });
  }
  const body = parsed as Record<string, unknown>;
  const keys = Object.keys(body);
  if (keys.length !== 2 || !Object.hasOwn(body, "eventId") || !Object.hasOwn(body, "pageLocation") ||
      !isSubmissionId(body.eventId) || !validateMetaPageViewSourceUrl(body.pageLocation)) {
    return response(400, { error: "invalid_payload" });
  }

  const event = prepareMetaPageView(request, { eventId: body.eventId, pageLocation: String(body.pageLocation) }, options, now);
  if (!event) return response(204);

  try { schedule(event, options.accessToken); }
  catch { console.warn("Meta pageview scheduling failed"); }

  return response(202);
}
