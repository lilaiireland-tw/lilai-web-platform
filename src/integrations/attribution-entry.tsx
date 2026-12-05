import { createRoot } from "react-dom/client";
import { CookieConsent } from "../components/analytics/CookieConsent";
import { startAttributionCapture } from "../lib/analytics/attribution";
import { CONSENT_CHANGE_EVENT, readConsentCookie, REJECTED_PREFERENCES, toGoogleConsent } from "../lib/analytics/consent";
import "../styles/tokens.css";

// Manual WordPress / independent Signup entry. Does not install any Google tag.
if (!document.getElementById("lilai-shared-consent")) {
  const container = document.createElement("div");
  container.id = "lilai-shared-consent";
  document.body.append(container);
  createRoot(container).render(<CookieConsent productionDeployment={false} />);
  startAttributionCapture();
  const syncGoogle = () => {
    window.gtag?.("consent", "update", toGoogleConsent(readConsentCookie(document.cookie) ?? REJECTED_PREFERENCES));
  };
  syncGoogle();
  window.addEventListener(CONSENT_CHANGE_EVENT, syncGoogle);
}
