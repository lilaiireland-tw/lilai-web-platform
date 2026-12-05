/** Local defaults only. CookieConsent owns the consent-gated Google runtimes. */
export function GoogleAdsHead() {
  return <script id="lilai-google-consent-default" dangerouslySetInnerHTML={{ __html: `
window.dataLayer = window.dataLayer || [];
window.dataLayer.push(['consent', 'default', {
  ad_storage: 'denied', analytics_storage: 'denied',
  ad_user_data: 'denied', ad_personalization: 'denied'
}]);
` }} />;
}
