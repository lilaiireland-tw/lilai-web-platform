import { after } from "next/server";
import { META_ASSESSMENT_RELEASE } from "@/lib/analytics/meta-assessment";
import { prepareMetaAssessment, sendMetaAssessment } from "@/lib/analytics/meta-assessment-server";
import { proxyConsultation } from "@/lib/consult/proxy";
import { isProductionDeployment } from "@/lib/deployment";

export function POST(request: Request) {
  return proxyConsultation(request, false, process.env.CONSULT_GAS_ENDPOINT, undefined, undefined, submissionId => {
    const accessToken = process.env.META_ASSESSMENT_ACCESS_TOKEN;
    if (!accessToken) {
      if (META_ASSESSMENT_RELEASE && isProductionDeployment()) console.warn("Meta assessment configuration missing access token");
      return false;
    }
    const event = prepareMetaAssessment(request, submissionId, {
      enabled: META_ASSESSMENT_RELEASE && isProductionDeployment(),
      accessToken,
    });
    if (!event) return false;
    // Optional measurement must not delay or fail an accepted assessment.
    try { after(() => sendMetaAssessment(event, accessToken)); }
    catch { return false; }
    return true;
  });
}
