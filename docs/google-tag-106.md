# Issue #106: main-document Google tag candidate and acceptance runbook

Status: **NOT approved for release. Issue #106 stays OPEN.** This replaces the
#80 iframe architecture, not its privacy, consent, attribution or ACK requirements.
Account settings, notice review and production acceptance require resolution in #106;
do not split them into a research ticket. #99/#100 and #103–105 remain paused.

## Evidence and diagnosis

### Latest production evidence reported by Alex (2026-12-08)

Alex reports actual production Tag Assistant screenshots showing **connected**,
with `G-06M3GS0WS0` and `AW-17610996814`; the Ads tag contains both destinations.
This supersedes the earlier zero-tags observation as the latest reported state.
The screenshots also confirm CSP blocks on `img-src` for
`https://www.googletagmanager.com/td` and `/a`, and `connect-src` for
`https://ad.doubleclick.net/ccm/s/collect`. These are normal Google resources,
not evidence of an unauthorized destination. See [the structured evidence record](qa/issue106-production-tag-assistant-update.json).
The screenshot files were not attached to this checkout; this is attributed user
reported evidence, not a new inspection by Codex or candidate acceptance.
Do not confuse connected tags with successful collection/backend receipt.

### Earlier baseline (historical)

Baseline inspected on 2026-12-08:

- Latest develop: `c1b4bd1373b7f6ec4a4541dc06241a6fe5da88cc`.
- Main: `b14ceb4b9019301da728beec182dfec2652da9b9`. The GitHub API confirms
  [Production Deploy #7](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47978138447)
  completed/success for that SHA. This is not a new 10013 incident.
- Read-only GETs of `/`, `/consult`, `/ireland-25-plus-8` and
  `/language-school-signup/` returned 200, with the local denied-default script
  and no server-rendered main-document gtag loader. No CSP or revision marker
  was present in those HTTP headers. Served JS fingerprints and IDs/marker/iframe
  dependency are recorded in [the baseline evidence](qa/issue106-baseline.json). HTML alone does not establish active runtime
  versions or successful collection; match the production-verified artifact and
  served JS hashes before release.
- The old shared runtime creates two hidden same-origin documents with separate
  `dataLayer`/gtag functions; the parent has denied defaults only. Its child URL
  does not carry Tag Assistant's debug signal. This explains a discoverability
  mismatch; iframe placement alone is not proof of total data loss. Official
  Tag Assistant supports iframe inspection with its extension.
- **A reproducible collection defect:** current, unmodified official Google JS
  sends GA4 hits to `region1.analytics.google.com/g/collect` when both purposes
  are granted. The previous frame CSP permits `*.google-analytics.com` and the
  exact `analytics.google.com`, excluding this regional hostname. A minimal
  official-snippet control produced this request; this follow-up removes the
  normal-use allowlist so authorized regional endpoints are not filtered. Tests check both
  official endpoint families rather than silently ignoring regional hits.
- The downloaded official Ads/destination configuration includes both
  `G-06M3GS0WS0` and `AW-17610996814` and `__ogt_1p_data_v2` with automatic
  email/phone/address detection enabled. Automatic history/form/event detection
  is enabled too. This is evidence of delivered tag configuration, **not proof
  that real customer PII was sent**, nor a substitute for account screenshots.
- The previous candidate incorrectly treated every Ads-only referrer as an
  analytics leak, then stopped authorized Ads for all nonempty referrers. This
  follow-up removes that restriction. Ordinary public referrer/page context is
  also used by Google's advertising measurement; purpose is not determined by
  a field name alone. Query-bearing/private original referrers still fail closed.
- Removing every network stop was tested with unmodified Google JS: an already
  buffered automatic `scroll` hit reached the network about five seconds after
  analytics withdrawal, retaining the earlier granted state, despite consent
  update and `ga-disable`. This failed both all-denied and Ads-only withdrawal
  checks. The final implementation therefore retains a **withdrawal-only stop**,
  not a purpose-specific CSP during normal measurement. Safety assertions remain.
- After Alex restored Chrome, native inspection of the real authenticated
  `tagassistant.google.com` session showed `/consult/` disconnected, zero tags,
  a connection timeout and a destination-link debugging warning. Retrying opened
  `/consult?gtm_debug=...`; Chrome then showed the Tag Assistant tab title as
  connected. No form was filled or submitted and no account setting was changed.
  This is baseline evidence, not candidate acceptance: destination IDs, consent,
  hits and Google receipt were not inspected. Automatic approval review twice
  rejected switching back to the diagnostic tab because it considered the tab
  index uncertain and potentially a production form control. UI actions stopped.
  No unsanitized screenshots containing account details are published.
  See [sanitized native UI observations](qa/issue106-tag-assistant.json).

## Candidate implementation and limits

One document-lifetime owner in `google-measurement.ts` serves Next, Signup and
the WordPress shared entry. It uses standard `window.dataLayer`, `window.gtag`,
denied default, current explicit v2 update, and an asynchronous official
`gtag/js?id=...` script appended to the main head only after authorization.
Google may load its own destination JS; that is not another application sender.
Each authorized destination is configured once, all application events have an
explicit `send_to`, and SPA page views are emitted once per changed public URL.
React effect remounts reuse the document owner. No GTM container is added.

The v2 cookie, V2.1 release gate, 180/90-day retention, footer preferences, three
Ads labels, six existing assessment funnel event names, Signup events, backend
ACK validation and existing guards remain. No GAS/D1/Queue/PDF/Email/Router,
account, conversion-action, price or policy changes are included.

The former `networkCeiling` and its per-purpose Google endpoint lists are removed.
**No measurement CSP is inserted during normal authorized use**, including
partial consent and grants added later. One runtime, standard consent updates,
explicit destination `config`/`send_to`, `ga-disable` for denied analytics,
`ads_data_redaction`, disabled URL passthrough/Google signals/personalization
signals/enhanced conversions control normal use. Accept-all grants GA4 and Ads
in the same synchronous update before loading. A partial-to-both grant configures
only the newly authorized destination without a reload or second application
loader. Combined destinations alone do not prove a leak: original-vendor tests
must demonstrate the actual partial-consent network boundary. Do not unlink the
existing destinations or GA4/Ads product link just to simplify the code.

On an actual reduction of consent (including personalization), loss of a safe
page context or loader failure, a single irreversible stop policy blocks Google
script/connect/image/frame requests **before** the denied update can flush
buffered events. It clears revoked pending events and controllable Google cookies,
sets the official Analytics disable flag, and suppresses further custom sends.
It preserves current form values in memory, without reload or persisted PII draft.
The stop allows same-origin app assets/API, Turnstile, current CMS/YouTube images
and YouTube embeds. It is not a general site security policy or Google destination
router. Remaining and regranted Google purposes resume after the next full
navigation; they remain stopped in the current document. This conservative
withdrawal limit needs review, particularly on real WP templates with additional
third-party hosts. Do not use this policy during ordinary authorized tracking.

Same-tab changes signal immediately; other tabs get a non-PII localStorage wakeup.
Visibility/pageshow/storage listeners and a one-second cookie check detect external
withdrawal/expiry. Detection is bounded by browser scheduling; background tab
throttling remains a limitation. Custom sends recheck consent on each call.

If a separate hosting/template CSP is present, inspect **all** enforcing header
and meta policies: a second policy cannot loosen an existing one. Follow
[Google's CSP guide](https://developers.google.com/tag-platform/security/guides/csp)
for the enabled products and preview features. In particular allow
`www.googletagmanager.com` in image/script/connect/frame directives as applicable,
`ad.doubleclick.net` in connect, the documented Google Ads/Analytics endpoints,
regional Analytics hosts observed in tests, and the actual Google country hosts
(e.g. `www.google.ie`). Tag Assistant preview additionally needs its documented
script/style/image/font resources. Do not add blanket `https:` or `*`, copy an
incomplete path list, or treat a blocked normal endpoint as a privacy control.
No hosting, routing or production CSP settings were changed here. On deliberate
withdrawal, blocked Google requests are expected; reconnect after a fresh
navigation with consent. The normal authorized page must have no CSP errors.

Before loading Google, the candidate captures consented attribution using the
existing tracker, then removes untrusted query/hash values from browser history
without an HTTP redirect or canonical change. It retains validated, authorized
UTM/click fields, Signup intent, validated existing DOM anchors, official debug signals
and bounded `_gl`. Documents with a query-bearing/unsafe original referrer also
fail closed; the outgoing no-referrer policy prevents private same-origin URLs
from propagating to subsequent documents. Search/query-routed WP pages (`s`, `p`, `page_id`, `preview`,
`rest_route`) are excluded instead of rewriting their functional query. Unknown
parameters do not block ordinary public pages. This needs routing/anchor QA on
real WP pages. It is not a guarantee against vendor observation of DOM, original
document referrer or transient URLs during SPA transitions. **Account automatic
collection must be disabled and sensitive navigation/PII network tests must pass
before release.** Page-location overrides alone are insufficient.

`sendGoogleEvent` returning true means accepted for dispatch, not delivery.
Existing caller guards deduplicate accepted pending events; loader error clears
the queue and locks dispatch for that document, with no automatic retry/replay.
An ambiguous network result cannot provide exactly-once Google receipt. Existing
transaction IDs remain the Ads deduplication key. Reload never reconstructs a
success event without its original valid ACK. Do not add a retry button that
recreates conversions or treat callbacks as backend receipt.

## Google account review required from Alex (no changes performed)

Save sanitized before/after screenshots, property/account/tag IDs, UTC time and
the approving person. These are proposed minimum changes for review, not blanket
permission to change production settings:

1. GA4 Admin → Data streams → Web → Google tag / Configure tag settings →
   Manage Google tag / destinations. Also inspect Ads → Data manager → Google tag
   → Manage. Record both tag IDs/aliases and destinations. The downloaded GA
   bootstrap identifies `GT-KDZT6TGF`; Ads identifies `GT-NNSL9V7T`. Confirm the
   actual relationship. Inspect combined destinations and account-driven loads
   with analytics-only and ads-only. Keep existing combined destinations and the
   product link while original-vendor network tests pass. If changed account
   configuration sends signals for a denied purpose, block release and propose
   the smallest official destination-setting correction for approval. Do not
   silently unlink tags or add a client purpose-isolation architecture.
2. Google tag settings → Show all → Allow user-provided data capabilities:
   propose OFF, including automatic detection, CSS/variable and manual collection.
   GA4 Admin → Data collection → User-provided data collection: verify OFF.
   Ads → Goals → Conversions → Settings and each action → Enhanced conversions:
   verify OFF. Hashed email/phone is still customer data. Code flags alone do
   not prove account automatic collection is disabled.
3. Google tag → Manage automatic event detection and GA4 Web stream → Enhanced
   measurement: disable auto form interactions, history page views, site-search,
   outbound-link/download/video events that could inspect private values or
   duplicate existing events. Preserve the existing manual funnel/success events.
   Record before/after settings and affected measurement; approve before saving.
4. GA4 Data collection → Google signals and ads personalization; Ads audience /
   remarketing settings: record actual values. Candidate disables Google signals
   and personalization signals in code. Do not enable remarketing or expand data
   collection to resolve diagnostics. Public referrer support does not enable
   personalization, Enhanced Conversions or user-provided data collection.
5. GA4 Admin → Product links → Google Ads links: verify the existing intended
   account remains linked. Google tag → Configure domains: inventory linker
   domains and unwanted referrals; keep public URLs on `lilaiireland.com` and
   do not add `cms.lilaiireland.com`. Ads Account settings → Auto-tagging:
   inspect current state; propose enabling only if required and approved. Do not
   click own ads, synthesize live click IDs, alter bids or conversion goals.
6. Ads → Goals → Conversions → Summary: inspect each existing action's label,
   counting settings, primary/secondary status, attribution window, diagnostics,
   last ping and Enhanced conversions. Preserve all existing goals/actions.
   Also identify any GA4 import that could double-count the native Ads action.
   Do not switch primary/secondary or create replacement actions as a shortcut.

### Notice / authorization review (no policy change made)

The existing advertising choice mentions Click IDs, advertising signal summaries
and conversion identifiers; it does not explicitly name public page URLs/referrers
or browser/device signals. Google's
[consent behavior documentation](https://developers.google.com/tag-platform/security/concepts/consent-mode)
includes referrer and browser context among normal measurement signals. This is
technical scope evidence, **not a legal determination or permission to expand
processing**. The candidate permits only explicit advertising consent and safe
public original referrers; raw CRM history, customer fields, private URLs, unknown
query values and enhanced/user-provided data remain excluded.

Before release, Alex/privacy reviewer should confirm whether V2.1 already covers
these normal Google Ads signals. If clarification is needed, proposed advertising
choice wording for review is: "????????????????????????????????????Click ID?gclid?gbraid?wbraid??? 90 ?????????????????????"
This is a proposal only; neither CMP copy nor `/agreement/` nor consent version/
retention was changed. Do not treat this PR as approving that notice or claiming
legal compliance. Any wider data use needs its own approval within #106.

Official references:
[Basic Consent Mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic),
[destination routing](https://developers.google.com/tag-platform/gtagjs/routing),
[privacy controls](https://developers.google.com/tag-platform/security/guides/privacy),
[Google tag automatic data settings](https://support.google.com/google-ads/answer/12131703?hl=en),
[GA4 configuration](https://developers.google.com/analytics/devguides/collection/ga4/reference/config).

## Three-layer production acceptance (Alex-operated)

Do not perform a live submission until Alex approves a specific test identity,
number of submissions, time window and accounting impact. First inspect GA4
Admin → Data filters for the real developer/internal traffic configuration and
DebugView availability. Debug mode does not guarantee Ads exclusion. Secondary
status does not exclude All conversions. Prefer Google's official action
troubleshooting arrangement. If full isolation cannot be established, explain
that the controlled submission may count and obtain approval for one submission
per action. No paid-ad click, fake gclid or mass resubmission.

For each page `/`, `/consult`, `/ireland-25-plus-8`, Signup with each intent,
and the actual public WP landing/article/category selected by Alex:

1. Record released main SHA, production-verified run/artifact, served asset hashes,
   V2.1 marker, GA4 ID, browser/version, viewport and consent choice. Use Chrome
   desktop 1440px and mobile 390px, then actual mobile/Safari/LINE as applicable.
   Check overflow, keyboard footer/focus-visible, form state, console/hydration,
   Turnstile and normal YouTube playback. Clean-profile unset/v1/invalid/expired/
   blocked-cookie/rejected choices must send no unauthorized Google requests.
2. Visit **https://tagassistant.google.com/** → Add domain → enter the real public
   page → Connect. Install/enable the official Chrome extension. Accept the
   intended purpose in the site UI, then Retry/Reconnect if Basic mode initially
   reported zero tags. Repeat debug signal enabled and disabled; disable optional
   blockers only in the controlled test profile. Never bypass consent for debug.
   Inspect Summary → main page (not a frame), tags/destinations and Consent:
   denied default precedes update/config; confirm granted/denied purposes and
   actual hits, even if Google displays both connected destination IDs. Save a sanitized screenshot/session export. Zero denied tags is
   expected. A script element/dataLayer entry is not this evidence.
3. DevTools → Network → Preserve log; inspect gtag/destination and actual GA
   `/g/collect` (including regional hostnames), Ads `/ccm/collect`,
   `/pagead/conversion/` and `/pagead/1p-conversion/`, `ad.doubleclick.net/ccm/s/collect`
   and Tag Assistant `/td` / `/a` requests. Record request method,
   status, consent state, destination and Initiator/main-document association.
   Reject CSP/blocked/failed requests, unexpected destinations, duplicate page
   views or unauthorized cookieless pings. Inspect decoded query and POST body
   for full URL/referrer/unknown parameters, raw and hashed PII, free text,
   internal IDs and attributionHistory. Sanitize HAR before sharing; do not
   commit cookies, click IDs, customer data or authentication headers.
4. For analytics-only / ads-only / both / personalization, exercise real navigation,
   SPA/back/forward, full reload, WP → Next → Signup, consent withdrawal in the
   active tab and another tab, expiration, and regrant. Form values must survive
   withdrawal; no persisted draft. Check `_ga` cid/sid continuity under analytics
   authorization and consented linker/attribution continuity; debug parameters
   must never enter CRM. After withdrawal no corresponding collection may escape.
   Verify partial-to-both grants resume immediately on an unstopped document.
   After any withdrawal, verify the documented stop until full navigation, then
   verify remaining/regranted purposes resume; never reload an unsent form.
5. Only under the approved test plan, submit once and retain the minimum real ACK
   and opaque ID. Validation failure, CTA, timeout, rejected/invalid ACK, retry,
   double-click and reload must not produce an extra success. Match:

   | Flow | GA4 event / submission_id | Ads label / transaction_id |
   | --- | --- | --- |
   | Assessment | `consult_submit_success` / ACK UUID | `Ynp6CPHkhe4cEM74yc1B` / same UUID |
   | Direct application | `direct_application_submit` / ACK ST ID | `MeKhCKz2-e0cEM74yc1B` / `direct_application:ST-…` |
   | School consultation | `consultation_request_submit` / ACK ST ID | `b4bzCNrO-u0cEM74yc1B` / `consultation:ST-…` |

   Destinations stay `G-06M3GS0WS0` and `AW-17610996814/<label>`.
6. In Tag Assistant inspect each success event, actual `send_to`, transaction ID,
   consent state and delivery details. Network must show successful real HTTP
   collection without blocked errors. These establish layers 1 and 2, not layer 3.
7. GA4 → Admin → DebugView and Reports → Realtime: find the approved session and
   event/opaque ID, checking filters and timezone. Ads → Goals → Conversions →
   relevant tracking status → Troubleshoot → Continue opens official Tag Assistant;
   finish that session, refresh the action and record Diagnostics / last ping /
   verification outcome. Google notes verification status can take about 30
   minutes. If pending, record when and what to recheck; do not repeatedly submit.
   Attribution reporting requires a legitimate ad interaction and processing time;
   successful validation does not promise an attributed conversion in a report.

Maintain a row per page/consent/action with separate **Tag Assistant detection**,
**actual collection HTTP**, and **GA4/Ads receipt/diagnostics** evidence links,
timestamp, SHA and pass/fail/pending. Keep #106, #67 and #80 open until their
required real evidence is complete. Refusal, blockers and browser/Google limits
mean no promise of 100% tracking.

Official operation guides:
[Tag Assistant connection](https://support.google.com/tagassistant/answer/10039345),
[Consent debugging](https://developers.google.com/tag-platform/security/guides/consent-debugging),
[Ads action troubleshooting](https://support.google.com/google-ads/answer/10989978).

## WordPress packaging, release and rollback

The entry manifest now contains only same-build `attribution-entry.js` and
`attribution-entry.css`, their bytes and SHA256, plus the unchanged release marker.
No measurement HTML is built, copied, routed or referenced. The builder asserts
the two-output contract. Deliver the manifest with these files from the exact
reviewed production build; do not mix local candidate and release assets.

After blockers resolve and Alex separately authorizes WP changes: back up the
current snippet/asset versions and hashes, inventory/disable duplicate old CMP,
GTM and Google senders, install the same-build CSS in head and module entry once
at body end, retain the functional footer preference button and verify served
hashes/cache. Verify all real WP templates against the withdrawal-only stop policy and
URL behavior before enabling. **No production WP changes were made here.** The new Next build stops shipping the frame asset; cached old scripts requesting
it fail closed without Google collection until a fresh navigation (forms continue).
On WP, retain any already-installed old static frame only for the existing cache/
rollback window; the new entry never requests it. Remove that old WP file after
its cache TTL and rollback compatibility are confirmed. A rollback restores the
old asset from the previous paired build. Do not change routing for retirement.

This PR is review-only and uses `Part of #106`. Do not merge/deploy while the
account/notice/PII/production acceptance blockers remain. After
review, use normal develop → main release and wait for exact-main CI completed /
success. Use existing Production Deploy **mode=release**, required reviewers,
preflight and paired validation. Never first-cutover or manual versions deploy.
See [unified release and paired rollback](unified-production-release.md).

Before release, save the latest production-verified paired Platform/Signup IDs,
the current safe WP entry/snippet and account before-state. The baseline above
is #7; if another release occurs, use its latest verified artifact. If consent,
PII, destinations, collection or forms fail, stop the test and follow the existing
Production Rollback workflow using that paired artifact; restore the corresponding
approved WP entry/snippet/cache separately. Do not revert only one Worker or
restore an unconditional pre-consent tag. An iframe baseline rollback restores
the earlier known tracking limitation; it is containment, not a successful fix.
Do not touch routing, secrets, migrations or conversion action IDs. Preserve
sanitized failure evidence and keep #106 open rather than blindly redeploying.

## Test evidence

Follow-up validation on Windows / Chromium, 2026-12-08 (all external collection
aborted; original official JS, all six hashes checked against the existing fixture
provenance):

| Check | Follow-up result |
| --- | --- |
| `npm ci --no-audit --no-fund` | PASS; no lockfile/package changes |
| `npx tsc --noEmit --incremental false` | PASS |
| `npx tsx scripts/check-shared-layout.ts` | PASS |
| `npx tsx scripts/check-design-system.ts` | PASS |
| `npx tsx scripts/check-consent.ts` | PASS |
| `npx tsx scripts/check-consult-analytics.ts` | PASS |
| `node --import tsx --test tests/attribution/*.test.ts tests/signup/business-logic.test.ts` | 32 passed, 0 skipped |
| Production `npm run build` with production/V2.1/GA4 markers | PASS; 19 static pages generated |
| Shared-entry JS/CSS-only build | PASS through browser suite setup; no frame output |
| `playwright.google-basic-consent.config.ts`, original Google JS | 60 passed, 0 failed, 0 skipped (2.4m) |
| Final real-JS accept-all / four-state consent matrix | 4 passed, 0 skipped (37.2s); includes new v2.111 and strengthened consent-state assertions |
| Final strengthened automatic-withdrawal/public-referrer subset | 5 passed, 0 skipped (29.0s) |
| `playwright.consult-analytics.config.ts`, production build and original Google JS | 7 passed, 0 skipped (43.1s); all three complete ACK flows and Network labels/events, raw/hashed email checks |
| Chromium precutover attribution suite | 4 passed, 0 skipped (390/1440px); 5.7s |
| `git diff --check` | PASS |
| `npm run lint` | Not run: existing removed `next lint` command under Next 16 |

The 60-test suite covers both partial-consent paths, both grant upgrades, normal
internal/external referrers, all three original event/label/opaque-ID paths,
loader failure and original delayed loader, sensitive URL/referrer blocking,
withdrawal/expiry/storage wakeup, buffered automatic events and form retention.
The final subset starts network counting before consent changes/navigation,
including immediate requests rather than only delayed ones. No-stop experimental
failures are documented above; that unsafe candidate was discarded. The older
PR's 51-pass/1-fail referrer result is superseded. The older full 64-test
precutover assessment/attribution run was not repeated; the affected attribution
suite and production ACK browser suite were rerun instead.

Initial sandboxed esbuild execution could not read parent directories. The same
isolated browser tests were rerun with reviewed execution permissions; this was
a local setup restriction, not a Google failure. All browser requests use fixtures/
loopback, original Google loader bytes replayed unchanged, and aborted external
collection. Backend responses are isolated ACK fixtures; no production form,
database, mail, Google account change or conversion was created. These tests are
payload/privacy regressions, never Google backend receipt evidence. No main CI,
release or production acceptance is claimed for this candidate.

Reproduce on Windows with `npm ci`, the production env markers and
`NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1`,
`NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-06M3GS0WS0`; use `npm.cmd` / `npx.cmd` if the
machine blocks PowerShell wrapper scripts. Set `GOOGLE_TAG_FIXTURE_DIR` to a
read-only directory containing the unmodified official responses for both IDs:
`ga.js` / `ads.js` from `/gtag/js?id=<ID>`, `ga-linked.js` / `ads-linked.js` from
`/gtag/js?id=<ID>&cx=c&gtm=4e6c41`, and `ga-destination.js` /
`ads-destination.js` from `/gtag/destination?id=<ID>` (GA destination uses the
observed `&cx=c&gtm=4e6c41` suffix). Exact downloaded URLs and hashes are in
[the fixture provenance](qa/issue106-google-fixtures.json).
Record URL/time/hash; Google can change account config and loader bytes. Never
edit the downloaded JS to pass a test. Missing fixtures cause explicit vendor
test skips, so a no-fixture green suite is not adequate release evidence.
