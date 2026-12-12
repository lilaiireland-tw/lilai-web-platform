# December Departure 2026 — Ticket 01

## Ticket 03 final handoff (supersedes earlier expiry/operations notes)

- Confirmed operations: the Excel calculator is complete and delivered by the
  team; YouTube seven-day access and revocation, free-consultation eligibility,
  draws, quota counts and gifts are all manual. Website scope is campaign
  information, referrals and existing GA4 only. No Email integration, automation,
  backend or management system is required; these are not development blockers.
- Publication remains Draft: `publishedAt=null`, terms unapproved and all 16
  Launch Gates false. Invalid end time or publication outside the inclusive
  campaign period remains Draft. No approval or Ticket 04 work was performed.
- One expiry timestamp is derived from the existing `endDate`: the final second
  is 2026-12-31 23:59:59 Taipei; expiry is 2027-01-01 00:00:00 Taipei,
  i.e. 2026-12-31 16:00:00 UTC. The existing Router checks every campaign request
  before service dispatch and returns an uncacheable 302 to the public homepage
  for both URL families, with or without slash/query. It never uses WordPress
  fallback. Campaign responses are no-store; RSC/prefetch requests receive HTML
  so Next uses document navigation rather than caching campaign RSC payloads.
  After this change is eventually approved/deployed, expiry needs no new build
  or deployment. Previously open pages are not forcibly redirected.
- The existing Top Strip renders the regular text initially, then checks the
  same publication guards in the browser. Only active campaigns use the exact
  approved promotional copy and native public URL anchor, without internal UTM.
  A timeout at the shared expiry restores the regular text; pageshow rechecks
  restored tabs. Browser time/JavaScript govern the banner, while Worker time
  independently enforces page access. Wrapped banner height updates the sticky
  Header offset with ResizeObserver; colors and responsive styles are retained.
- The Registry remains intact; Events Index retains HTTP 200, active/archived
  groups and Draft protection in production and preview. Its metadata is always
  noindex/follow, with the original canonical and slash/query redirects.
  No public navigation entry was added; robots.txt crawling rules are unchanged.
  Both Next sitemap builders exclude this campaign (also through WP slug input)
  and the index, consistently with the campaign's existing noindex policy.
  Router ownership of WordPress-hosted sitemap endpoints is unchanged; their
  contents and remote cache rules have not been inspected or modified.
- Remaining human release decisions: formal organizer/contact and terms,
  consultation eligibility wording, draw/notification/backup deadlines,
  voucher validity and delivery details, refunds/prize recovery, GO copy and
  prior-promise impact, privacy/consent review and each existing Launch Gate's
  evidence. Confirming manual operations does not approve any Gate. Preserve
  Starbucks eligibility for the first 20 completed qualifying consultations,
  PLAN two NT$500 FamilyMart winners and GO three NT$1,000 winners, plus their
  existing qualification rules. No rules, award amounts or accepted page design
  were changed. Excel image/file consistency and actual manual YouTube access
  evidence remain human checks, not requests for software integrations.
- Existing `check-seo-url-consistency.ts` and `check-events.ts` assertions now
  require Index HTTP 200/noindex/follow, exclude the Index and December campaign
  from sitemaps (including CMS slug collisions), and retain other indexable
  active/archived events. Existing readiness probes, canonical, slash/query,
  individual-event SEO and WordPress regression checks are retained.
  `check-production-router.ts` uses an individual-event sitemap fixture;
  the existing manual `remote-smoke.ts` checks sitemap XML and exclusions
  instead of requiring an Index entry. Its authorization guard is unchanged.
  No local tests, typecheck, build, lint, browser or extra QA ran for this
  follow-up; GitHub Actions executes the checks. Independent review must check invalid endAt,
  late publishedAt, all gates, last-second/expiry boundary, both paths with
  query/slash/encoded variants, RSC/prefetch/client navigation and cache behavior,
  sitemap output, and Top Strip at 1440/768/390/375/320px (wrapping, overflow,
  focus-visible, sticky offsets, console/hydration, background-tab restoration).
  Initial authorized deployment must include Router and frontend together;
  previously cached responses from older releases cannot be retroactively
  changed. Real production routing/cache behavior remains unverified.
  WordPress's native header, sitemaps and other legacy systems are explicitly
  outside this task; Top Strip scope is the existing Next shared Layout only.
  No production deployment was performed. Formal terms/copy and Launch Gate
  approval remain separate from confirmed manual operations and from completed
  code changes; technical acceptance is pending independent review/CI.

Source: user-provided `lilai-dc2026-campaign-v1.5.0.zip` (WordPress template,
CSS, JavaScript, config and eight images). Only Ticket 01 of #109 is implemented.
Human review subsequently approved every section except FAQ. The FAQ-only
follow-up below records the requested design exception and its new evidence;
the initial source-parity screenshots remain historical evidence.
The original workspace's `.gitignore` edit and untracked ZIP remain untouched;
this branch starts at `origin/develop` commit `c47b495` in a separate worktree.

## Implementation and publication boundary

Two campaign components provide native server-rendered TSX and the source FAQ,
“more questions”, sticky/cookie avoidance and header-offset interactions. There
is no HTML injection, iframe, WordPress plugin or source runtime in production.
Source copy, all 11 sections, original scoped CSS, container-query breakpoints,
image crops, inline SVGs and draft notes are retained. The source-parity styling
exception follows Black Friday/Daydream; shared styles/components are unchanged.
The only source CSS additions isolate fonts, reset inherited legacy h1 rules,
preserve the source's unset mini-card font variable and prevent inherited
`overflow-wrap:anywhere`. Images retain their exact original bytes.

Root Layout remains the sole owner of Top Strip/Header/Footer/Consent. Existing
staging policy omits the real CookieConsent component; this ticket preserves it.
The campaign's client component sends no tracking events or conversions.
CTA hrefs use the unchanged source config: consult, official LINE and the
existing language-school signup entry. No query parameters are forwarded.

Event Manifest/Registry/EventPage remain the content and lifecycle entry point.
Canonical is `https://lilaiireland.com/december-departure-2026/`; the visible
registry alias returns 308 to this URL after the same visibility check. Bare short
URL redirects to its slash canonical. Production rejects both draft paths before
rendering; query parameters cannot unlock them. Router ownership reserves both
paths, including WordPress query endpoints, so a platform 404 never falls back
to WordPress. Staging recognizes the short path. No Worker or route deployment
configuration was added or deployed.

The event is deliberately locked to `draft` for this ticket. Original settings
are preserved verbatim: `campaignStatus=draft`, `publishedAt=null`,
`officialTermsApproved=false`, all 16 Launch Gate entries false,
`analytics.sendInDraft=false`, Asia/Taipei 2026-12-01 through 2026-12-31.
Changing a client query or source config cannot publish this event. Release and
expiry acceptance remain later tickets; this is not an implemented approval UI
or an automatic release path. Original unresolved terms remain visible in draft.

Local review only:

```powershell
$env:SITE_DEPLOYMENT_ENV='staging'
$env:EVENT_DEPLOYMENT_ENV='preview'
$env:EVENTS_INCLUDE_DRAFTS='true'
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
```

`EVENTS_INCLUDE_DRAFTS` is a visibility flag, not authentication. The verified
review server was bound to loopback. The existing remote staging build script
explicitly rejects this flag, and no remote preview/access-control change was
made. If a hosted draft preview is required, propose a separately approved,
Access-protected preview artifact; do not enable drafts on public staging.

## Font provenance

The ZIP references Google Fonts rather than including font binaries. Public
Google Fonts CSS2 Inter 400–800, Noto Sans TC 400–800 and Noto Serif TC 700–900
WOFF2 shards are self-hosted under the campaign assets, with private family names.
Only shards intersecting source characters were selected locally. No campaign
text was sent to Google. SIL OFL and copyright notices accompany the files.
Original and migrated pages use these same source-family binaries during QA;
font aliases/quote serialization are normalized in computed-style comparison.
Changing campaign copy requires checking coverage of these selected shards.

## Executed checks

All final checks below passed on Windows/Chromium. PowerShell uses `.cmd` to
avoid the machine's disabled npm.ps1 execution policy.

| Check | Result |
| --- | --- |
| `npm.cmd ci` | 640 packages installed; no dependency/lockfile changes |
| `npx.cmd tsc --noEmit --incremental false` | Passed |
| `npx.cmd tsx scripts/check-shared-layout.ts` | Passed HTTP/shell, fallback, 404, rewrite and local font/logo checks |
| `npx.cmd tsx scripts/check-design-system.ts` | Passed, including 1,022 Han-character font coverage |
| `npx.cmd tsx scripts/check-events.ts` | Passed registry/lifecycle, SSR and local HTTP checks; run alone |
| `npx.cmd tsx scripts/check-black-friday.ts` | Passed |
| `npx.cmd tsx scripts/check-daydream.ts` | Passed |
| `npx.cmd tsx scripts/check-december-departure.ts <original-directory>` | Passed config equality, all eight image byte comparisons, copy/FAQ, gates, SEO and route ownership/fallback checks |
| `npx.cmd tsx scripts/check-production-routing.ts` | Passed |
| `npx.cmd tsx scripts/check-production-router.ts` | Passed |
| `npx.cmd tsx scripts/check-production-route-safety.ts` | Passed |
| `npm.cmd run build` (staging/preview, drafts true) | Passed, draft visible only in this local review artifact |
| `npm.cmd run build` (production/production, deliberately drafts true) | Passed; production policy ignores draft opt-in |
| Local production HTTP | Both URL families, slash/bare/preview/ended/WordPress queries: final 404 with no campaign HTML; no draft in Events Index or either sitemap |
| `git diff --check` | Passed |

For reproducible production HTTP assertions, start a local production-built app,
then set `DEPARTURE_PRODUCTION_QA_URL=http://127.0.0.1:3103` before running
`check-december-departure.ts`. This option rejects non-loopback hosts.
No forms were submitted, services mutated, emails sent or production deployment
performed. `npm run lint` remains the known unsupported `next lint` command.

## Browser comparison and actual differences

Run the local draft preview on port 3100, then:

```powershell
$env:DEPARTURE_QA_DIR="$env:TEMP/lilai-109-qa"
node scripts/check-december-departure-reference.cjs <original-directory>
```

The script serves a renderable reference directly from the original PHP fragment,
unchanged source CSS/JS/config and assets on loopback port 3101. It strips only the
PHP guard, supplies the source font families and a zero-margin document, and
blocks all external browser requests. Shared shell and expected draft notices
are excluded from the activity comparison. Local QA used Chromium, 900px height
for geometry/interactions, and taller viewports only for isolated Hero capture.

At **1440, 1000, 768, 760, 759, 420, 390, 375 and 320px**:

- All 11 sections and 435–439 visible element boxes match within 0.6px; leaf
  text and the selected computed styles match exactly after font alias/quote
  normalization. Report has zero differences at every width.
- Hero screenshots differ in **0.0096%–0.0475%** of pixels using a >2-channel
  rounding threshold; acceptance is <0.1%. This is not a claim of pixel identity
  across operating systems/browsers. Comparison images were also visually reviewed.
- No horizontal overflow, failed external requests, console or hydration errors.
- FAQ opens/closes by click and Space, the extra eight questions expand, GO FAQ
  opens, keyboard focus is visible, and mobile sticky CTA is visible when eligible.
- Because the shared shell omits Consent on staging, cookie/sticky avoidance was
  checked by inserting/removing a local banner-presence fixture with the shared
  title id. The real production Consent UI interaction was **not** tested here.

Screenshots below: **original left; migration right**, with shell/sticky/Next dev
toolbar hidden only for isolated Hero captures. Full-page PNGs remain local QA
artifacts outside production assets. Raw section measurements are in
[report.json](qa/december-departure-2026/report.json).

Full-length JPEG comparisons align the source and migration roots after removing
the shared shell/status banner from the migration capture; original draft notes
remain. These are review documents, not files under `public/`. Desktop and 375px
full-length comparisons were visually inspected across all sections.

| Width | Hero | All sections |
| --- | --- | --- |
| 1440 | [Desktop](qa/december-departure-2026/1440-comparison.webp) | [Full comparison](qa/december-departure-2026/1440-full-comparison.jpg) |
| 768 | [Tablet](qa/december-departure-2026/768-comparison.webp) | [Full comparison](qa/december-departure-2026/768-full-comparison.jpg) |
| 390 | [Mobile](qa/december-departure-2026/390-comparison.webp) | [Full comparison](qa/december-departure-2026/390-full-comparison.jpg) |
| 375 | [Mobile](qa/december-departure-2026/375-comparison.webp) | [Full comparison](qa/december-departure-2026/375-full-comparison.jpg) |

## Human-approved FAQ follow-up (PR #110)

Only FAQ CSS and its existing interaction handler changed. The 900px maximum
width is unchanged; the entire FAQ wrapper now has symmetric page margins, with
centered headings and left-aligned questions/answers. The original circular
plus/minus uses two CSS strokes so its vertical stroke, fill and color can
transition smoothly without changing the icon's meaning or circle geometry.

Native Web Animations animate measured panel height, bottom padding and opacity
for **300ms ease-in-out** in both directions. Rapid reversals start from the
current rendered height. Animation completion removes the animation, restores
natural `auto` sizing and sets `hidden` only after closing finishes. Closing
content immediately becomes `inert`/`aria-hidden`; native buttons, labels,
`aria-expanded`/`aria-controls` and focus-visible are retained. Reduced motion
skips panel animation and disables icon transitions. No package was added.

The reference check applies **only** the explicitly approved `#faq` container and
heading alignment rules to the original page. It does not skip FAQ comparisons,
change other section references, widen the 0.6px geometry tolerance or change the
<0.1% Hero pixel threshold. Each report entry lists the exact approved FAQ CSS
and animation exception. All 11 sections match the resulting reference; the
other 10 sections are still compared to the unmodified original source.

Follow-up validation:

- TypeScript, preview build, Shared Layout, Design System, original config/image
  byte checks, campaign status checks, Black Friday and Daydream passed.
- The build and Shared Layout check used the existing `SIGNUP_LOCAL_PREVIEW=1`
  dist-directory option to avoid the running reviewer preview. It changes no
  application source or publication setting. Existing installed dependencies
  were reused; no package or lockfile change and no repeat `npm ci` was needed.
- Responsive reference QA at 1440/1000/768/760/759/420/390/375/320px passed with
  symmetric FAQ margins, 900px cap, centered heading, left-aligned text, zero
  overflow and zero unexpected geometry/text/selected-style differences. Hero
  pixel results remain 0.0096%–0.0475%. No console/hydration errors or external
  requests were observed.
- At 1440/768/390/375px, both short and long answers have measured intermediate
  opening **and closing** heights, 300ms timing/easing and a partially retracted
  plus/minus stroke. Tests cover rapid reversal continuity, natural final height,
  no clipped text, keyboard Enter/Space, focus-visible, immediate inertness while
  closing, resize to 320px with an open answer, and instant reduced-motion states.
- `git diff --check` passed. No form submission or production service call.

Updated screenshots (FAQ only; collapsed and expanded, keyboard focus retained):

| Width | Collapsed | Expanded |
| --- | --- | --- |
| 1440 | [Desktop](qa/december-departure-2026/faq-review/1440-collapsed.webp) | [Desktop](qa/december-departure-2026/faq-review/1440-expanded.webp) |
| 768 | [Tablet](qa/december-departure-2026/faq-review/768-collapsed.webp) | [Tablet](qa/december-departure-2026/faq-review/768-expanded.webp) |
| 390 | [Mobile](qa/december-departure-2026/faq-review/390-collapsed.webp) | [Mobile](qa/december-departure-2026/faq-review/390-expanded.webp) |
| 375 | [Mobile](qa/december-departure-2026/faq-review/375-collapsed.webp) | [Mobile](qa/december-departure-2026/faq-review/375-expanded.webp) |

[Follow-up measurements and animation samples](qa/december-departure-2026/faq-review/report.json).
FAQ screenshots were visually inspected at desktop and mobile widths. All
non-FAQ source TSX, content/config, images/fonts, shared components, tracking and
routing/publication files are unchanged from the reviewed commit `3586f67`.

## Remaining review and limits

- Final human review of FAQ centering, both animation directions and icon/focus
  behavior on desktop/mobile. All non-FAQ design/layout is already human-approved.
- Safari/Firefox, iOS/Android and real LINE app handoff were not tested.
- Hosted staging access and real production CookieConsent/sticky interaction need
  separate validation in an authorized protected preview; no staging deployment
  or access configuration was changed.
- Ticket 02 tracking/CTA acceptance, Ticket 03 operational and release/expiry
  acceptance, and Ticket 04 release authorization remain untouched. No Launch
  Gate, organizer/refund/terms text or publication approval has been fabricated.
- This ticket does not implement Excel delivery, YouTube access, email, GAS,
  database changes, advertisement setup or tracking-core changes.

Part of #109. Stop after the single Draft PR to develop for human review.
