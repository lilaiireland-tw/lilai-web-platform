# 2026-12-08 Google account follow-up

Status: **DRAFT / RELEASE BLOCKED. Part of #106; PR #107 only.**

## Account evidence supplied by Alex

Source: Alex's written report of manual production account inspection on the
evening of 2026-12-08. Codex did not inspect the account UI or screenshots and
did not change these settings. The reported 21:16 publication time has no
explicit timezone in the source; do not silently label it UTC.

| Area | Alex-reported production state |
| --- | --- |
| Ads Customer Data terms | Accepted; previously not accepted |
| Enhanced Conversions | Enabled; previously disabled; Google Tag integration |
| Enhanced Conversions for Leads | Remains unconfigured |
| Allow user-provided data capabilities | Enabled |
| Automatic user-provided data detection | Operated to disable; code integration selected; saved/effective state still needs verification |
| Google Tag publication | Version 3, 2026-12-08 21:16; `Google Tag - Enhanced Conversions Setup` |
| Auto-tagging | Confirmed enabled |
| Existing URL tracking | Present; individual parameters not yet audited |
| Destinations/actions | AW-17610996814, G-06M3GS0WS0; all three original Ads goals retained |
| GA4 Ads link | 905-375-3337 linked; account ad personalization enabled |
| Ad personalization regions | 307/307 |
| Granular location/device collection | Enabled |
| Enhanced Measurement | All seven features enabled |
| History pageviews | Intended OFF; saved effective setting and publication synchronization unconfirmed |
| Email data redaction | Enabled |
| Event/user retention | 14 months; reset on new activity OFF |

Pending paired v3 notice/consent approval and publication: Google Signals,
GA4 user-provided data collection, user-data collection acknowledgement,
URL personal-data parameter redaction, Cookie Banner/privacy policy and the
website Google V3 release marker. Google Tag Version 3 is **not** the website
`google.v3` build marker. Do not infer consent expansion from the account change.

## Evidence and interpretation

- [Fresh official scripts](issue106-google-post-account-fixtures.json): six
  unchanged responses downloaded after the reported update, with individual
  UTC times, byte counts and SHA256. Older fixtures remain historical only.
- [Current full validation record](issue106-post-account-validation.json):
  Basic Consent **73/73 PASS** (205.8s), units **46/46 PASS**, full ACK suite
  **6 passed / 1 failed / 0 skipped** (56.6s). All three ACK Ads requests retain
  their original identity, correct expected EC hashes and one canonical
  conversion transport. Signup GA4 successes each occur once. Assessment GA4
  success remains intermittent: one diagnostic run observed it, subsequent
  retained assertions fail after an additional 15-second poll. No unique cause
  established; do not relabel this a missing-EC failure or claim all ACK tests
  passed. Build, typecheck, layout/design-system and consent/analytics checks
  passed. No live collection request was allowed through.
- [Read-only production inventory](issue106-post-account-production.json):
  HTML and same-origin JS only; no browser JS execution or collection. Four
  Next/Signup routes and two WP routes returned 200. No downloaded asset
  contains `google.v3`; the Next shared chunk still references the measurement
  iframe. WP about/category HTML contains a direct AW loader and config, GTM Kit
  assets, and no shared entry or either consent-cookie identifier. HTML alone
  does not establish whether another runtime blocks collection; WP Basic Mode
  and duplicate sender acceptance remain unverified.
- Latest successful Production Deploy: [47978138447](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47978138447),
  main `b14ceb4b9019301da728beec182dfec2652da9b9`. Read-only GitHub variable
  inspection found repository `NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1`,
  no Google marker variable, and no production-environment variables.
- Candidate `.env.example` defaults Google marker disabled. Production platform
  config has the correct GA4 ID but no Google marker. Production Deploy does
  not pass `NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE` to its build. A repository
  variable alone would therefore not activate it. Signup public UI belongs to
  the same Next build; its backend requires no Google change. WP must consume
  the exact same-build JS/CSS/manifest with `googleConsentRelease=google.v3`.
  Existing release preflight checks the CRM marker only, not the Google marker.
  Do not treat existing CI/release success as a V3 parity check.

## Remaining Alex actions and shortest release path

1. Reopen the Google Tag published configuration and GA4 web stream; capture
   saved code-only detection and History OFF states, IDs/version/timezone.
   Audit existing Ads tracking template/final URL suffix/custom parameters for
   valid attribution and absence of contact/private values. Preserve current
   IDs, labels, events, goals, bids and account links.
2. Review and approve the [complete Chinese notice and migration](../google-consent-v3-review.md).
   Complete eligible pending Signals/GA4 UPD/acknowledgement and URL redaction
   settings in a coordinated rollout; these are not covered by old v2 consent.
3. Resolve the retained intermittent assessment GA4 success-request failure and
   complete actual Google EC/receipt acceptance before activation. The fresh
   original-JS Basic Consent suite is **73 passed / 0 failed / 0 skipped**,
   including independent official EC reference and all three permission-positive
   cases. Expected SHA-256 bytes are serialized by the vendor as Base64URL in
   `em`; older tests incorrectly searched for hexadecimal text. The new scripts
   now produce matching contact hashes; old fixtures had no observed `em`.
   Both effective vendor/config changes and the assertion defect matter; no
   experiment isolates account settings as the sole root cause. Recheck latest
   fixtures after any further account publication.
   A before/after association cannot prove the account was the sole cause.
4. Before merge/release, wire the reviewed Google marker through the existing
   production build workflow and validate the compiled Next/Signup bundle plus
   WP manifest agree; keep disabled until approval. This follow-up documents
   the missing wiring without changing release infrastructure or enabling it.
5. Prepare WP sender replacement, policy/CMP integration, old-plugin/snippet
   inventory and cache/rollback plan. Alex must authorize/install the shared
   same-build entry and remove competing Google owners. Do not add a second
   tag beside the current direct loader. Preserve unrelated plugins/features.
6. Human review/merge PR #107 to develop, then the normal reviewed main release;
   exact-main CI success and existing `mode=release` Production Deploy only.
   Coordinate WP/assets/notices/account state and retain the verified rollback
   pair. No first-cutover or manual versions deployment. No action performed here.
7. After release, Alex verifies real Tag Assistant, successful collection HTTP,
   GA4/Ads receipt and EC diagnostics separately on Next, Signup both intents
   and WP article/landing/category. Exercise reject/partial/all/revoke, SPA/full
   navigation, one logical page_view and ACK-only action counts. Desktop 1440,
   mobile 390, keyboard focus/overflow, unsent forms, console/hydration and
   Safari/LINE remain manual QA. Any live three-action submissions need Alex's
   separate approved identity/count/window and reporting-impact arrangement;
   this task does not authorize them. Leave delayed diagnostics pending rather
   than submitting again. Keep #106 OPEN and PR Draft until evidence passes.

Official references checked in this follow-up:
[manual pageviews and duplicate prevention](https://developers.google.com/analytics/devguides/collection/ga4/views),
[Ads EC setup and validation](https://support.google.com/google-ads/answer/13258081?hl=en),
[official event/config/set user_data and prerequisites](https://support.google.com/analytics/answer/14171598?hl=en).
No account changes, live conversions, deployment or backend business changes.
