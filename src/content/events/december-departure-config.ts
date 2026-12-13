// Publication settings reflect the operations owner's approval; Production deployment remains pending.
export const departureConfig = {
  "campaignId": "december_departure_2026",
  "campaignStatus": "active",
  "startDate": "2026-12-01",
  "endDate": "2026-12-31",
  "timeZone": "Asia/Taipei",
  "planUrl": "https://lilaiireland.com/consult/",
  "officialLineUrl": "https://line.me/R/ti/p/@lilaiireland",
  "linePrefill": {
    "enabled": false,
    "tested": false,
    "oaBasicId": null,
    "message": "嗨，我已完成免費出發評估，想領取說明分享會重播。請問如何確認我的評估資料？"
  },
  "goUrl": "https://lilaiireland.com/language-school-signup",
  "talkQuotaFull": false,
  "talkGiftQuota": 20,
  "planPrizeAmount": 500,
  "planWinnerCount": 2,
  "talkGiftAmount": 155,
  "goPrizeAmount": 3000,
  "goWinnerCount": 3,
  "goPrizePerWinner": 1000,
  "officialTermsApproved": true,
  "publishedAt": "2026-12-13T00:33:28Z",
  "launchGate": {
    "officialLineUrlVerified": true,
    "assessmentUrlVerified": true,
    "calculatorDeliveryConfirmed": true,
    "drawRulesAndWinnerCountsConfirmed": true,
    "drawDateAndNotificationConfirmed": true,
    "goSignupDefinitionConfirmed": true,
    "consultEligibilityDefinitionConfirmed": true,
    "privacyAndConsentReviewed": true,
    "organizerDetailsConfirmed": true,
    "voucherExpiryAndDeliveryConfirmed": true,
    "officialTermsPublished": true,
    "productImageMatchesDeliveredFile": true,
    "youtubeReplayAccessTested": true,
    "backupWinnerAndDeliveryRulesConfirmed": true,
    "refundAndPrizeRecoveryReviewed": true,
    "goPrizeChangeImpactReviewed": true
  },
  "forwardQueryParams": [],
  "analytics": {
    "enabled": true,
    "mode": "dataLayer",
    "sendInDraft": false,
    "debug": false
  },
  "cookieBannerSelectors": [
    "[class*='cookie-consent_positioner']",
    "#eu-cookie-law",
    ".widget_eu_cookie_law_widget",
    "#cmplz-cookiebanner-container .cmplz-cookiebanner",
    ".cky-consent-container",
    "#CybotCookiebotDialog",
    "#cookie-law-info-bar",
    "#moove_gdpr_cookie_info_bar"
  ],
  "fixedHeaderSelectors": [
    "#wpadminbar",
    "header",
    "[class*='layout_topStrip']"
  ]
} as const;

// Inclusive final second in Asia/Taipei; shared by build, Router and Top Strip.
export const departureEndAt = `${departureConfig.endDate}T23:59:59+08:00`;
export const departureExpiresAt = Date.parse(departureEndAt) + 1000;
