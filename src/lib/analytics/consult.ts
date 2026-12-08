import { sendGoogleEvent, type GoogleContactData } from "./google-measurement";
import type { GoogleAdsWindow } from "./google-ads";
type ConsultEvent = "consult_form_start" | "consult_step_view" | "consult_step_complete" |
  "consult_validation_error" | "consult_submit_attempt" | "consult_submit_success";
export function createConsultAnalytics(runtime: {
  productionDeployment: boolean; measurementId?: string; browserWindow?: GoogleAdsWindow;
}) {
  const observed = new Set<string>();
  return (event: ConsultEvent, step?: number, submissionId?: string, contact?: GoogleContactData) => {
    const once = ["consult_form_start", "consult_step_view", "consult_step_complete", "consult_submit_success"].includes(event);
    const key = `${event}:${step ?? ""}:${event === "consult_submit_success" ? submissionId : ""}`;
    if (!runtime.productionDeployment || !runtime.measurementId || !/^G-[A-Z0-9]+$/.test(runtime.measurementId) || (once && observed.has(key))) return;
    if (["consult_step_view", "consult_step_complete", "consult_validation_error"].includes(event) &&
        (step === undefined || !Number.isInteger(step) || step < 1 || step > 5)) return;
    if (event === "consult_submit_success" && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId ?? "")) return;
    const sent = sendGoogleEvent("analytics", event, {
      send_to: runtime.measurementId, form_id: "consult-assessment",
      ...(step !== undefined && Number.isInteger(step) && step >= 1 && step <= 5 ? { step_number: step } : {}),
      ...(event === "consult_submit_success" ? { submission_id: submissionId! } : {}),
    }, runtime.browserWindow as Window | undefined, event === "consult_submit_success" ? contact : undefined);
    if (sent && once) observed.add(key);
  };
}
