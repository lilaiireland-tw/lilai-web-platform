# Issue #106 / PR #107: consented Google measurement expansion

Status: **DRAFT / RELEASE BLOCKED**. The latest operating decision supersedes the
previous blanket disabling of Enhanced Conversions, Google Signals, automatic
user-provided-data capabilities and personalization. Basic Mode, one official
main-document gtag.js runtime, the existing destinations, valid ACKs and all
three conversion identities remain. No account/WP changes, merge or deployment.

Latest follow-up: [assessment GA4 diagnosis](qa/issue106-final-diagnosis.md) proves
the previous rapid double-click fixture exhausted the official vendor limiter;
ACK outcomes now run in separate documents with all success/EC/dedup assertions.
The [release preparation](google-106-release-preparation.md) wires the Google
marker into both production build workflows, checks compiled Next/Signup/WP
parity before upload and checks served markers during forward-release verify.
It also provides the WP replacement/cache/rollback steps and Alex checklist.
Older missing-marker and EC/assessment failures below are historical evidence,
not the current local acceptance result. Real Google receipt remains pending.

The complete Chinese Banner/policy draft, purpose matrix, migration and
manual-versus-automatic matching decision are in
[the v3 review packet](google-consent-v3-review.md). Alex must review the complete
copy and migration before activation. Technical implementation is not a legal
compliance determination.

## Production evidence and current blocker

**2026-12-08 evening account update:** Alex reports Ads terms accepted, EC and
user-provided-data capabilities enabled, code-only integration selected and
Google Tag Version 3 published at 21:16 (source timezone unspecified). GA4 link,
personalization, enhanced measurement, email redaction and 14-month/reset-off
retention are reported confirmed. History OFF and automatic detection OFF still
need saved/effective verification. See the [complete attributed account record,
production marker inventory and shortest release path](qa/issue106-account-update-20261208.md).
The [post-account fixtures](qa/issue106-google-post-account-fixtures.json)
supersede the older v3 fixtures for current testing. Account publication does
not publish the website or establish matching, consent isolation or receipt.

Alex's latest reported real production Tag Assistant screenshots show connected,
`G-06M3GS0WS0` and `AW-17610996814`, with both destinations on the Ads tag.
They identify img-src blocks for `www.googletagmanager.com/td` and `/a`, and a
connect-src block for `ad.doubleclick.net/ccm/s/collect`. This supersedes the older
zero-tag observation. [The attributed evidence record](qa/issue106-production-tag-assistant-update.json)
does not claim Codex inspected newly supplied screenshot files. Earlier hashes,
production SHA and historical observations remain in
[baseline](qa/issue106-baseline.json) and [Tag Assistant history](qa/issue106-tag-assistant.json).
Detection, a successful collection HTTP response and Google backend receipt are
three separate acceptance layers.

Historical pre-account-update result (superseded by the evening follow-up record):
unmodified official JS was downloaded; URLs/hashes are in
[the v3 fixture record](qa/issue106-google-v3-fixtures.json). The original vendor
suite currently constructs all normal conversion requests, but its positive
Enhanced Conversions assertions do not find the expected contact hashes in `em`.
The independent **official global user_data snippet control also fails that
positive assertion**. This rules out claiming that event/dataLayer presence alone
proves matching. Account eligibility, accepted terms, product/action settings and
any required official response processing remain unverified; the experiment
alone does not prove which is responsible. Additional after-load/global, explicit
config-enable and Gmail-shaped synthetic-contact controls each constructed two
conversion requests with no em field and no raw email. All collection is aborted in local
QA. Do not fetch a live conversion response or change account terms to make this
test pass. Do not delete the positive assertions, fake vendor JS, or claim EC
acceptance. Keep the release marker disabled until resolved and retested.

## Restrictions reviewed and resulting implementation

| Previous restriction | Candidate behavior / reason |
| --- | --- |
| Main document could not own measurement | One head gtag.js, one dataLayer/gtag, standard Consent V2 default denied then current explicit update; no frame/GTM container |
| Normal-use networkCeiling / incomplete endpoint lists | Removed; no Google endpoint filtering during normal authorized use or Tag Assistant |
| All nonempty Ads-only referrers blocked | Removed; safe public same/external-origin paths and harmless public query context work |
| All queries on original referrers blocked | Allow bounded public marketing/query values; retain blocking for credentials, private paths, tokens, contact fields and unsafe original referrers that vendor JS can inspect |
| Public path grammar rejected .html/.php and short numeric public IDs | Accept normal public file paths and public IDs; keep private route families, contact-like path segments and long private identifiers blocked |
| page_location/referrer reduced to path/origin; all no-referrer | Keep validated marketing URL, public referrer and campaign context; use strict-origin-when-cross-origin on normal pages/loader, no-referrer only for unsafe outgoing context |
| UTM stripped for Ads-only; additional Google marketing parameters discarded | Preserve valid UTM/extended campaign fields when either purpose is authorized, authorized Google click IDs, incoming _gl, intent/debug and safe public WP query routing |
| Unknown URL values stopped a whole public page | Remove unknown/unsafe current-page parameters before Google; do not change canonical/routing; exclude preview/private endpoints rather than rewriting their functional private URLs |
| allow_google_signals always false | Dynamically true only with analytics + advertising + personalization under renewed v3 consent |
| allow_ad_personalization_signals always false | Dynamically follows advertising + personalization; no hidden personalization from analysis/matching alone |
| allow_enhanced_conversions always false | Dynamically follows advertising; selected contact data enters official user_data only at valid ACK success |
| ads_data_redaction always true / url_passthrough always false | Redaction remains true when Ads denied, false when granted; passthrough enabled only with authorized Ads, not a way to send denied pings |
| No official customer matching path | Explicit email and valid international phone on the existing three success events/conversions; official user_data, Google hashing, no CRM upload or custom collect protocol |
| Automatic events broadly disabled in account recommendations | Retain normal Enhanced Measurement/automatic events; disable only duplicate history pageviews for the manual page_view owner; automatic form_submit is an attempt, not an ACK success/conversion |
| Existing v2 silently gaining broader purposes | Never; v3 scope receipt + matching v2 CRM projection + reviewed release marker required |

Current query support includes the five legacy UTM fields plus utm_id,
utm_source_platform, utm_creative_format, utm_marketing_tactic, srsltid; Ads gclid,
gbraid, wbraid, dclid, gclsrc, gad_source, gad_campaignid; bounded official _gl,
Tag Assistant debug and Signup intent; safe existing WP p/page_id/search values.
Unknown current-page fields are removed from history without redirecting. Valid
existing DOM anchors remain. This is URL data validation, not a Google endpoint
allowlist. Google extra parameters do not change the existing CRM wire contract:
its original five UTM/three Click ID fields, field limits, first/last/history and
180/90-day rules remain. Google product limits still apply; no unbounded-source
or arbitrary-param preservation is claimed.

GA client/session cookies stay apex/path=/ with the existing secure attributes.
All site owners use the same public origin; do not expose/add the CMS origin as a
new measured domain. Incoming official linker support is preserved; configure
actual cross-domain owners in Google's UI only if needed. No invented domains.

A loaded Google runtime has no proven no-ping teardown in this app: an earlier
original-JS experiment sent a buffered scroll hit after consent update/ga-disable.
Therefore the existing **withdrawal-only stop** remains, before denied update,
with pending-event/cookie cleanup and no form reload/draft persistence. It has no
Google endpoint list and is absent on normal authorized pages. Remaining or
regranted purposes resume after full navigation. It can affect additional WP
third-party hosts on withdrawal, and cookie expiry/cross-tab detection is bounded
by browser scheduling. Review those limits; never use normal authorized Google
CSP errors as a privacy feature.

## Google account actions proposed for Alex (no actions performed)

Save before/after screenshots, selected property/account/tag IDs, UTC, settings
and approver. UI labels can differ by account; use the linked current official
instructions, not a guessed old screenshot. Change settings only in the approved
paired rollout after v3 notices/owners are ready.

| Capability / operation path | Proposed setting and acceptance |
| --- | --- |
| GA4 Admin > Data streams > Web > Google tag / Configure tag settings > Manage Google tag; Ads > Data manager > Google tag | Preserve G-06M3GS0WS0 / AW-17610996814 and existing destinations. Both displayed IDs are not consent for both purposes. Partial-consent network checks must pass. Do not unlink or create replacement tags. |
| Ads > Goals > Settings > Enhanced conversions | Turn on for eligible uses, review/accept Customer Data terms by the authorized owner, choose Google tag/code. Since April 2026 web/lead EC settings are unified. Check each of the three native actions and eligibility. Do not replace labels/goals or change primary/secondary/counting/bids. |
| Google tag > Configure tag settings > Allow user-provided data capabilities | Allow the capability; choose explicit code for these three ACK forms. Do not combine uncontrolled full-page detection with the code flow. This is an accuracy/ACK boundary, not a permanent ban on automatic collection elsewhere. |
| GA4 Admin > Data collection and modification > Data collection > User-provided data collection | Enable after reviewing applicable terms and eligibility; retain the Google Ads link. Use code fields; the optional automatic checkbox is not needed for this controlled method. Feature/policy acknowledgement may have permanent implications; no acceptance here. |
| GA4 Admin > Data collection > Google signals data collection / regional controls | Enable in legally approved/eligible regions; ensure region/account settings do not unexpectedly override authorized v3 Signals. App permits Signals only with analytics + Ads + personalization. Google user settings still govern. |
| GA4 Data collection > advanced ads personalization settings; existing Ads audience / Audience manager settings | Enable eligible personalization/remarketing uses under the v3 personalization choice. Review region exclusions and audience settings. No raw CRM/Customer Match import; no sensitive or prohibited audiences. Verify denied personalization yields npa=1, accepted permits npa=0. |
| GA4 Admin > Data streams > Web > Enhanced measurement gear | Retain scroll, outbound, downloads, video, safe site search and form interactions as appropriate. Under Page views advanced settings, disable Page changes based on browser history events for this manually owned SPA page_view path. send_page_view:false alone does not disable history hits. Verify one logical GA page_view per navigation. |
| Google tag > Configure tag settings > Manage automatic event detection | Retain useful supported automatic events. Check account-specific overlap with GA4 enhanced history setting. Never mark automatic form_submit/click/CTA/validation events as successful submissions or Ads conversions. Keep the existing ACK events/actions as success. |
| GA4 Web stream > Data redaction | Enable email redaction and configure private token/contact query parameter exclusions as a second layer. Keep code URL sanitization/private-page exclusion; do not rely on redaction to make arbitrary DOM/URLs safe. |
| Ads > Admin > Account settings > Auto-tagging | Enable Tag the URL that people click through from my ad, if eligible/approved. Verify genuine campaign URLs without clicking own paid ads or inventing live Click IDs. |
| Google tag / GA4 Web stream > Configure your domains; existing linker settings | Preserve official incoming _gl and configured legitimate domains. Same-origin WP > Next > Signup shares cookies and needs no new cross-domain service or separate Conversion Linker tag when Google tag handles linking. Never add cms.lilaiireland.com. |
| GA4 Admin > Product links > Google Ads links | Retain the intended existing account, review personalization/export settings against v3 consent and confirm import/native goals are not double-counted. No new GA4 success-event import duplicating the three native actions. |
| GA4 Admin > Data retention; existing Ads action settings | Verify the existing approved target (GA4 14 months/reset off and action-supported Ads window); document actual values. Do not change internal 180/90-day source rules or invent Google matching-data retention. |

Official operation references:
[Ads EC](https://support.google.com/google-ads/answer/13258081?hl=en),
[GA4 UPD](https://support.google.com/analytics/answer/14077171?hl=en),
[gtag user_data](https://support.google.com/analytics/answer/14171598),
[Signals](https://support.google.com/analytics/answer/9445345/ga4-activate-google-signals-for-google-analytics-4-properties?hl=en),
[pageview/history](https://developers.google.com/analytics/devguides/collection/ga4/views),
[auto-tagging](https://support.google.com/google-ads/answer/7688384?hl=en),
[linker](https://developers.google.com/tag-platform/devguides/cross-domain),
[privacy](https://developers.google.com/tag-platform/security/guides/privacy),
[CSP](https://developers.google.com/tag-platform/security/guides/csp).

## ACK, matching and conversion identity

The frontend passes selected contact fields from the actual submitted payload
only after the existing valid ACK. Google user_data is event-scoped, not general
GA parameters or a global persisted contact variable. Email is required for our
matching object; phone accepts explicit international E.164 after removing only
formatting punctuation. Local/ambiguous phone is omitted, never assigned a
country from location guesses. No names/address/passport/answers/CRM history.
The Google library owns normalization/hashing and transmission. DataLayer is an
in-memory vendor queue and can contain the official selected fields; no raw data
may appear in outgoing ordinary parameters/URLs/UTMs or logs. No new PII storage.

| Existing success | GA4 | Ads label / transaction_id |
| --- | --- | --- |
| Free assessment | consult_submit_success / UUID | Ynp6CPHkhe4cEM74yc1B / UUID |
| Direct application | direct_application_submit / ST ID | MeKhCKz2-e0cEM74yc1B / direct_application:ST-... |
| School consultation | consultation_request_submit / ST ID | b4bzCNrO-u0cEM74yc1B / consultation:ST-... |

All GA uses G-06M3GS0WS0; native Ads uses AW-17610996814/<label>. The existing
six assessment funnel events and Signup funnels stay. Retry/invalid ACK/timeout/
CTA is not success. Signup now latches a valid ACK before React unmount, preventing
an old handler's extra submit in the previously failing CI race; choosing another
service resets that latch. Session/event guards and IDs remain. Accepted queue
entry is not Google receipt; no exactly-once remote-delivery promise or automatic
conversion replay after ambiguous loader failure/regrant.

## Local verification and reproduction

Use npm.cmd/npx.cmd on Windows where PowerShell wrappers are blocked. Run the
repository's default npm ci, typecheck, shared-layout, design-system, build and
diff checks, consent/consult analytics self-checks, attribution/Signup tests,
Google Basic Consent and production-build consult analytics suites. New code's
review marker must be explicitly supplied **only to isolated candidate builds**:
NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=google.v3, alongside the unchanged
NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1 and GA4 ID.

GOOGLE_TAG_FIXTURE_DIR contains the six unchanged official responses whose
exact URLs/hashes are in the v3 record: ga.js/ads.js (gtag/js IDs), linked
variants and destination variants. Tests must abort every external collection;
fixtures/loopback handle all ACKs. Missing fixtures are explicit skips and do not
satisfy real-vendor acceptance. Do not publish raw synthetic queues as real Google
receipt or use fabricated Click IDs on a live site. Final exact counts are in [the follow-up validation record](qa/issue106-v3-validation.json);
exact-head GitHub CI links are recorded in the PR.

## Production acceptance (Alex-operated, not performed here)

1. Review the Chinese policy/Banner packet, actual legal receiver/roles, data
   retention/transfers, minors/sensitive-category eligibility and v3 migration.
   Do not assume a broad purpose choice authorizes prohibited Google uses.
2. Inventory all Next/Signup/WP senders, paired artifacts, old caches/CMPs and
   enforcing CSP headers/metas. Normal consented pages must allow official Google
   resources, including /td, /a, ad.doubleclick.net/ccm/s/collect and regional GA
   hosts. A new meta cannot loosen another CSP. Keep withdrawal stop distinct.
3. Chrome 1440px/390px and applicable actual Safari/LINE: /, /consult,
   /ireland-25-plus-8, Signup both intents, and the real WP landing/article/category
   selected by Alex. Check overflow, footer keyboard/focus-visible, form state,
   console/hydration, normal YouTube/Turnstile, SPA/full navigation/back/refresh.
4. Exercise unset/v1/v2-only/v3-invalid/blocked storage/expired/reject, analytics
   only, Ads only, both, personalization, purpose upgrades, same/cross-tab revoke
   and expiry. Confirm no unauthorized Google requests or denied cookieless pings;
   v2 cannot become v3 on read. Verify remaining/regranted purposes after full
   navigation without reloading unsent forms. Record scheduling limits.
5. Natural search/referral/social/UTM and genuine authorized Ads entrances through
   WP > Next > Signup must preserve campaign, cid/sid, Click IDs and existing CRM
   first/last/history. Compare real Network logical page_views, not duplicate
   transport formats, and ensure debug values never enter CRM. Unknown URL data
   must not disable unrelated normal page traffic; private data must not escape.
6. Use real https://tagassistant.google.com, connect/retry after consent, inspect
   main-document destination/Consent/event details and save sanitized screenshots/
   session. Both destination IDs may display; that does not authorize denied hits.
   In Network confirm successful HTTP, destination, consent, label, transaction ID,
   official hashed contact fields and no raw/extra customer data. DataLayer alone
   does not verify EC. For partial consent no denied purpose may receive matching.
7. Live action testing requires Alex's specific test identities, submission count,
   time window and accounting/isolation approval. Review actual GA4 filters and
   Ads troubleshooting first; debug mode/secondary status does not guarantee
   exclusion from conversion reporting. Never click own ads, synthesize live
   clicks, change bidding/goals or repeatedly submit. One approved submission per
   action, retaining minimum ACK/ID correspondence, is the proposed upper bound.
8. Check GA4 DebugView/Realtime and Ads action Diagnostics/last ping plus Enhanced
   Conversions diagnostics. Google documents EC diagnostics may take about 72h
   and reporting impact longer. Record pending checks instead of resubmitting.
   Matching rate/attribution requires real eligible Google interactions; no
   guaranteed 100% matching or immediate attributed conversions.

Record each page/consent/action with UTC, exact released main SHA, served asset
hash, separate Tag Assistant / HTTP / Google receipt links and pass/fail/pending.
Keep #106 open until real acceptance. #67/#80 share its evidence; no new parallel
research issue. #99/#100 and #103-105 remain paused.

## WP packaging, release and rollback

Shared entry stays JS/CSS/manifest only; manifest now records both the unchanged
CRM release and Google scope release markers. No measurement HTML output/iframe.
Prepare the same-build JS/CSS/manifest; do not install WP or mix candidate/release
assets here. Old frame assets are historical rollback/cache artifacts, not new
runtime dependencies. Retirement must respect the existing cache/rollback window.

After local technical gates and Alex's policy/account/WP rollout approval, use
the normal reviewed develop -> main release, exact-main CI success and existing
mode=release workflow; then perform the separately authorized real acceptance.
No first-cutover/manual versions deploy/self-merge. Save the verified paired
Platform/Signup artifacts plus WP snippet/assets and account/policy before-state.
If acceptance fails, stop and use the existing paired rollback; coordinate policy,
account capabilities, scope cookies and WP separately so expanded settings cannot
run behind old notices. Do not restore an unconditional pre-consent tag or change
routing, secrets, migrations or conversion identities. See
[the unified release/rollback runbook](unified-production-release.md).
