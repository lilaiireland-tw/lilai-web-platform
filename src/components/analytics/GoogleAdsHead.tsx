/** Local defaults only. CookieConsent owns the consent-gated Google runtime. */
export function GoogleAdsHead() {
  return <><meta name="referrer" content="strict-origin-when-cross-origin" /><script id="lilai-google-consent-default" dangerouslySetInnerHTML={{ __html: `
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
window.gtag('consent', 'default', {
  ad_storage: 'denied', analytics_storage: 'denied',
  ad_user_data: 'denied', ad_personalization: 'denied'
});
` }} /></>;
}
