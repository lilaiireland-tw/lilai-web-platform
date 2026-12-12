# December Departure 2026 — Ticket 01

Source: user-provided `lilai-dc2026-campaign-v1.5.0.zip` (WordPress template,
CSS, JavaScript, config and eight images). Only Ticket 01 of #109 is implemented.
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

## Remaining review and limits

- Human visual/interaction review at the above widths, including source crops,
  all 11 sections, overflow, focus-visible, header offsets and console/hydration.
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
