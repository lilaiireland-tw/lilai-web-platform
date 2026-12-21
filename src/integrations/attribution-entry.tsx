import { createRoot } from "react-dom/client";
import { CookieConsent } from "../components/analytics/CookieConsent";
import { startAttributionCapture } from "../lib/analytics/attribution";
import { startBlogAssessmentCtaTracking } from "../lib/analytics/blog-assessment-cta";
import { APPROVED_ATTRIBUTION_POLICY } from "../lib/analytics/attribution-schema";
import "../styles/fonts.css";
import "../styles/tokens.css";

// One owner for consent and purpose-gated Google runtimes on the same host.
if (document.body &&
    !document.getElementById("lilai-google-consent-default") && !document.getElementById("lilai-shared-consent")) {
  const container = document.createElement("div");
  container.id = "lilai-shared-consent";
  document.body.append(container);
  createRoot(container).render(<CookieConsent productionDeployment={!!APPROVED_ATTRIBUTION_POLICY.enabled} />);
  startAttributionCapture();
  if (APPROVED_ATTRIBUTION_POLICY.enabled) startBlogAssessmentCtaTracking();
}
