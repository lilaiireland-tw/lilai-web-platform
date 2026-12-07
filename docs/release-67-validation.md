# #67 最終本地測試、GAS封存及Hash清冊

日期：2026-12-07；基底 `4f80225279af0896d8ecf10db595e9780f4776c1`（PR89 merge）。本輪業務runtime／算法／GAS／migration／baseline／workflows／Router均未改；只修marker測試隔離、擴充既有本地QA缺少的1024px及25+8／黑五頁覆蓋、交付文件。

新增25+8覆蓋時，既有`expectShell`把所有內容區`header`也算為網站Header（12個），因此改查Root Layout的`body > header`／`body > footer`；仍要求各只有一個。這是測試定位修正，沒有移除頁面overflow／focus／console／hydration斷言。

## 本地結果

Windows PowerShell使用npm.cmd／npx.cmd等價命令；log在受限Temp `issue67-*.log`，browser artifact在既有ignored目錄。Google service全部stub／loopback；Google collection全部abort。沒有正式表單、資料庫、郵件、Notion或Google量測寫入。

| 命令／範圍 | 本輪結果 |
| --- | --- |
| `npm.cmd ci --no-audit --no-fund` | PASS，640 packages；lockfile未改。既有deprecated／install-script提醒保留，沒有audit fix／依賴升級 |
| marker外部未設定：`Remove-Item Env:NEXT_PUBLIC_ATTRIBUTION_RELEASE -ErrorAction SilentlyContinue`後`node --test tests/production/release-markers.test.mjs` | **2 PASS／0 fail／0 skip** |
| marker外部正確：`$env:NEXT_PUBLIC_ATTRIBUTION_RELEASE='agreement-reference.v2.1'`後同命令 | **2 PASS／0 fail／0 skip** |
| `node --test tests/production/*.test.mjs` | **14 PASS／0 fail／0 skip**；缺／錯預設env仍拋錯，正確env可用；upload失敗停止、binding／commit驗證及activation順序保留 |
| `node --import tsx --test tests/consult-proxy/*.test.ts tests/consult-proxy/*.test.mjs tests/attribution/*.test.ts tests/signup/*.test.ts tests/signup-backend/*.test.ts tests/signup-backend/*.test.mjs tests/marketing-report/*.test.ts tests/data-management/*.test.ts`（私人GAS環境如下） | **140 PASS／0 fail／0 skip**；包括最終完整私人GAS、proxy／redirect／credential／withdrawal、來源history、真本地D1／Queue及mock providers、三類報表與保存演練 |
| `npx.cmd tsc --noEmit --incremental false` | PASS；production build後再次PASS |
| `npx.cmd tsx scripts/check-shared-layout.ts`、`scripts/check-design-system.ts` | PASS；shared shell／本地WP rewrites、980 Han字形／UI assertions |
| `npx.cmd tsx scripts/check-consult.ts`、`scripts/check-consult-analytics.ts` | PASS；stage／lead／航線、32組stage／plan／opt-in、事件目的／ID／ACK與去重 |
| `npx.cmd tsx scripts/check-consent.ts`、`scripts/check-25plus8.ts` | PASS；V2目的矩陣／公開頁與敏感URL、25+8內容／原路由與CTA |
| `npx.cmd tsx scripts/check-production-routing.ts`、`scripts/check-production-router.ts`、`scripts/check-production-route-safety.ts`、`scripts/check-production-release-strategy.ts` | PASS；WP／WooCommerce ownership與fallback、精確路由、原手動main-only pair／rollback／鎖，無Cloudflare呼叫 |
| `GOOGLE_TAG_FIXTURE_DIR`指既有私人原樣fixture後`npx.cmd playwright test --config playwright.google-basic-consent.config.ts` | **24 PASS／0 skip**，58.5秒；Basic拒絕／部分／withdraw、WP entry、中文／未知敏感query、安全referrer、官方JS跨頁cid／sid／campaign及Ads label／ID。所有collect／conversion abort，非Google後台證據 |
| `PRECUTOVER_FULL_MATRIX=1`、本地正確marker，`npx.cmd playwright test --config playwright.precutover.config.ts --project=chromium` | **94 PASS／10 FAIL**，12.1分鐘；其中attribution 4＋consult 60全部PASS。活動動態路由在此programmatic webpack dev harness出現500／module錯誤，未標整套PASS；見下方處置 |
| 同設定，只跑`tests/precutover/pages.spec.ts`，從乾淨dev cache重跑 | **30 PASS／18 FAIL**，4.5分鐘；包含新增頁面及舊廣泛header selector的誤判，未以清cache宣稱已修。最終helper改動由下方production回歸驗證 |
| 同一pages套件，以既有production setup的本地臨時config、四寬度，排除僅staging sitemap案例 | **47 PASS／0 fail／0 skip**，6.1分鐘；首頁／events／25+8／黑五／Daydream／consult與別名／query、導覽／redirect／404，含overflow／keyboard focus／browser console及hydration assertions |
| `npx.cmd tsx scripts/check-signup.ts` | **PASS 375／768／1024／1440px**；兩intent共8 applications／24 jobs，ST-000001至000008連續，真本地Worker／D1／Queue及mock providers，重試／多選／history／keyboard／overflow／console斷言 |
| `npx.cmd tsx scripts/check-seo-url-consistency.ts` | PASS；序列重跑canonical200／slash-query308／robots／WP及Platform sitemap發現／活動index策略 |
| `npm.cmd run build`，既有production-platform vars＋本地marker、telemetry disabled | PASS，19/19 pages，Next16.2.10 production Turbopack build；未Cloudflare封裝或部署 |
| `npx.cmd playwright test --config playwright.consult-analytics.config.ts`（上述production build） | **7 PASS／0 fail／0 skip**，25.7秒；實際React三intent、ACK／invalid ACK／timeout／重試同ID／用途與單次事件，外部請求全攔截 |
| `npx.cmd tsx tests/marketing-report/fixtures.ts backups/issue67-arsha-demo-input.json`；`npx.cmd tsx scripts/marketing-report.ts backups/issue67-arsha-demo-input.json backups/issue67-arsha-demo-report` | PASS；report.json＋11CSV，僅假資料，來源未覆寫，沒有網路／發送；不是Arsha本人已驗收 |
| 最終GAS bytes／Hash／git ignore | PASS，見下節；唯讀、不修改／覆寫／上傳 |
| `git diff --check`、完整diff／staged範圍／文件連結 | PASS；只有本票測試與文件；既有.gitignore改動保留不提交，生成next-env恢復原值；沒有私人GAS或artifact進PR |

私人GAS環境全部是`Resolve-Path`的絕對路徑：

```powershell
$env:GAS_ORIGINAL_PATH=(Resolve-Path backups/issue62-gas/GAS.original.gs.txt).Path
$env:GAS_BEFORE_PATH=(Resolve-Path backups/issue62-gas/GAS.before-round3.gs.txt).Path
$env:GAS_ACCEPTED_PATH=(Resolve-Path backups/issue67-gas/GAS.issue67.accepted-candidate.gs.txt).Path
$env:GAS_PR85_PATH=(Resolve-Path backups/issue79-round2/GAS.PR85.original.gs.txt).Path
$env:GAS_MODIFIED_PATH=(Resolve-Path backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt).Path
```

**首次失敗與處理均保留**：

- 將production `.mjs`測試與TS套件一併放在`node --import tsx`下，153/154通過；binding probe的ESM default載入出現`probe.fetch is not a function`。依repository既有正確命令分開：production純`node --test`14/14、TS整合140/140通過；不改產品／測試loader基建。
- Google browser未設vendor fixture首次16 PASS／8 skip；明確指定既有fixture後24/24、無skip，以後者為完整結果。fixture沒有重下載或修改，不送真量測。
- SEO check與precutover共用`.next/dev`時遇既有Next dev lock；不終止在跑的驗收，改等候完成後序列重跑。這是本地並發操作衝突，非已證明SEO產品缺陷。
- Signup新增第四寬度後，各寬度UI／提交通過，最後總數斷言仍期望舊6件，實得8件。已同步既有期望ST序列／兩intent／24jobs及輸出文字，再跑完整腳本；沒有改Signup業務。
- programmatic webpack dev harness在活動路由持續`__webpack_modules__[moduleId] is not a function`，乾淨cache亦重現。只讀原活動頁／registry、保留兩次失敗log與JSON，未改活動runtime或換依賴；production build與CLI Turbopack SEO通過。此dev harness問題保留需另查，不宣稱唯一根因已證實或全部dev回歸PASS。
- production頁面與analytics兩套都使用loopback3101，首次同時啟動analytics因EADDRINUSE在測試前停止；改為序列執行，不改port／production配置。
- production未知活動案例回預期404且browser斷言通過，但Next server印出`Internal: NoFallbackError`；保留診斷，不宣稱server log全無錯誤，不在本票重構活動路由。production頁面全通過與dev webpack失敗分開呈現。

production頁面驗收只在ignored `backups/issue67-production-pages.config.ts`複用現有設定，未提交新config／加CI gate。可重現內容如下；先完成上述production build，與analytics**序列**執行：

```ts
import config from "../playwright.precutover.config";
export default {
  ...config,
  testDir: "../tests/precutover",
  globalSetup: "../tests/consult-analytics/global-setup.ts",
  outputDir: "./issue67-production-pages/results",
  reporter: [["list"], ["json", { outputFile: "backups/issue67-production-pages/results.json" }]],
  use: { ...config.use, baseURL: "http://127.0.0.1:3101" },
};
```

執行：`npx.cmd playwright test --config backups/issue67-production-pages.config.ts --project=chromium tests/precutover/pages.spec.ts --grep 'renders cleanly|homepage internal|slash redirects|unknown event'`，process環境有`PRECUTOVER_FULL_MATRIX=1`及本地marker。沿用全browser網路攔截與既有production setup（GAS endpoint強制空）；只有staging專用「events metadata, local staging sitemap…」案例不在此production命令內，其production對應策略已由SEO檢查通過。不能把dev失敗悄悄改成skip。

## GAS 最終封存核對

本輪對實際本機檔案執行`Get-Item`與`Get-FileHash -Algorithm SHA256`，不是沿用舊文件值：

| 路徑 | 實際bytes | 實際SHA-256 | 判定 |
| --- | ---: | --- | --- |
| `backups/issue80-gas/GAS.issue80.latest-candidate.gs.txt` | 197223 | `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be` | 與指定完全相符；本輪測試GAS_MODIFIED_PATH明確指此檔 |

`git check-ignore`確認仍被backups規則忽略；完整私人GAS、diff與manifest均未stage。#62／#63／#67／#78／#79舊封存只作歷史比較，未覆蓋，也不是發布候選。公開helper不是可獨立替代完整專案的腳本。此Hash證明本地單檔，沒有取得線上完整專案／manifest／Head／Web App匯出，不能說已逐byte核對線上版本。

時間trigger執行**Head**；Web App執行**版本化Deployment**。只切Web App不能回復Head，編輯並儲存Head就可能影響trigger；安裝與回復必須按S06/S09/A03協調properties／Queue／正在執行工作，不在本輪開線上編輯器或執行E2E helper。

## 最終版本與Hash清冊

| 項目 | 本輪確認值／語意 |
| --- | --- |
| origin/develop／本輪基底 | `4f80225279af0896d8ecf10db595e9780f4776c1`；本PR合併後的最終develop SHA須S01重新記，不預造 |
| PR89已審候選／merge | `937ff207566351e3f52b8a7debd1140c34626401`／`4f80225279af0896d8ecf10db595e9780f4776c1` |
| 本PR head | 以Draft PR的精確headRefOid及git commit為準；文件不自引用自己的commit Hash |
| 正式main／Worker／Router active／GAS Head／Web App版本 | 本輪未查／未發布，全部NOT RUN；歷史baseline不充當當下實值。S05/S09/S11填受限紀錄 |
| Node／npm／Wrangler | v24.13.1／11.18.0／4.171.0；CI Node22沿用，不升級 |
| Next／React／OpenNext | 16.2.10／19.1.0／1.20.1（lockfile及安裝包） |
| package-lock.json | LF正規化UTF-8 **422609 bytes**，SHA-256 `1c5cc6b1febb54ecee781f1a688ddf697de750be9225e5c8b0b9add8632fbea8`；非Windows原始CRLF Hash，未改lockfile |
| policy／consent／wire | agreement-reference.v2.1／free-assessment-consent.v2／free-assessment.v1；公開正文實際revision／生效日待Alex核實 |
| 兩marker／GAS property目標 | NEXT_PUBLIC_ATTRIBUTION_RELEASE、Signup runtime ATTRIBUTION_RELEASE及CONSULT_APPROVED_POLICY_VERSION均為agreement-reference.v2.1；正式值未設／未讀 |

SQL Hash重新從實際檔案按UTF-8 CRLF→LF計算，與production migrationHashes同法：

| migration唯一原檔 | LF bytes | SHA-256 |
| --- | ---: | --- |
| 0001_create_application_tables.sql | 3087 | `486397484adbc540fcdaba35737652f19e4c6c4245c49116c0633b597801bdac` |
| 0002_add_application_reference_codes.sql | 1092 | `dae062ff8b0893e8e6a41bba3d8324fb8c7bfc1fe698e04a0f0c9c99053bfdab` |
| 0003_add_submission_attribution.sql | 665 | `843b16f5e5cfd0052ee54f034122ef2ca04748e5c4b25825abd60323e2148bea` |
| 0004_add_attribution_history.sql | 791 | `0a3bc35a15f52958e7ab1f447039dad1a635bdadaa5a21a60b301bf2bfb4f4da` |

0003／0004 SQL逐條內容直接review原檔，未改。沒有遠端migration、真applied_at或新baseline；新set在舊baseline仍fail closed。舊vinext精確main `8b47338f89834805d2197f1cf3607c49f10b6c71`與PR83 `f30f8b3`的舊API／Queue／rollback相容，沿用[#84既有33檔／35檔harness證據](production-infrastructure-84-validation.md)，未因本輪純測試／文件再重跑兩套無變更歷史原碼。當下active身份仍需S05核對。

最終本地WP啟用候選（同production vars／marker，本輪重建後更新）：

| artifact | bytes | SHA-256 |
| --- | ---: | --- |
| attribution-entry.js | 203499 | `d58e0d926f90e283ae6895a1745f64ab5239e11447fb283785ce46729c9088f3` |
| attribution-entry.css | 4235 | `5e9c19d3f29af7d20226bda2e06a45e0595153fbeb76e916a3dc955e8adf6008` |
| google-measurement.html | 267 | `7c875a198c8c973007e17d39cb4ee6974f67be16666d0d68f42e0c440c844b1c` |
| manifest.json | 603 | `c9bf79f12ed1aa62f20430b7a15ee6dc9758cd5828a1d98e075655066239a1c0` |

本機重建Hash不是正式發布artifact Hash；未來精確main Linux production build的manifest及實際served bytes需S13重新核對。不得拿#79／#80／#84舊JS Hash或本輪測試未帶GA4 ID產物當正式安裝值。完整私人GAS始終不進artifact。

## 沿用證據與未執行範圍

- [舊#67](free-assessment-67-local-acceptance.md)：Firefox／WebKit代表性問卷14、退訂三引擎21等歷史證據仍有效於其具體版本／範圍，不是本輪重跑；舊Q2驗收已被單一多選取代。PR77單筆GAS人工PASS不外推。
- [#84](production-infrastructure-84-validation.md)：既有production OpenNext build／packaging／Wrangler dry-run／assets audit與舊Backend相容證據沿用；本輪未改其程式／設定／依賴，不無意義重建整套Cloudflare封裝。原assets碰撞盤點仍UNVERIFIED，不宣稱完整WP媒體皆已查。
- 人工視覺只檢視本輪1024px Signup多選截圖，未見可見區域橫溢／文字碰撞；不能外推所有頁面／所有捲動位置。其他browser結果為自動化斷言，真圖片／IME／螢幕閱讀器／Safari／LINE／真手機仍M09。
- `npm run lint`仍是既有無效`next lint`，未跑／未修。保留Next LCP loading建議、Node MODULE_TYPELESS／punycode等既有warning，未擴成效能／依賴清理。
- 未正式部署、未遠端migration、未查即時CF active／Token／Google設定、未操作GAS／WP／GA4／Ads／Notion／客戶資料，未送真轉換。正式驗收狀態全部依[M矩陣](release-67-manual-acceptance.md)保留NOT RUN。
