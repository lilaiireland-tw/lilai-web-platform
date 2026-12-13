# December Departure 2026 — Ticket 01

## Latest release candidate — 2026-12-13

This release-settings update is based on `origin/develop` commit
`d88d9ccad438e0087686ca898a2a91bc3c7be9f8`, which includes merged PR #114.
PR #114's final head `275c18892149b7e4e6dfeca2d2a7b56f8256c461` passed Production
validation, Cloudflare staging verification, and Signup backend verification.
The user has approved the current frontend UI, layout and public copy; this
release-settings change does not modify frontend components, styles, assets,
SEO, tracking, routing, or the expiry guard.

### Publication settings and approval basis

- `campaignStatus=active`, `officialTermsApproved=true`, and
  `publishedAt=2026-12-13T00:33:28Z`. This is the actual UTC approval-effective
  time for this candidate, not the Production deployment time. The timestamp is
  before the force-static candidate build; the Production deployment record
  must separately record when the release goes live.
- The operations owner/user manually confirmed all 16 Launch Gates listed below.
  This records that human confirmation; it does not claim Codex performed
  real-device testing, operational testing, or legal review.
- `officialTermsPublished=true` at this stage means the formal terms are approved
  and included in this release candidate. Confirm actual online publication
  after deployment.
- The complete gate set is true:
  `officialLineUrlVerified`, `assessmentUrlVerified`,
  `calculatorDeliveryConfirmed`, `drawRulesAndWinnerCountsConfirmed`,
  `drawDateAndNotificationConfirmed`, `goSignupDefinitionConfirmed`,
  `consultEligibilityDefinitionConfirmed`, `privacyAndConsentReviewed`,
  `organizerDetailsConfirmed`, `voucherExpiryAndDeliveryConfirmed`,
  `officialTermsPublished`, `productImageMatchesDeliveredFile`,
  `youtubeReplayAccessTested`, `backupWinnerAndDeliveryRulesConfirmed`,
  `refundAndPrizeRecoveryReviewed`, and `goPrizeChangeImpactReviewed`.
- Unchanged settings include `startDate=2026-12-01`, `endDate=2026-12-31`,
  `timeZone=Asia/Taipei`, `talkQuotaFull=false`, `talkGiftQuota=20`, and
  `analytics.sendInDraft=false`. `getStatus()` and its fail-closed checks are
  unchanged.

### Staging acceptance and release handoff

After this PR is merged to `develop`, the existing staging workflow deploys with
`SITE_DEPLOYMENT_ENV=staging`, `EVENT_DEPLOYMENT_ENV=preview`, and
`EVENTS_INCLUDE_DRAFTS=false`. The existing Staging host is protected by its
current Cloudflare Access configuration; no access or workflow setting changes
are part of this candidate. Use these URLs for acceptance:

- Campaign: <https://lilai-web-platform-staging.lilaiireland.workers.dev/december-departure-2026/>
- Campaign alias: <https://lilai-web-platform-staging.lilaiireland.workers.dev/events/december-departure-2026/>
- Events Index: <https://lilai-web-platform-staging.lilaiireland.workers.dev/events/>
- Homepage and Top Strip: <https://lilai-web-platform-staging.lilaiireland.workers.dev/>

Expected behavior remains the approved existing implementation: the campaign
returns 200, the alias resolves to its canonical campaign URL, the campaign is
`noindex, follow` and excluded from sitemaps, and the Events Index remains 200
with `noindex, follow`. No public navigation entry is added. The active Top Strip
shows “12 月出發應援計畫｜完成諮詢，哩來請你喝星巴克，再抽全家禮物卡！立即了解 →”
and links to the canonical campaign URL. At the
existing expiry boundary (Taipei 2027-01-01 00:00:00 / UTC 2026-12-31 16:00:00),
both campaign routes redirect to the homepage and the Top Strip returns to
“馬上填寫免費出發評估！” linking to `/consult`. No routing or tracking code
changes are included.

After Staging acceptance, the user will separately authorize the develop-to-main
release PR and Production Deploy. Use the existing protected workflow on `main`
with `mode=release` and `include_router=true`; set
`compatibility_approved=true` only after confirming the actual adjacent-version
and rollback compatibility. The existing preflight, version evidence, Router →
Platform → Signup Backend sequence, and rollback protections remain in force.
No Production deploy or online acceptance is complete in this PR.

## Ticket 04 — 核准條款與 Router 發布候選（尚未部署）

> Historical pre-final-approval snapshot below. Its gate values and blocker list
> are superseded by “Latest release candidate — 2026-12-13” above.

沿用 PR #114／`feature/109-ticket-04-release`，基於 PR #113 merge
`8d730deacbef91bf7007aac1cc55f3ab49869818`。本節取代先前 Ticket 04 的
一次確認清單與 Router 流程 blocker；以下 Ticket 01–03 為歷史紀錄。

### 已完成的程式實作

- 既有 Production Deploy 增加 `include_router` boolean，預設 false。
  false 仍只部署 Platform／Signup Backend，三版本核對要求 Router 不變；
  true 依序 Validate → Preflight → 保存三 Worker recovery snapshot →
  Router → Platform → Backend → Verify → verified artifact。
- Router 使用既有 config、`versions upload --keep-vars`、唯一 Version ID、
  `git:<SHA>;run:<ID>;attempt:<N>` 紀錄及版本 activation；不協調資源。
  候選 ID／身分在 activation 前保存，即使 API 回覆不明確也有恢復依據。
  每階段 upload 前、activation 前、activation 後、probe 後均核對預期
  Router／Platform／Backend 版本與 infrastructure；前階段 verified 才能繼續。
- API 寫入白名單只對已知 Router 的 deployments endpoint 增加明確 opt-in；
  其他 Worker、Routes、D1 寫入、Queue、Cron 等仍拒絕。Router 候選 binding
  必須仍是 PLATFORM → lilai-web-platform-production。
- 保留 main-only／workflow_dispatch／production reviewer／concurrency、
  同 SHA CI、infrastructure／版本漂移、Schema／Queue、Attribution、Google
  Consent、Platform Secrets、Service Binding 與全部三類 release artifacts。
- 回滾仍人工觸發。現代失敗 run 的 before＋results artifacts 提供已驗證
  候選 ID／SHA／run／attempt 及 annotations；只接受該次合法的部分發布狀態。
  更新 Router 後 Platform 尚未發布、Platform 已發布但 Backend 未完成均可
  恢復。整合版目標順序 Platform → Backend → Router；legacy 目標為
  Backend → Platform → Router，只恢復版本不同者。每步核對實際中間狀態，
  最後核對三版本與既有 Smoke。新 Router 須與前／後 Platform 都相容。
- 歷史 before artifacts 保留 Router 不變限制；歷史 verified 目標可搭配
  目前可信的成功 verified 三版本紀錄恢復，不能據任意 Version ID 寫入。
  外部 drift、不相符候選、缺失／過期 artifact 或不完整相容性證據均停止；
  不新增自動回滾。Rollback 中斷後的非正常組合仍須另行核對可信狀態，
  不把人工改版或任意部分復原視為正常發布。
- 既有 Production validation 增加 `npx tsx scripts/check-december-departure.ts`，
  不帶 ZIP 路徑、不提供 HTTP QA URL。只跑隔離 config／markup／asset 與 mock
  Router 驗證，無真實表單、客戶資料或 Google 轉換。保留 Draft 不公開、
  Active-only sender、archived CTA、canonical／SEO、獎額、原圖、公告與到期。
  更新兩份既有 production 測試：false／true、upload／activation 失敗、
  SHA／run／attempt、drift、部分失敗回滾、歷史 artifacts 與原安全斷言。

### 已完成的正式公開文案

已按本次使用者核准替換四個公開待補欄位並移除過時內部備註，沒有用
CSS 隱藏缺件冒稱審核完成。Draft 仍有原草稿橫幅，Active／archived
markup 不輸出 DRAFT／NEEDS_CONFIRMATION／待補／內部審閱標記。

- PLAN：Excel 已完成，Email 人工交付、2 位各 NT$500、姓名／Email 每人一次。
- TALK：前 20 位實際完成首次合格諮詢、按完成時間、每人 NT$155 一次、額滿停止；
  YouTube 人工開通七天／觀看後回覆／資格核對；星巴克 2027 年 1 月 LINE 禮物人工派發。
- GO 主標改為「12 月成功報名，抽全家禮物卡，總獎額 NT$3,000！」，
  保留三人各 NT$1,000、截止前訂金與資料、不需先完成 PLAN／TALK。
- 保留六段共用抽獎待公布公告與活動辦法的 IG 連結；得獎名單同樣走 IG，
  時間另行公布，暱稱／去識別化呈現，不公開完整姓名或聯絡資訊，Email 個別通知。
- FAQ 與活動辦法共用正取／備取通知後七日回覆規則及 LINE 禮物發送說明。
  PLAN／GO 發送日期在通知與領獎聯繫時說明，不編造日期。
- 禮券條件與期限依實際電子券／發行商；稅務及義務依適用法令；退款依
  既有報名契約及法令，沒有加入扣款、額外違約金、強制返還或不利限制。
- 個資必要用途依核准文字列出，保留原隱私政策連結；未改政策、欄位、
  追蹤、資料用途或系統。CSS／圖片／字體／動畫／CTA 不重新設計。

公司來源：本次唯讀查閱[現行隱私政策](https://lilaiireland.com/agreement/)，
V2.1「一、營運主體」列明「築夢愛爾國際留遊學顧問」及統編 00853881；
活動辦法以該中文營運名稱與「哩來愛爾蘭 Lilai Ireland」品牌呈現，並列
使用者指定 Email／IG／LINE。這是正式政策的公開聲明，未取得登記／契約
資料獨立核實，沒有把英文品牌或公開聲明當作已完成公司登記／法律查核。

### 16 個 Launch Gate 最新狀態

| Gate | 值 | 真實依據／尚缺證據 |
| --- | --- | --- |
| officialLineUrlVerified | false | 未執行 LINE 實機帳號／App handoff 驗收 |
| assessmentUrlVerified | false | CTA 已合併；未提供最終候選入口／既有服務驗收簽核 |
| calculatorDeliveryConfirmed | true | 使用者確認 Excel 已完成、Email 人工交付 |
| drawRulesAndWinnerCountsConfirmed | true | 使用者確認 PLAN 2×500、GO 3×1,000 及人工資格規則 |
| drawDateAndNotificationConfirmed | true | 使用者確認日期待公布、IG 公告／名單、Email 個別通知 |
| goSignupDefinitionConfirmed | true | 截止前訂金與資料、人工核對、不須 PLAN／TALK 已核准 |
| consultEligibilityDefinitionConfirmed | true | 人工重播七天、觀看回覆／資格確認、前 20 位按完成排序已核准 |
| privacyAndConsentReviewed | true | 使用者核准本活動必要個資用途告知並已刊入候選；不代表額外法律認證或變更 Consent |
| organizerDetailsConfirmed | false | 已依正式隱私政策刊中文營運單位；尚缺實際登記／契約名稱佐證 |
| voucherExpiryAndDeliveryConfirmed | true | 使用者核准實際券別期限原則、LINE 人工發送及各獎品通知安排 |
| officialTermsPublished | false | 候選條款已補齊，但主體／契約及最終發布核准尚未完成；未宣稱已上線 |
| productImageMatchesDeliveredFile | false | 未提供 Excel 檔與商品圖片／功能一致性實際驗收 |
| youtubeReplayAccessTested | false | 人工方式已確認，未提供實際開通／撤權與承辦備援證據 |
| backupWinnerAndDeliveryRulesConfirmed | true | 正取／備取各通知後七日、各 1 備取、收件與人工發獎已核准 |
| refundAndPrizeRecoveryReviewed | false | 退款方向已核准；尚缺既有契約對取消後抽獎資格／贈品處理依據，未假稱法律審核 |
| goPrizeChangeImpactReviewed | false | 現行獎額／主標已核准；尚缺先前公開承諾影響審核紀錄 |

因此仍保留 `campaignStatus=draft`、`publishedAt=null`、
`officialTermsApproved=false`，不改 getStatus()。沒有實際網站發布時間，
不倒填、不預先標 active；新條款不等於所有實際驗收通過。

### 真正剩餘事項與最短上線操作

只需補：登記／契約主體佐證；既有契約取消後抽獎資格／贈品處理依據；
GO 先前承諾影響審核；LINE／assessment／Excel 圖片／YouTube 實際驗收證據；
候選 CI／版面／GA4／Router 跨版本與回滾相容性驗收；最後條款／發布時間核准。
不重問已核准的人工營運決策、不要求新增自動化。

1. ChatGPT 獨立 Review 與 GitHub Actions 驗證；補齊上述真實證據。
2. 人工最終核准後，只更新具依據的剩餘 Gate、正式條款核准與實際
   publishedAt（含時區）、active；再 Review／CI／feature→develop→main。
3. 同一 main SHA 通過 Production validation 與 Signup CI；確認
   SITE_DEPLOYMENT_ENV／EVENT_DEPLOYMENT_ENV=production、EVENTS_INCLUDE_DRAFTS=false，
   原有 Secrets／Consent／Attribution markers 不變。
4. 另行授權實際部署，由有權人員手動 Production Deploy：mode=release、
   include_router=true；實際審核新 Router／目前 Platform 及回滾相鄰版本、
   Schema／Queue 相容性後才勾 compatibility_approved=true，通過 production reviewer。
   Preflight 不符停止，不改 Routes／Secrets／資料或其他資源修復。
5. 保存 production-evidence／results／verified、三 Version IDs，執行授權的
   URL／SEO／Top Strip／CTA／快取／到期驗收。失敗用該 run 的 before
   或可信成功 run 的 verified 進行受保護 Production Rollback，確認相容性。

PR #113 的 Router／截止／Top Strip／SEO 實作保留：台灣 2027/01/01 00:00:00
（UTC 2026/12/31 16:00:00）兩活動 URL 302 回首頁，no-store／query／slash
防護不變，Index 仍 200／noindex/follow，兩份 sitemap 不列 Index／本活動。
Top Strip 到期恢復「馬上填寫免費出發評估！」與 `/consult`，無站內 UTM。
抽獎待公布不延長頁面效期，後續看 IG；不改 WordPress。

### 未執行與已知限制

依指示未執行本地測試、Build、Lint、Typecheck、瀏覽器或額外 QA，未操作
Cloudflare／部署／Routes／Secrets。新增與更新的驗收交 GitHub Actions；
不宣稱任何新增安全流程、實際操作或 CI 已通過。Company 來源查閱不是登記查核。
需驗收 1440／768／390／375／320px 新條款字形／換行／overflow、focus-visible、
FAQ／sticky／Cookie 互動、console／hydration、GA4 原有行為及午夜 cache。
版本／artifacts 過期或遺失時會停止恢復，不能猜 Version ID；相容性仍須
針對實際線上版本簽核。沒有新 Worker／workflow／套件／功能或自動回滾，
未變更 GA4／Ads／Attribution／Consent／ACK、GAS／DB／CRM／Email／政策／廣告，
未合併、未勾未驗收 checklist、未關閉 Issue。完成後停止等待獨立 Review。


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
  final eligibility wording, winner-publication/backup arrangements,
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
