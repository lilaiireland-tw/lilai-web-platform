import {
  META_ASSESSMENT_DATASET,
  META_ASSESSMENT_EVENT,
  META_ASSESSMENT_URL,
  META_ASSESSMENT_NOTICE_VERSION,
  readMetaAssessmentConsent,
} from "./meta-assessment";
import { isSubmissionId } from "../consult/ack";

type MetaAssessmentOptions = { enabled: boolean; accessToken?: string };

export function prepareMetaAssessment(request: Request, eventId: string, options: MetaAssessmentOptions, now = Date.now()) {
  const clientUserAgent = request.headers.get("user-agent")?.trim();
  if (!options.enabled || !options.accessToken || !isSubmissionId(eventId) ||
      request.headers.get("X-Meta-Assessment-Notice") !== META_ASSESSMENT_NOTICE_VERSION ||
      new URL(request.url).origin !== new URL(META_ASSESSMENT_URL).origin ||
      !clientUserAgent || clientUserAgent.length > 512 ||
      readMetaAssessmentConsent(request.headers.get("cookie") ?? "") !== true) return null;

  return {
    data: [{
      event_name: META_ASSESSMENT_EVENT,
      event_id: eventId,
      event_time: Math.floor(now / 1000),
      action_source: "website",
      event_source_url: META_ASSESSMENT_URL,
      user_data: { client_user_agent: clientUserAgent },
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
