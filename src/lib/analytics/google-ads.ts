import { ADS_TAG_ID, sendGoogleEvent, type GoogleContactData } from "./google-measurement";
export const GOOGLE_ADS_TAG_ID = ADS_TAG_ID;
export const CONSULTATION_CONVERSION_SEND_TO = "AW-17610996814/Ynp6CPHkhe4cEM74yc1B";
export const GOOGLE_ADS_SCRIPT_URL = "https://www.googletagmanager.com/gtag/js?id=" + GOOGLE_ADS_TAG_ID;
export type GoogleAdsWindow = Pick<Window, "location" | "document"> & Partial<Pick<Window, "__lilaiGoogleSend">>;
export type GoogleAdsRuntime = { productionDeployment: boolean; browserWindow?: GoogleAdsWindow };
export type GoogleAdsConversionGuard = { sent: boolean };
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; }
}
export function isAuthorizedGoogleAdsRuntime({ productionDeployment, browserWindow = typeof window === "undefined" ? undefined : window }: GoogleAdsRuntime) {
  return Boolean(productionDeployment && browserWindow?.location.hostname === "lilaiireland.com");
}
export function trackConsultationConversion(guard: GoogleAdsConversionGuard, runtime: GoogleAdsRuntime, submissionId: string, contact?: GoogleContactData) {
  if (guard.sent || !isAuthorizedGoogleAdsRuntime(runtime) || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)) return false;
  const sent = sendGoogleEvent("advertising", "conversion", {
    send_to: CONSULTATION_CONVERSION_SEND_TO, transaction_id: submissionId,
  }, runtime.browserWindow as Window | undefined, contact);
  if (sent) guard.sent = true;
  return sent;
}
