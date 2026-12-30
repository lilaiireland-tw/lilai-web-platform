import { after } from "next/server";
import { META_PAGEVIEW_RELEASE } from "@/lib/analytics/meta-assessment";
import { handleMetaPageViewRequest, sendMetaPageView } from "@/lib/analytics/meta-pageview-server";
import { isProductionDeployment } from "@/lib/deployment";

export function POST(request: Request) {
  return handleMetaPageViewRequest(
    request,
    {
      enabled: META_PAGEVIEW_RELEASE && isProductionDeployment(),
      accessToken: process.env.META_ASSESSMENT_ACCESS_TOKEN,
    },
    (event, accessToken) => {
      after(() => sendMetaPageView(event, accessToken));
    },
  );
}
