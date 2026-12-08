import { GA4_MEASUREMENT_ID, sendGoogleEvent, type GoogleContactData } from "@/lib/analytics/google-measurement";
import type { ServiceType } from "./types";
const firedEvents = new Set<string>();
export const GOOGLE_ADS_CONVERSION_SEND_TO: Readonly<Record<ServiceType, string>> = {
  direct_application: "AW-17610996814/MeKhCKz2-e0cEM74yc1B",
  consultation: "AW-17610996814/b4bzCNrO-u0cEM74yc1B",
};
// Existing callers may supply UI copy or answers; none of those values leave here.
export function trackEvent(event: string, _payload: Record<string, unknown> = {}, onceKey?: string) {
  const key = onceKey ?? event;
  if (firedEvents.has(key)) return;
  if (sendGoogleEvent("analytics", event, { send_to: GA4_MEASUREMENT_ID, form_id: "language-school-signup" })) firedEvents.add(key);
}
export function trackSignupSuccess(serviceType: ServiceType, applicationId: string, contact?: GoogleContactData) {
  if (!/^ST-\d{6,}$/.test(applicationId)) return false;
  const event = serviceType === "consultation" ? "consultation_request_submit" : "direct_application_submit";
  const key = `ga4:${serviceType}:${applicationId}`;
  if (firedEvents.has(key)) return false;
  const sent = sendGoogleEvent("analytics", event, { send_to: GA4_MEASUREMENT_ID,
    form_id: "language-school-signup", service_type: serviceType, submission_id: applicationId }, undefined, contact);
  if (sent) firedEvents.add(key);
  return sent;
}
export function trackGoogleAdsConversion(serviceType: ServiceType, applicationId: string, contact?: GoogleContactData): boolean {
  if (typeof window === "undefined" || !/^ST-\d{6,}$/.test(applicationId)) return false;
  const transactionId = `${serviceType}:${applicationId}`;
  const onceKey = `google-ads:${transactionId}`;
  if (firedEvents.has(onceKey)) return false;
  try { if (window.sessionStorage.getItem(onceKey) === "sent") return false; } catch { /* Memory guard remains available. */ }
  const sent = sendGoogleEvent("advertising", "conversion", {
    send_to: GOOGLE_ADS_CONVERSION_SEND_TO[serviceType], transaction_id: transactionId,
  }, undefined, contact);
  if (!sent) return false;
  firedEvents.add(onceKey);
  try { window.sessionStorage.setItem(onceKey, "sent"); } catch { /* Memory guard remains available. */ }
  return true;
}
