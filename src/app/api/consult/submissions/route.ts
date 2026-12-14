import { after } from "next/server";
import { META_ASSESSMENT_RELEASE } from "@/lib/analytics/meta-assessment";
import { metaAssessmentAuthorized, prepareMetaAssessment, sendMetaAssessment } from "@/lib/analytics/meta-assessment-server";
import { proxyConsultation } from "@/lib/consult/proxy";
import { isProductionDeployment } from "@/lib/deployment";

export function POST(request: Request) {
  return proxyConsultation(request, false, process.env.CONSULT_GAS_ENDPOINT, undefined, undefined, submissionId => {
    const accessToken = process.env.META_ASSESSMENT_ACCESS_TOKEN;
    if (!accessToken) {
      if (META_ASSESSMENT_RELEASE && isProductionDeployment()) console.warn("Meta assessment configuration missing access token");
      return false;
    }
    const options = {
      enabled: META_ASSESSMENT_RELEASE && isProductionDeployment(),
      accessToken,
    };
    if (!metaAssessmentAuthorized(request, submissionId, options)) return false;
    const event = prepareMetaAssessment(request, submissionId, options);
    // Missing visitor IP skips CAPI without suppressing the ACK-gated Pixel.
    if (!event) return true;
    // Optional measurement must not delay or fail an accepted assessment.
    try { after(() => sendMetaAssessment(event, accessToken)); }
    catch { return false; }
    return true;
  });
}
