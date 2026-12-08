# Issue #106: main-document Google tag candidate and acceptance runbook

Status: **NOT approved for release. Issue #106 stays OPEN.** This replaces the
#80 iframe architecture, not its privacy, consent, attribution or ACK requirements.
Account settings and the failing safety check below require resolution in #106;
do not split them into a research ticket. #99/#100 and #103–105 remain paused.

## Evidence and diagnosis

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
  official-snippet control produced this request; the candidate's restricted
  GA allowlist includes regional `*.analytics.google.com`. Tests check both
  official endpoint families rather than silently ignoring regional hits.
- The downloaded official Ads/destination configuration includes both
  `G-06M3GS0WS0` and `AW-17610996814` and `__ogt_1p_data_v2` with automatic
  email/phone/address detection enabled. Automatic history/form/event detection
  is enabled too. This is evidence of delivered tag configuration, **not proof
  that real customer PII was sent**, nor a substitute for account screenshots.
- **Unresolved safety failure:** with ads-only consent and an external referral,
  official Ads JS puts document referrer origin in `dr`/`ref` on its automatic
  page-view requests despite `page_referrer: ""`. The retained test
  `ads-only does not receive analytics referrer` exposes this. Do not remove the
  assertion, modify vendor JS, fake the referrer, or deploy this candidate as-is.
  The final candidate fails closed for Ads-only documents with a nonempty
  referrer. The test retains both zero unauthorized referrer and a positive Ads
  collection requirement, so it remains red for missing authorized measurement,
  rather than allowing a known privacy leak. This is a functional release blocker.
  Obtain a supported Google setting/behavior that preserves the boundary and
  rerun the original JS test. If unavailable, the direct-document design cannot
  meet this boundary yet; no consent bypass or iframe fallback is authorized.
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

The main document has an irreversible purpose-specific CSP network ceiling.
On withdrawal, it tightens before the official consent update, drops revoked
pending custom events, disables GA collection and clears controllable Google
cookies and consented attribution snapshots. It does not reload, clear the form,
or store a PII draft. Same-tab changes signal immediately; other tabs get a
non-PII localStorage wakeup. Visibility/pageshow/storage listeners and a one-second
cookie check also detect external withdrawal/expiry. **Expiry detection is bounded
by scheduling, not instantaneous; background browser throttling remains a release
review concern for vendor automatic events.** Custom sends recheck current cookie
at every call. Newly added/regranted purposes wait for a full navigation because
CSP cannot be loosened. Do not automatically reload a student's unsent form.

The ceiling allows same-origin app requests, Turnstile, current CMS/YouTube image
hosts and normal Turnstile/YouTube embeds. It does not grant arbitrary Google or
HTTPS network access. It can affect additional WordPress plugins/image hosts;
the actual WP templates and CSP must be inventoried and verified before installing.
Do not broaden CSP to `https:` or `*` to get a green check.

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
   with analytics-only and ads-only. If one tag initializes the other purpose,
   propose separating Google tag destinations while preserving the existing
   GA4–Ads product link, measurement ID and three action IDs/labels. This changes
   shared-tag behavior and requires Alex's approval; do not silently unlink it.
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
   collection to resolve diagnostics. Review the ads-only referrer failure with
   Google's supported configuration before approving this design.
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
   denied default precedes update/config; GA4/Ads destinations appear only as
   authorized. Save a sanitized screenshot/session export. Zero denied tags is
   expected. A script element/dataLayer entry is not this evidence.
3. DevTools → Network → Preserve log; inspect gtag/destination and actual GA
   `/g/collect` (including regional hostnames), Ads `/ccm/collect`,
   `/pagead/conversion/` and `/pagead/1p-conversion/`. Record request method,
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
   Record the next-full-navigation regrant limit instead of treating it as success.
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
hashes/cache. Verify all real WP templates against the new network ceiling and
URL behavior before enabling. **No production WP changes were made here.** The new Next build stops shipping the frame asset; cached old scripts requesting
it fail closed without Google collection until a fresh navigation (forms continue).
On WP, retain any already-installed old static frame only for the existing cache/
rollback window; the new entry never requests it. Remove that old WP file after
its cache TTL and rollback compatibility are confirmed. A rollback restores the
old asset from the previous paired build. Do not change routing for retirement.

This PR is review-only and uses `Part of #106`. Do not merge/deploy while the
retained safety failure or account/PII/purpose-isolation blockers remain. After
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

Validation on Windows / Chromium (all external collection aborted):

| Check | Result |
| --- | --- |
| `npm ci --no-audit --no-fund` | PASS; lockfile unchanged, no upgrades |
| `npx tsc --noEmit --incremental false` | PASS |
| `npx tsx scripts/check-shared-layout.ts` | PASS (final sequential rerun) |
| `npx tsx scripts/check-design-system.ts` | PASS |
| `npx tsx scripts/check-consent.ts` | PASS |
| `npx tsx scripts/check-consult-analytics.ts` | PASS |
| `node --import tsx --test tests/attribution/*.test.ts tests/signup/business-logic.test.ts` | 32 passed, 0 skipped |
| Production `npm run build` with production/V2.1/GA4 markers | PASS, 19 static pages generated |
| Shared-entry rebuild with obsolete HTML sentinel | PASS; sentinel removed, JS/CSS-only manifest, subsequent typecheck passed |
| `playwright.google-basic-consent.config.ts`, original Google JS | 51 passed, 1 failed, 0 skipped; retained Ads-only/referrer positive measurement blocker |
| Affected URL/anchor/referrer/withdrawal subset after final anchor preservation | 5 passed |
| `playwright.consult-analytics.config.ts`, production build and original Google JS | 7 passed; all 3 ACK flows and Network labels/events, raw/hashed email checks |
| Selected Chromium precutover assessment and attribution suites | 64 passed, 0 skipped; fixed loopback, external requests intercepted |
| `git diff --check` | PASS |
| `npm run lint` | Not run: existing removed `next lint` command under Next 16; no unrelated lint fix |

The selected precutover suite completed with 64 passes. Initial shell restrictions required `npx.cmd`; initial esbuild sandbox
parent-directory access failed and the isolated tests were rerun with reviewed
execution permissions. Those setup failures are not Google failures. No main CI
or release run is claimed for this candidate.

All browser tests here run
against fixtures/loopback, replay original Google loader bytes from a local
directory and abort **all** external collection requests. Backend responses are
isolated ACK fixtures; no production form, database, mail or conversion is written.
These are payload/privacy regressions, never Google receipt evidence.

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
