# #84 本地驗證紀錄

2026-12-06，Windows／Node **24.13.1**／npm **11.18.0**／Wrangler **4.171.0**／Next **16.2.10**／OpenNext **1.20.1**／React **19.1.0**。正式服務未操作；本地 provider 全為 mock，Google collection 一律 abort。操作手冊與未執行的正式清單見 [#84交接](production-infrastructure-84.md)。

## 命令與結果

下列 `npx.cmd`／`npm.cmd` 是 Windows 上避免執行原則阻擋 .ps1 的等價命令。Wrangler本地檢查使用 `WRANGLER_WRITE_LOGS=false`／`WRANGLER_SEND_METRICS=false`；build使用 `NEXT_TELEMETRY_DISABLED=1`。逐條原始本地log保留在私人Temp `issue84-*.log`；不提交可能含環境細節的原始log。

| 精確命令 | 結果 |
| --- | --- |
| `npm.cmd install --save-dev --save-exact wrangler@4.171.0 --package-lock-only --ignore-scripts --no-audit --no-fund` | PASS；只有Wrangler及必要傳遞依賴變更，Next／React／OpenNext／TypeScript／tsx lock條目逐一與HEAD完全相等 |
| `npm.cmd ci --no-audit --no-fund` | PASS，640 packages；既有glob／node-domexception deprecation與npm install-script提醒保留，沒有audit fix |
| `node --test tests/production/*.test.mjs` | **13 passed／0 failed／0 skipped**；原8項＋marker、真實Undici loopback、metadata與safe upload、實際release orchestration mock |
| `npm.cmd run signup:typecheck` | PASS，包含signup:typegen，Wrangler 4.171.0產生既有型別 |
| `npm.cmd run signup:test` | **28 passed／0 failed／0 skipped**；真本地D1／Queue／Cron與mock providers |
| `npm.cmd run cf:typegen`；`npm.cmd run cf:typegen:router` | 各PASS |
| `npx.cmd tsc -p cloudflare/tsconfig.json`；`npx.cmd tsc --noEmit --incremental false` | 各PASS；最終build後再核對TypeScript |
| `npm.cmd run check:staging` | PASS |
| `npx.cmd tsx scripts/check-production-release-strategy.ts`；`npx.cmd tsx scripts/check-deployment-policy.ts` | 各PASS；原手動main-only protected pair release／rollback不變 |
| `npm.cmd run check:seo-url-consistency`；`npm.cmd run check:consult`；`npx.cmd tsx scripts/check-25plus8.ts` | 各PASS |
| `npm.cmd run check:consent`；`npx.cmd tsx scripts/check-consult-analytics.ts` | 各PASS |
| `npm.cmd run check:production-route-safety`；`npm.cmd run check:production-routing`；`npm.cmd run check:production-router`；`npm.cmd run check:production-integration` | 各PASS |
| `npx.cmd tsx scripts/check-shared-layout.ts`；`npx.cmd tsx scripts/check-design-system.ts` | 各PASS |
| `npm.cmd run check:signup-staging` | **9 passed／0 failed／0 skipped** |
| `npx.cmd tsx --test tests/attribution/*.test.ts tests/data-management/*.test.ts tests/marketing-report/*.test.ts` | **51 passed／0 failed／0 skipped**；V2.1／180天／raw90天、#68統計與#69不復活退訂的合成回歸 |
| `npx.cmd tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs` | **51 passed／0 failed／0 skipped**；使用下列原封存私人GAS，不連線Google |
| `npm.cmd run check:signup` | unit **10 passed**；browser **375／768／1440px PASS**；6 applications／18 jobs，本地D1與mock providers，重試／兩intent／來源歷史／overflow／FAQ鍵盤等通過 |
| `npx.cmd tsx scripts/check-cloudflare-staging.ts` | PASS，完整staging OpenNext build／Wrangler dry-run／本地workerd GET/HEAD、noindex、routing及拒絕write；沒有staging部署 |
| `npm.cmd run build` | PASS，production marker的完整Next build |
| `npm.cmd run cf:build:production-platform` | PASS，最終production OpenNext build＋local cache＋同env共用entry；staging檢查後重新產生production候選 |
| `npm.cmd run check:production-packaging` | PASS，既有Router／Platform／Backend packaging dry-run，沒有修改Router原碼／config |
| `npm.cmd run audit:production-assets` | PASS：485 built＋420 public＝905 inventory entries，808 routed entries；不是實際session manifest |
| `npx.cmd wrangler deploy --config cloudflare/production-platform.jsonc --dry-run --outdir .cloudflare/issue84-platform-dry-run` | PASS；5459.11KiB／gzip1114.62KiB（該次本地bundle），未upload |
| `npx.cmd wrangler deploy --config cloudflare/signup-backend/wrangler.jsonc --env production --dry-run --outdir .cloudflare/issue84-signup-dry-run` | PASS；73.13KiB／gzip19.36KiB，未upload |
| `npx.cmd playwright test --config playwright.google-basic-consent.config.ts` | 無vendor fixture首次16 passed／8 skipped；指定既有fixture後**24 passed／0 skipped**，以後者為完整結果 |
| `npx.cmd playwright test --config playwright.consult-analytics.config.ts` | **7 passed／0 skipped**；最終production Next build、實際React兩表單三intent、ACK／重試／授權，無正式請求 |
| `git diff --check` | PASS；原有`.gitignore`修改保留且不提交，本地生成的next-env／GAS helper行尾差異排除 |

production build的本地環境：`SITE_DEPLOYMENT_ENV=production`、`EVENT_DEPLOYMENT_ENV=production`、`EVENTS_INCLUDE_DRAFTS=false`、`NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1`。GA4 ID由既有production config提供，未新增第二來源。marker測試另編譯缺值／disabled／精確值三組，證明缺設定、v1或拒絕不取得新用途授權。

GAS測試指向既有私人檔（只讀）：`GAS_ORIGINAL_PATH=backups/issue62-gas/GAS.original.gs.txt`、`GAS_BEFORE_PATH=backups/issue62-gas/GAS.before-round3.gs.txt`、`GAS_ACCEPTED_PATH=backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt`、`GAS_PR85_PATH=backups/issue79-round2/GAS.PR85.original.gs.txt`、`GAS_MODIFIED_PATH=backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt`（皆Resolve-Path絕對路徑）。最終候選仍 **197223 bytes／b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be**，沒有改檔／覆蓋候選／操作線上Head。

Google browser使用既有私人 `GOOGLE_TAG_FIXTURE_DIR=C:/Users/USER/AppData/Local/Temp/lilai-issue80-google` 的原樣ga.js／ads.js／ga-destination.js，沒有重新下載或修改；所有collect／conversion abort，24項結果不是Google後台收件證據。

## D1／舊新Backend相容證據

| 精確來源／測試 | 本地結果及邊界 |
| --- | --- |
| 真正舊vinext repo main `8b47338f89834805d2197f1cf3607c49f10b6c71` | 私人manifest **33檔SHA全部相符**；`OLD_SIGNUP_ROOT=C:/Users/USER/AppData/Local/Temp/lilai-issue79-vinext-baseline node --import tsx backups/issue79-round2/check-vinext-backend.mjs` PASS |
| PR83相容Backend `f30f8b3` | Temp封存 **35檔**逐檔與Git commit LF bytes相同；沿用同一harness，只把entryPoint改為封存`worker/signup/index.ts`並改證據標籤，私人副本`backups/issue84/check-pr83.mjs`；`OLD_SIGNUP_ENTRY=<該絕對路徑> node --import tsx backups/issue84/check-pr83.mjs` PASS |
| 兩個歷史harness共同矩陣 | 舊schema舊API收件 → 原0003＋0004 → 舊API再收件 → 最新repository寫新列 → 舊Queue消費兩代；舊row逐欄不變／歷史新增欄null、4次mock Gmail／2次mock Notion、unexpected egress空，PASS。保留additive schema後舊Worker再執行就是code rollback相容；SSR／image runtime僅stub，不冒稱整個舊網站驗收 |
| `tests/signup-backend/attribution-migration.test.mjs`（signup:test內） | 最新Backend在0001＋0002拒絕、僅0003仍拒絕；0003＋0004後新舊writer及最新Queue消費歷史／新列PASS；非法JSON／shape／32筆／12KiB拒絕，重套0003拒絕，既有資料不變 |
| `tests/production/release.test.mjs` | 0003／0004精確Hash、缺migration、錯Hash／history、偽applied_at、錯D1identity、Route／Queue／binding drift拒絕；**新set在舊baseline仍拒絕**，沒有為通過發布放寬 |

任意遠端DDL drift不是現有history/hash gate能自動全面辨識的範圍；正式前須按操作手冊比對完整schema／CHECK／index／FK與批准證據。沒有遠端schema查核、正式migration、真實applied_at或新baseline證據；這些是明確停止點，不把本地測試當作已上線。

## 安全upload與marker證據

- `upload.test.mjs`：使用安裝的Undici，將精確Cloudflare session URL的transport固定連至loopback；真實response event可讀503／CF-Ray／Retry-After，但不讀request credential/body、不輸出Set-Cookie。503只屬合成mock，**不是歷史CFstatus**。
- `upload-flow.test.mjs`：載入實際`release.mjs`，只mock外部邊界。失敗／annotation不符時只有一次Platform upload、0activation、0Backend；成功才Platform upload→activation→Backend upload→activation。原source／infra assertions另由既有tests驗證，不在正式流程替換。
- 子程序pipe包含合成Token／JWT／Cookie／Email仍不出現在安全log／diagnostic。allowlist異常header拒絕，rawlog落盤關閉，manifest不可取得明列unavailable。保留原uploadedVersion唯一schema／Worker／UUID與commit驗證。
- production workflow明確注入Variable；最終production builder實際產生enabled bundle／manifest，並通過24項shared entry與7項production React browser驗證。這只是本地候選，沒有設定正式Variable／binding／GASproperty或安裝WP。

最終本地enabled entry（同production commandEnv；工具鏈更新後以本次實際hash為準，不沿用舊hash）：

| 檔案 | bytes | SHA-256 |
| --- | --- | --- |
| attribution-entry.js | 203499 | `d58e0d926f90e283ae6895a1745f64ab5239e11447fb283785ce46729c9088f3` |
| attribution-entry.css | 4235 | `5e9c19d3f29af7d20226bda2e06a45e0595153fbeb76e916a3dc955e8adf6008` |
| google-measurement.html | 267 | `7c875a198c8c973007e17d39cb4ee6974f67be16666d0d68f42e0c440c844b1c` |

package-lock原始檔SHA-256：`9d7b6c6720b2add3f903f62e813142d2342c80f216f74762fa76130ce7d88198`（Windows working copy bytes；Git LF檔可能不同，不拿此值冒充CI檔案hash）。發布端以該次artifact manifest與精確Git lockfile為準。

## 未驗證與正式停止條件

沒有遠端deploy／migration／Support Ticket／Token寫權試探／即時active versions查詢。10013唯一根因及是否已解除仍未知。Assets audit的CMS collisions仍**UNVERIFIED**，本地inventory不涵蓋即時WP媒體。OpenNext Windows warning、Node punycode／MODULE_TYPELESS警告及既有無效`next lint`保留；沒有修lint基建。

未做真實WP安裝／政策發布／Google設定／GASHead與WebApp切換／productionmarker設定／Safari或LINE實機。#67仍須375/768/1024/1440的overflow／focus-visible／console/hydration、真實入口與服務交付、Token／currentversions、獨立migration與baseline核准、最終post-deploysmoke。不能用本票CI代替這些證據。

本票Draft PR的既有三組CI結果直接以PR checks／精確head SHA為準；不手動觸發Production Deploy。PR88前置head `bc355908834a9ce9b30cd5bb67d44fc06f7b7ee6` 已確認三組成功，merge commit `75a6f3b544a22b664d02e8bac31fdf42c9253871`；這不是本票CI結果。


## PR #89 Release Marker follow-up

- Wrangler 4.171.0 local versions upload --help confirms --var KEY:VALUE; Cloudflare Wrangler documentation states that a CLI var takes precedence over a same-name config var. Signup candidate upload injects the approved value and retains the existing --keep-vars behavior for other vars.
- Local command: node_modules/.bin/wrangler.cmd versions upload --config cloudflare/signup-backend/wrangler.jsonc --env production --var ATTRIBUTION_RELEASE:agreement-reference.v2.1 --keep-vars --dry-run. Exit 0; Wrangler dry-run showed ATTRIBUTION_RELEASE as an environment variable binding. The first run also reported a Windows log path EPERM; rerun with WRANGLER_WRITE_LOGS=false and WRANGLER_LOG=error exited 0 without that diagnostic. Both runs were local dry-runs; neither uploaded remotely.
- node --test tests/production/release.test.mjs tests/production/release-markers.test.mjs tests/production/upload-flow.test.mjs tests/production/upload.test.mjs: PASS, 14 tests. Covers approved/missing/wrong marker, missing/wrong-type/wrong/duplicate candidate binding, stop ordering, and existing success version/commit validation and activation ordering; paired rollback implementation remains unchanged.
- Existing CI validation, Preflight and each upload entry check the single marker. The Platform/WP entry manifest must match. The Signup version API candidate must contain exactly one plain_text ATTRIBUTION_RELEASE with the same value before activation. No new workflow job, gate, Worker or remote deployment.
- PR #89 automatic CI status is authoritative for the pushed head and must be PASS before review. No workflow dispatch. Production release, D1 migration, live Cloudflare versions and marker were not run or queried.
