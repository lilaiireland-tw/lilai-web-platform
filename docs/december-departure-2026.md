# December Departure 2026 — Ticket 01

## Ticket 04 — 正式發布準備（未核准發布）

基準：最新 develop `8d730deacbef91bf7007aac1cc55f3ab49869818`，
PR #110／#111／#112／#113 已合併；分支 `feature/109-ticket-04-release`。
本節為目前發布準備依據，下方 Ticket 01–03 的歷史驗收紀錄不代表本次驗收。

### 已完成的程式修改與已確認的營運決策

- 取消原訂 2027/01/15 抽獎；正式決策是「抽獎日期待公布，請關注我們的
  Instagram 粉絲專頁，得獎者將另行以 Email 通知。」這是已確認的公開文案，
  不屬於待核准日期或發布 blocker。Instagram：
  https://www.instagram.com/lilaiireland/ 。
- `DecemberDepartureCampaign.tsx` 的 PLAN／GO 卡片、PLAN／GO 詳細說明、
  FAQ q3／q12 共六處共用同一公告；`#terms` 抽獎日期使用
  「PLAN 與 GO 統一抽獎，日期待公布，請關注我們的 Instagram 粉絲專頁。」
  七處都以既有 `ldc-textlink`、新分頁及 noopener/noreferrer 連到 Instagram，
  沒有新增點擊事件。現行 src／docs 中未保留舊日期為有效規則；舊日期只在
  此處說明其取消，及既有腳本的負向回歸斷言中出現。歷史 Issue 留言不改寫。
- Excel 已完成，由團隊透過 Email 人工交付；YouTube 自人工開通後七天有效，
  由團隊撤權；諮詢資格、星巴克名額、抽獎資格／抽獎／發獎均人工處理。
  不需要自動化、Email 串接、GAS／DB／CRM 或管理系統。
- 保留 PLAN 2 位各 NT$500、每人限一次；TALK 前 20 位符合資格且實際完成
  首次諮詢者各 NT$155，依完成時間排序、2027 年 1 月派發；GO 截止前完成
  訂金與報名資料、人工核對、3 位各 NT$1,000，無須先完成 PLAN／TALK。
- Hero、獎額、資格流程、FAQ 數量、圖片、CTA、活動截止、SEO、Router、
  Top Strip、GA4／Ads／Attribution／Consent／ACK 均保留。
  只更新既有 `check-december-departure.ts` 的公告文案／七處連結斷言。

### 一次確認清單：真正缺少的正式條款與公開文案

檢索 repository 活動設定、現行活動頁與相關交接文件、Issue 最新內容及留言後，
未找到以下缺件的完整已核准正式文字。現有品牌名、Email、LINE／Instagram
是已存在的聯絡入口，不足以推定法律主辦公司或新增承諾。請由使用者一次
提供／核准下表，無需重新決定人工營運方式、獎額、資格或抽獎待公布政策。

| 決策 | 現有位置／依據 | 一次需要的內容 |
| --- | --- | --- |
| 正式主辦與聯絡 | `#terms` 主辦單位、FAQ q14 | 正式公司名稱；核准既有 Email／LINE／IG 是否作正式對外聯絡資訊 |
| 得獎名單公告 | `#terms` 得獎通知方式、FAQ q15 | 抽獎資訊走 IG 已確認；得獎名單的公告安排／時間與去識別化呈現仍須核准，不能將抽獎日期待公布誤列為缺件 |
| 備取回覆 | `#terms` 領獎期限、FAQ q3／q15 | 備取回覆期限起算、截止與逾期處理；現有正取通知後 7 日與 PLAN／GO 各 1 備取保留 |
| 發獎及收件 | `#terms` 領獎方法、FAQ q10／q15 | PLAN／GO 發送安排、星巴克派發管道、必要 LINE 禮物收件資訊；星巴克 2027 年 1 月規則不變 |
| 禮券條件／期限 | `#terms` 禮券使用與有效期限 | 核准實際券別使用條件及期限，不自行填日期 |
| 稅務事項 | `#terms` 稅務與依法應遵守事項 | 可正式刊登的適用條文，由負責人／專業審核提供 |
| 退款／取消／追回 | `#go` 內部備註 | 核准取消報名、訂金退款與已領禮券處理規則及公開文字 |
| 個資告知 | `#talk`、`#terms` 個人資料使用、FAQ q2／q4 | 核准評估識別、聯繫、觀看 Gmail、抽獎／發獎收件資訊的活動使用說明；本票不改隱私政策 |
| GO 先前承諾 | `#go` 內部備註、`#terms` 成功報名 | 三人各一張是否影響先前公開承諾的人工審核結論；不擅改總獎額主標或資格 |

公開「待補」共四欄，均在 `#terms`：得獎通知方式、領獎期限與方法、
禮券使用與有效期限、稅務與依法應遵守事項。不能只隱藏這些字樣來宣稱
條款完整；需以核准內容替換。

其餘內部標記集中於：`#top` 草稿橫幅；`#plan` 交付備註；`#contact` LINE
實機備註；`#talk` 交付／同意備註；`#go` GO 影響及退款備註；FAQ
q2／q3／q4／q10／q11／q14／q15；`#terms` 的主辦、參加資格、PLAN、
TALK、成功報名、通知、領獎、期限、個資與稅務；sticky 的內部保留區。
這些原有 Draft-only 節點暫保留供審閱。交付方式及諮詢流程已確認，
舊內部備註中的營運疑問不再視為重新決策／待開發需求；剩餘檔案圖片一致性、
實際操作證據及完整條款核准如下表。正式版本必須沒有 DRAFT、
NEEDS_CONFIRMATION、待補或內部標記；「抽獎日期待公布」必須保留。

### 16 個 Launch Gate：依據、待核准、待驗收

目前 config 的 16 個值全部仍是 false。下表將已確認的營運內容與正式
Gate 簽核／驗收分開；本次沒有獲得逐項 Gate 核准紀錄，不能推定已通過。

| Gate | 已有明確依據 | 尚待事項／分類；本次 flag |
| --- | --- | --- |
| officialLineUrlVerified | 既有官方 LINE URL，PR #112 已接 CTA | 技術：帳號身份／手機 App handoff 證據；false |
| assessmentUrlVerified | 既有 consult URL 與已合併 CTA 接線 | 技術：發布候選版入口／既有服務驗收，不提交正式表單；false |
| calculatorDeliveryConfirmed | 本次明確確認 Excel 完成、Email 人工交付 | 營運決策已確認；待最終 Gate 簽核，無需開發寄送功能；false |
| drawRulesAndWinnerCountsConfirmed | 本次確認 PLAN 2×500、GO 3×1,000、人工資格規則 | 營運核心規則已確認；完整條款／備取安排另見下項，待 Gate 簽核；false |
| drawDateAndNotificationConfirmed | 日期待公布、IG 公告、Email 得獎通知明確確認 | 此營運決策已確認，日期未定不是 blocker；待 Gate 簽核，得獎名單安排另待核准；false |
| goSignupDefinitionConfirmed | 截止前訂金＋完整學校資料、人工核對、不須 PLAN／TALK | 營運定義已確認，待 Gate 簽核；false |
| consultEligibilityDefinitionConfirmed | 重播觀看後回覆、人工資格確認提供預約、前 20 位按完成排序 | 營運流程已確認，待完整正式文案及 Gate 簽核；false |
| privacyAndConsentReviewed | 現有政策入口／Consent 保留 | 人工：活動個資使用審核／正式文字；false |
| organizerDetailsConfirmed | 品牌名及既有聯絡入口 | 人工：正式主辦公司／對外聯絡資訊核准；false |
| voucherExpiryAndDeliveryConfirmed | 星巴克 2027 年 1 月派發已確認，既有 LINE 禮物說明 | 人工：券別期限／使用條件、PLAN／GO 發獎、收件與星巴克管道；false |
| officialTermsPublished | 既有活動辦法結構與本次公告文案 | 人工：四個公開待補及其他條款核准、正式文字刊登證據；false |
| productImageMatchesDeliveredFile | 商品圖片已存在、Excel 完成 | 實際驗收：交付檔與圖片／功能一致性證據；false |
| youtubeReplayAccessTested | 七天人工開通／撤權方式已確認 | 實際操作驗收：指定帳號可看／撤權與承辦備援證據，非軟體開發；false |
| backupWinnerAndDeliveryRulesConfirmed | 現有正取 7 日回覆、PLAN／GO 各 1 備取 | 人工：備取期限、LINE 收件／發獎細則正式核准；false |
| refundAndPrizeRecoveryReviewed | 原 Draft 內部備註保留 | 人工：取消／退款／贈品追回正式審核；false |
| goPrizeChangeImpactReviewed | 現規則三人各 NT$1,000 已確認 | 人工：先前對外承諾影響審核證據；false |

### 發布設定與既有測試準備

`campaignStatus=draft`、`publishedAt=null`、`officialTermsApproved=false`
及全部 Gate 原值保留。本票為準備 PR，尚未核准的條款／Gate 不寫 true。
取得相應核准後，才在既有 config 設 active、正式條款 true、逐項核准 Gate，
以實際核准的網站發布時間填 publishedAt（含時區，不倒填 12/1；不能用未來
時間假裝已上線，發布仍須在既有有效期間內）。不改 getStatus 保護。

`scripts/check-december-departure.ts` 現階段仍保留 Draft 的固定設定、16 個
false Gate、production 404、內部標記與 source config equality 斷言。
正式設定獲准後才同步作最小狀態分支：保留 Draft case／production 404；
增加合法 active 的 production 200、alias／canonical、noindex/follow、
不在 sitemap、無內部標記／公開待補；到期改由 Router 302 case 驗證，
不得因執行日期跨過截止而誤要求 404。原始 config equality 只對合法核准的
發布欄位列明差異，其餘來源規則／資產相等仍保留。正式「抽獎日期待公布」
不列入內部標記 regex。本次未寫入正式值，因此不預先改寫整套狀態測試。

### 最短安全發布流程與具體阻礙（僅交接，不執行）

依據現行 `.github/workflows/production-deploy.yml`、
`scripts/production/release.mjs` 及 [統一正式發布文件](unified-production-release.md)。
較舊 `production-release-checklist.md` 的 private deployment／route cutover
描述不取代現行 workflow；目前 `production-private-deploy.yml` 只有 validation，
不能當作可部署 Router 的手動入口。

**阻礙：現行 Production Deploy 只部署 Platform／Signup Backend，保留 Router
版本；verify 要求 Router 不變，Production Rollback 也以 Router 不變為前提。**
因此不能宣稱目前流程已能將 PR #113 的 Router 到期防護與前端一起發布。
目前線上 Router 版本是否已含該邏輯未盤點，不能把 merge 當作部署證據。
最小解決方案是另行批准既有 Router 的同 SHA 版本發布、候選驗證、
Version ID 快照與對應回滾／baseline 銜接，使現有 release／rollback 不因
Router drift 失敗；不新增 Worker、不更動 Routes／Secrets。本票只記錄，
不修改 CI/CD 或繞過 drift 檢查。未解決或未取得同版線上證據前不可正式發布。

1. 使用者一次核准本節條款／文案、逐項 Gate 證據、實際發布時間及上述 Router
   發布／回滾方案；將核准的文字／設定與相應既有測試最小修正納入候選版本。
2. ChatGPT 獨立 Review，GitHub Actions 驗證；人工審核 feature → develop，
   再以既有 release PR develop → main。合併不等於 Production 部署。
3. 確認同一 main SHA 通過 `Production validation` 與 `signup-backend.yml`，
   使用 `SITE_DEPLOYMENT_ENV=production`、`EVENT_DEPLOYMENT_ENV=production`、
   `EVENTS_INCLUDE_DRAFTS=false`；保留既有 consent／attribution release markers
   與 Secrets，不變更其值。確認候選含活動／Top Strip 的 JS／CSS／圖片資源，
   `lilai-web-platform-production` 與既有 `lilai-web-platform-router` 皆含同版變更。
4. 記錄授權窗口、前次 verified artifacts 與 Platform／Backend／Router 的精確
   Version IDs；Router 方案獲准後按其既有資源發布程序處理，不改 Routes。
   再由有權限人員在 main 手動 Production Deploy（一般 mode=release）、
   確認相鄰版本相容並通過 production environment reviewer。首次切換才使用
   first-cutover，不依歷史文件自行選錯模式。候選／順序須符合已核准 Router 方案。
5. 獲授權的獨立驗收涵蓋活動 200／alias、canonical／OG、noindex/follow、兩份
   sitemap 排除、Index 200、Top Strip 及午夜 Router 302／快取；保留
   production-evidence／production-results／production-verified。
6. 回滾沿用 Production Rollback，source_run_id 指失敗 run、target=before，
   或成功 run 的 verified，人工確認相容性及 production approval；回復
   Platform／Backend 版本，不回復資料。Router 必須按獲准方案恢復／保持與
   artifact 一致後才能使用現有回滾，不能直接跳過 Router drift 檢查。

活動自動下架仍是台灣 2027/01/01 00:00:00＝UTC 2026/12/31 16:00:00，
兩活動網址 302 回首頁，Index 不下架；抽獎待公布不延長頁面有效期，
後續公告留在 IG。Top Strip 只涵蓋 Next 共用 Layout，到期恢復常態 `/consult`。

### 尚未驗收與執行邊界

未執行本地測試、Build、Lint、Typecheck、瀏覽器、remote smoke 或額外 QA。
現有 workflows／package.json 未直接呼叫 `check-december-departure.ts`；
本票未改 CI/CD。新增文案斷言不等於既有 Actions 會自動執行該腳本，
需由獨立審核安排在核准的 CI／驗收環境執行；不以其他 CI 通過代替此證據。
GitHub Actions／ChatGPT 尚需驗收公告一致性、七處新分頁連結、字形、
1440／768／390／375／320px 換行／溢出、focus-visible、FAQ／sticky／Cookie
互動、console／hydration、發布狀態／兩路徑／sitemap／到期與 cache。
沒有新依賴、Worker、功能或追蹤；未操作 Cloudflare、Routes、Secrets、
Production／廣告，未合併 PR、未勾選未驗收 Ticket、未關閉 Issue。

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
