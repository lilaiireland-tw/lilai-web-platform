import { isIP } from "node:net";
import {
  META_ASSESSMENT_DATASET,
  META_ASSESSMENT_EVENT,
  META_ASSESSMENT_URL,
  META_ASSESSMENT_NOTICE_VERSION,
  META_PAGEVIEW_NOTICE_VERSION,
  readApprovedMetaNoticeVersion,
  readMetaAssessmentConsent,
} from "./meta-assessment";
import { readMetaIdentifier } from "./meta-identifiers";
import { isSubmissionId } from "../consult/ack";

type MetaAssessmentOptions = { enabled: boolean; accessToken?: string };

export function metaAssessmentAuthorized(request: Request, eventId: string, options: MetaAssessmentOptions) {
  const clientUserAgent = request.headers.get("user-agent")?.trim();
  const notice = request.headers.get("X-Meta-Assessment-Notice");
  const cookieHeader = request.headers.get("cookie") ?? "";
  return !(!options.enabled || !options.accessToken || !isSubmissionId(eventId) ||
      (notice !== META_ASSESSMENT_NOTICE_VERSION && notice !== META_PAGEVIEW_NOTICE_VERSION) ||
      readApprovedMetaNoticeVersion(cookieHeader) !== notice ||
      new URL(request.url).origin !== new URL(META_ASSESSMENT_URL).origin ||
      !clientUserAgent || clientUserAgent.length > 512 ||
      readMetaAssessmentConsent(cookieHeader) !== true);
}

export function prepareMetaAssessment(request: Request, eventId: string, options: MetaAssessmentOptions, now = Date.now()) {
  if (!metaAssessmentAuthorized(request, eventId, options)) return null;
  const clientUserAgent = request.headers.get("user-agent")!.trim();
  // The production Router forwards the original request to the private Platform
  // binding. Runtime CF-Worker injection is unverified; keep rejecting it rather
  // than trusting a possibly rewritten IP. Never fall back to X-Forwarded-For.
  const ip = request.headers.get("CF-Connecting-IP")?.trim();
  const version = ip ? isIP(ip) : 0;
  const workerIp = version === 6 && !ip!.includes("%") && new URL(`http://[${ip}]/`).hostname === "[2a06:98c0:3600::103]";
  const reason = !ip ? "missing_ip" : !version || ip.includes("%") ||
    (version === 4 && Number(ip.split(".")[0]) >= 240) ? "invalid_ip" :
    workerIp || request.headers.has("CF-Worker") ? "untrusted_worker_request" : null;
  if (reason) {
    console.warn("Meta assessment event skipped", { reason });
    return null;
  }
  const cookies = request.headers.get("cookie") ?? "";
  const fbp = readMetaIdentifier(cookies, "_fbp", now);
  const fbc = readMetaIdentifier(cookies, "_fbc", now);

  return {
    data: [{
      event_name: META_ASSESSMENT_EVENT,
      event_id: eventId,
      event_time: Math.floor(now / 1000),
      action_source: "website",
      event_source_url: META_ASSESSMENT_URL,
      user_data: {
        client_user_agent: clientUserAgent,
        client_ip_address: ip!,
        ...(fbp ? { fbp } : {}),
        ...(fbc ? { fbc } : {}),
      },
    }],
  };
}

export async function sendMetaAssessment(event: NonNullable<ReturnType<typeof prepareMetaAssessment>>, accessToken: string, upstream = fetch) {
  try {
    const response = await upstream(`https://graph.facebook.com/v25.0/${META_ASSESSMENT_DATASET}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(event),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(3500),
    });
    // Keep credentials, visitor data and the vendor response out of logs.
    if (!response.ok) {
      let errorCode: number | undefined;
      let errorSubcode: number | undefined;

      try {
        const result = await response.json() as {
          error?: {
            code?: unknown;
            error_subcode?: unknown;
          };
        };

        if (typeof result?.error?.code === "number") {
          errorCode = result.error.code;
        }

        if (typeof result?.error?.error_subcode === "number") {
          errorSubcode = result.error.error_subcode;
        }
      } catch {
        // Do not log raw vendor response.
      }

      console.warn("Meta assessment event rejected", {
        status: response.status,
        code: errorCode,
        subcode: errorSubcode,
      });

      return;
    }
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || !("events_received" in result) || result.events_received !== 1) {
      console.warn("Meta did not confirm receipt of the assessment event");
    } else {
      console.info("Meta assessment event receipt confirmed");
    }
  } catch {
    console.warn("Meta assessment event delivery failed");
  }
}
