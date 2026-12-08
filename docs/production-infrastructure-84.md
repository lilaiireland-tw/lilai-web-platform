# #84：發布候選與 #67 操作交接

> Issue #106 candidate supersedes the iframe runtime and its HTML asset contract.
> Use [the #106 architecture, blockers and acceptance runbook](google-tag-106.md).
> Current shared-entry builds contain JS/CSS/manifest only; old frame hashes below
> are historical rollback evidence, not required new-build assets. No release is
> approved until the #106 privacy and real Google acceptance gates pass.

本票只修發布工具、診斷與設定傳遞；沒有正式部署、遠端 migration、Google／WP／GAS 操作或 Support 開單。基底為 PR88 合併後 develop `75a6f3b544a22b664d02e8bac31fdf42c9253871`。本地及 CI PASS 不能證明 Cloudflare persistent 10013 已解除；只有 #67 人工核准後正式切流與 post-deploy smoke 才能確認。

## 已重新核對的失敗證據

| UTC 日期／GitHub run | SHA／結果 |
| --- | --- |
| [2026-11-18／44405840222](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/44405840222) | `e3c58f9217ab4216e1f1cbe9c9ac9d1030b6f852`；成功 |
| [2026-11-24／45310663833](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/45310663833) | `32e962917a20145d63dc4cf07edbc572f7d2a33d`；Validate／Preflight PASS，Platform FAIL，Backend／Verify skipped |
| [2026-12-05／47526664534](https://github.com/lilaiireland-tw/lilai-web-platform/actions/runs/47526664534) | 同一失敗 SHA／同階段；13:46:59Z code 10013 |

三次使用 Wrangler **4.148.0**。兩次失敗在 POST `assets-upload-session`，未成功建立／啟用新版本。當時 HTTP status、CF-Ray、CF-Auditlog-ID、Retry-After **unavailable**；10013 不等於已證實 HTTP 500。11/24 與 12/05 的 Validate／Preflight 通過不證明 Token 有完整寫權，也不證明 Cloudflare Assets backend 正常。

已讀取私人 Temp `lilai-production-diagnostic-20261205/diagnosis-report.txt` 與 `assets-comparison.json`，檔案仍存在，不提交原報告或完整 manifest。該報告從兩個精確 SHA 本地重建：432／480 manifest files、36,922,480／50,296,886 asset bytes、61,757／67,833 session body bytes，最大檔皆 7,361,898 bytes。重建 manifest SHA-256 分別 `3c1b54f15c5b4b2b7066375f098e585a22cda112d65f461fce1ae0927fb6b841`／`99be5871311600aa3d4c7ef2ca3843a440821e96e7794e79f283151e60d2fc91`。這是 Windows／Node 24 重建，**不是歷史 Linux CI payload**；當時 CI 的 Read 475／532 包含遞迴目錄，不是 manifest 數。

既有 deploy／versions upload 在此階段使用相同 manifest session API/body；不能由命令改名判斷唯一根因。Cloudflare／目標 Worker Assets backend 是調查方向，Token policy／entitlement 仍待 Alex 核對；沒有證實唯一根因。

## 精確工具與最小診斷

- Wrangler `4.148.0` → **`4.171.0`**，package.json 與 lockfile 精確一致。Next `16.2.10`、OpenNext `1.20.1`、React `19.1.0` 保持原鎖版。只更新 Wrangler 必需的傳遞依賴；包含新的 workerd／Miniflare、hash-wasm、esbuild，不能把工具鏈變化當作業務功能變更。
- 4.171.0 要求 Node ≥22.12.0；既有 Actions `setup-node` 22 符合，目前本地 Node 24.13.1／npm 11.18.0。OpenNext 的 Windows warning 保留，Linux CI 是另一組必要證據。
- 已檢查安裝的 `wrangler-dist/cli.js`：`version-upload`、schema `version:1`、`worker_name`、`version_id` 與現有 `uploadedVersion()` 相容；仍須唯一 version、正確 Worker／UUID，再核對 CF version annotation 中精確 commit/run/attempt，才能 activation。
- 保留 `versions upload → version/commit 驗證 → activation → binding/public smoke → verified pair`；main SHA、reviewers、原 CI／Preflight／D1／Queue／Cron／Route／binding／baseline／paired rollback 不變。沒有外層 retry、直接 deploy 或新 CI gate。
- 4.156.1 的 [有限 session retry 修正](https://github.com/cloudflare/workers-sdk/pull/16562) 已包含在新版本，但不能保證修好 persistent 10013。候選沒有新增 retry。

`lib.mjs` 僅對 versions upload 啟用預載 `upload-observer.mjs`：精確匹配 API origin、POST、該 Worker 的 session pathname；只讀 response status／allowlist headers，不讀 request headers/body 或 response body。安裝的 Undici 真實 response event 已以 loopback transport 測試；不送 Cloudflare。

upload 子程序設定 `WRANGLER_LOG=error`、`WRANGLER_LOG_SANITIZE=true`、`WRANGLER_WRITE_LOGS=false`、metrics=false。stdout/stderr 只暫存於 bounded pipe，**不回印、不存原始 debug log**；只抽取數字 `[code: N]`，其餘丟棄。原 structured version output 仍供嚴格驗證，不上傳 ndjson。結果只保留 `*-upload-diagnostic.json` 至既有 production-results：UTC、HTTP status、Cloudflare code、CF-Ray、CF-Auditlog-ID、Retry-After、工具版本、manifest 數／bytes。Header 必須符合限定格式，缺失／異常值為 `unavailable`；每次 Wrangler 內建嘗試各有一筆 metadata。

限制：response hook 未發生、接點改變、header 非預期格式時均標 `unavailable`，不改變請求或成功判斷。manifestFiles／manifestBytes 明確為 **unavailable**：headers-only 接點不能安全取得實際 manifest，不能用遍歷目錄數或 bundle bytes 冒充；既有本地 Assets audit 另提供 inventory。此限制不授權擷取／公開原始 body 或 debug log。非 session 的 upload 錯誤只剩安全錯誤碼／失敗狀態，需要人工受限調查。

## D1：獨立核准操作手冊（本票不執行）

最終 SQL 的唯一來源為 [0003](../migrations/signup/0003_add_submission_attribution.sql) 與 [0004](../migrations/signup/0004_add_attribution_history.sql)，沒有改動。Hash 按 UTF-8、CRLF→LF，與 `migrationHashes()` 相同：

| SQL | LF bytes | SHA-256 |
| --- | --- | --- |
| 0003_add_submission_attribution.sql | 665 | `843b16f5e5cfd0052ee54f034122ef2ca04748e5c4b25825abd60323e2148bea` |
| 0004_add_attribution_history.sql | 791 | `0a3bc35a15f52958e7ab1f447039dad1a635bdadaa5a21a60b301bf2bfb4f4da` |

0003 添加六個 nullable 欄；0004 添加 `attribution_history_json` nullable，保留 JSON、32 touches、12KiB、version／truncated／consent CHECK。沒有回填、UPDATE、DROP 或新 DB。舊歷史保持未知 null，新 Backend 必須兩檔皆存在。

預期狀態：before 是經當下唯讀證據核實的 0001／0002 history 與舊 schema（若已部分套用，立即停止改走差異審核，不能強套這個假設）；after 保留全部舊 history／row／job，加 0003 六欄＋0004 JSON 欄，新欄歷史 null，兩筆新 history 的 id／name／**實際 applied_at** 取自 D1，不由人預填。各舊值、constraints、indexes、FK、jobs／Queue semantics 不改。

1. **Identity**：Alex 用既有受限 Dashboard／唯讀權限比對 production config、DB binding、account、database name／UUID／環境與真正 active Backend。公開文件不複製資源 ID；私人操作清冊保留實值、UTC、操作者。任何 identity 不符即停，不用名稱近似比對。
2. **Before evidence**：核對 `SELECT id,name,applied_at FROM d1_migrations ORDER BY id`、`PRAGMA table_info(applications)`、sqlite_master 中 applications／integration_jobs 的完整 SQL、indexes／FK、所有 migration LF hashes，與既有正式基準及 #79 SQL 逐項比對。核對原 0001／0002 未改，不能只看欄名忽略 CHECK／default／index drift。記總筆數及不含個資的核對摘要，受限備份保存實際 history/schema。新增／漏檔、Hash 不符、重複／意外 history、未知 schema 一律拒絕。
3. **Backup／recovery**：在核准維護窗口協調收件與在途 Queue，保護不確定 ACK。保存受限 D1 SQL export、SHA、UTC、schema／history；核對實際可用 Time Travel bookmark、期限與權限。以受限本地副本驗證 export 可讀／可還原、row counts／FK／history，不為驗證新建遠端 DB。記備份後新資料的保留／對帳方案。不能只假設備份命令成功即有可用回復。
4. **相容性簽核**：重跑下方 matrix，唯讀確認當前 active version 確實對應所測原碼；不明 owner／commit 就停。取得舊／新 Backend、Queue、混合版本及 rollback 的核准證據，不能拿 SSR stub 當完整舊網站驗收。
5. **確認前後狀態**：Alex／第二位審核者核對精確 pending set 只有 0003、0004、預期欄／CHECK／history 差異與上述兩 Hash，記維護窗口、操作者、停止條件與獨立批准。不能讓 apply 自動吃入未審核其他 SQL。
6. **另獲批准才執行**：下列僅是核准後的命令範本，**本票沒有執行**。使用既有 config 與 DB，互動確認精確兩檔，不加 force、不在無人 CI 執行；任何異常立即停止。

   ```text
   npx wrangler d1 migrations list DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote
   npx wrangler d1 export <核實的現有DB名稱> --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --output <受限的新備份路徑>
   npx wrangler d1 time-travel info DB --config cloudflare/signup-backend/wrangler.jsonc --env production --json
   # 僅在上述核准與備份驗證全部完成後：
   npx wrangler d1 migrations apply DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote
   ```

7. **After evidence**：重新讀真實 history／applied_at、table_info、完整 schema SQL／CHECK／indexes／FK、row counts／歷史 null、舊 writer／Queue 相容。Hash 再核對。不得 INSERT／UPDATE migration history 來湊通過。單檔失敗可能保留前一檔成功結果：查現況、history、欄位與備份，不盲重跑／刪 history／重建 table。
8. **重新核准 baseline**：現有 `assertMigrations()` 精確比較真實 history（含 applied_at）與完整 hashes，因此目前仍拒絕新 set。由後續另行審核的最小 baseline 更新記錄實際 applied_at、新 hash set、schema evidence 及批准參照；原基準不在本票偽改。保留所有原安全斷言，不能把新欄任意忽略、允許 prefix、動態接受當下 history 或設跳過旗標。既有程式 gate 驗 history/hash/identity，**不會自行比較任意遠端 DDL**；步驟2／7的 schema drift 人工核對是必要前提，不能稱全自動 drift 掃描。
9. **原發布 gate 後才版本發布**：以經審查的最終 main SHA／三組 CI／reviewers／compatibility_approved 重新 Preflight，重新確認實際 Worker pair／Router／綁定。#67 統一核准發布；migration 批准不是 deploy 批准。

回復優先保留 additive schema，回復已驗證舊／新 Worker pair；**Worker rollback 不回滾 D1 schema**。DB restore 另行批准，先隔離停止發送／sync、保留新收件與jobs／未知ACK，再疊加最新 withdrawal／suppression、刪除／更正處置及 raw ID 到期，驗證原 gate／舊 link 後才恢復必要資料。不得用舊備份復活退訂、已刪資料或過期 raw Click ID；不能重播已完成 Queue／清 checkpoint。無安全回復方案就保持停收與人工對帳。

依據：[D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)、[Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)、4.171.0 本地 `d1 migrations apply/export/time-travel info --help`。沒有建立新備份服務、排程或 CI gate。

## Release markers：Alex 設定清單

下列目標值已核准，但**實際政策正文／生效日／處理依據／第三方與跨境證據、#67驗收未齊不得正式啟用**。目前沒有修改任何遠端值。

| 設定與位置 | 目標與安全核對 |
| --- | --- |
| GitHub Repository Actions Variable `NEXT_PUBLIC_ATTRIBUTION_RELEASE`；production Environment 如有同名值亦須核對，環境值優先 | `agreement-reference.v2.1`。本票明確注入既有 production validation 及 Production Deploy job env；Variable 不會自動變成 build env。核對 repo／environment 同值、沒有較高優先層覆蓋；僅值與版本可公開，無秘密 |
| Platform／Next／OpenNext build | `cloudflare-production.ts` 的 commandEnv 沿用 marker，既有 production config vars 提供正式 hostname／GA4 ID。Next 將 NEXT_PUBLIC marker 編入 browser 與 Proxy 使用的共用 policy；不能在發布後只改 Dashboard 來修舊 bundle，須核准重建 |
| WordPress 共用 entry build | 同一 production build 最後以**同一 commandEnv**執行既有 entry builder，包含現有 GA4 ID。`.next/attribution-entry/manifest.json` 記 release、JS/CSS/frame bytes/hash，既有 production-results 保存；不是自動安裝 WP。下載後核對 hash與served內容、`/assets/google-measurement.html` 同源正確、單一 sender／CSP，按 [接入手冊](attribution-78-entry-integration.md) 由 Alex 安裝 |
| Existing Signup Backend production runtime ATTRIBUTION_RELEASE | Reuse the approved NEXT_PUBLIC_ATTRIBUTION_RELEASE value from the existing Production Deploy job. Wrangler 4.171.0 versions upload supports --var KEY:VALUE; the existing candidate upload passes --var ATTRIBUTION_RELEASE:<marker>, overriding an inherited same-name value while keeping other vars. Existing CI validation, Preflight and every upload entry reject a missing or wrong value. The candidate API response must contain exactly one plain_text binding with the exact approved value before activation. No secret command or extra deployment. |
| GAS Script Properties `CONSULT_APPROVED_POLICY_VERSION` | `agreement-reference.v2.1`，僅 Alex 在批准窗口設定。舊 v1 相容另外核對 `CONSULT_LEGACY_APPROVED_POLICY_VERSION=agreement-reference.v1` 及可追溯 `CONSULT_LEGACY_POLICY_EVIDENCE`；沒有證據不推定已核准，不能復活退訂 |
| Platform runtime secrets | `CONSULT_GAS_ENDPOINT`、`CONSULT_GAS_CREDENTIAL`、`CONSULT_UNSUBSCRIBE_SECRET`，與GAS／退訂工具配對；endpoint／值只存私人清冊。只核對key存在、目標配對及批准的最小測試，不輸出secret。不要設到Router或當public build var |
| Google 既有設定 | GA4 14月／reset off；既有 Ads actions 支援的90天／Primary去重／auto-tagging；按 [#80](google-basic-consent-80.md) 由Alex核對真實設定與證據，不以180天內部歷史冒充Google官方歸因 |

缺 marker 仍 fail-closed；不要在本票直接把精確值硬寫進正式 config。Cookie v2、180天逐touch歷史、raw 90天、Basic Mode與拒絕仍可正常必要收件均沿用 #79／#80，沒有改業務功能。enabled／disabled 本地 bundle及marker驗證見 [驗證紀錄](production-infrastructure-84-validation.md)。

## Token／active versions 人工核對

Alex 在 Cloudflare Dashboard 正確 account，以現有 Token policy 介面核對：目標 account／既有 Worker scope、Worker Scripts 必要 Write（舊 Edit 命名核實）、有效期／not-before、IP allowlist是否涵蓋實際 runner出口；保留原Preflight需要的讀取權限。不得擴至 Admin、DNS／Routes寫權、輪替secret或改帳戶設定。`active`／read成功不能證明write scope。GitHub **production Environment Secret `CLOUDFLARE_API_TOKEN`** 是既有deploy使用來源；不要回傳其值，也不要因同名repository secret存在就假設取用正確。

透過既有唯讀部署介面，逐一記錄 Platform／Signup Backend／Router 的實際 active version、百分比、annotations／commit、UTC，確定單一100%且與所測原碼相符。歷史 baseline 僅作對照：Platform `81dfa3b4-…`、Backend `02a78b7f-…`、Router `88455f24-…`（完整實值沿用既有私人／baseline檔），**不是本票即時線上查詢結果**。任何 drift、split deployment、未知owner或Token policy不明均停止。由#67正式窗口重跑既有Preflight，不在此票測寫權或POST session。

## persistent 10013：停止及 Support 模板

下一次**另經批准的**正式嘗試若內建有限retry後仍10013，立即停止該run，不activation、不接續Backend、不再次dispatch、不改回deploy、不刪Worker／清Assets／改路由。若Platform已activation但後續失敗，核對before/verified證據後另批准成對rollback；失敗不代表自動rollback。

交給Alex的受限Support報告（本票不送出）：

```text
Subject: Persistent Workers Static Assets assets-upload-session error 10013
Account / existing Worker: [Alex 私下填實際值，公開版去識別]
First successful run: 44405840222 / 2026-11-18 / Wrangler 4.148.0
Failed runs: 45310663833, 47526664534 / same commit 32e962917a20145d63dc4cf07edbc572f7d2a33d
Latest approved attempt: [run, exact SHA, UTC, OS, Node, Wrangler 4.171.0]
Endpoint: POST /accounts/{redacted}/workers/scripts/{redacted}/assets-upload-session
HTTP status / CF error code / CF-Ray / CF-Auditlog-ID / Retry-After: [safe diagnostic; unavailable if absent]
Manifest file count / bytes: [actual verified evidence or unavailable; local inventory separately labelled]
Validate / Preflight: [actual result]
Version / activation: [actual evidence; no new activation if session failed]
Historical baseline vs actual active versions: [private evidence with UTC]
Scope / expiry / IP policy reviewed by account owner: [result, no token]
Request: investigate target Worker Assets backend/namespace health, session registration failure and account entitlement.
Unknowns: historical HTTP status and correlation IDs unavailable; no unique root cause proven.
Attachments: allowlist metadata only; no token, Authorization, JWT, Cookie, request body, raw debug log, customer data or Worker source bundle.
```

## #67 統一發布交接

- [ ] Alex／Arsha核准真實政策V2.1、版本／生效日／事實證據；#68報表／#69保存、權利與suppression操作責任就緒。
- [ ] 核對最終GAS私人候選 **197223 bytes**，SHA-256 `b05778b018ded1dbb0f5fb3c4802c33fb0d20e62d18303f6ecc66608248e13be`；本票唯讀未改。保留全部舊封存。時間trigger使用**Head**，Web App使用deployment version：Alex必須協調同一窗口的Head、Web App Deployment、Script Properties、舊新Backend／Queue；不能以只切Web App就認為Head沒變。
- [ ] 私人盤點所有舊WP／GAS endpoint、credential、已開表單、Queue／greeting／未知ACK，依 [#67既有切換方案](free-assessment-67-integration.md#10-正式切換及回復方案只寫方案未啟動) 協調停收／必要服務與對帳，封存可繞過credential的舊入口。不盲重跑。
- [ ] 上述D1操作**另批准**，實際history/schema/backup相容後，再審核最小baseline evidence更新；本票未修改baseline，未套migration。
- [ ] 完成Token／實際active versions／原碼身份／Router／Bindings／Queue／Cron／D1核對；最終main及三組CI正確，reviewers與compatibility批准均保留。
- [ ] On the same approved candidate build, verify the Platform public marker, the WP three-file manifest/hash, Signup runtime marker, and GAS property. Confirm there are no null/TODO/missing values. The effective production Environment value must be NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1; resolve any conflicting repository-level value and verify the candidate API reports exactly one plain_text ATTRIBUTION_RELEASE with that value.
- [ ] GAS安全版本／credential／endpoint先在停收窗口配對，避免新Frontend先接舊GAS；WP bundle與最終Platform／Signup owner同步。沿用Platform→probe→Backend→verify次序，不改Router或發布架構。
- [ ] 另外批准後才發布及最少真實smoke，保留拒絕正常收件、四opt-in、退訂、逐筆ACK／報告、Basic Mode／Google設定；375/768/1024/1440、overflow、focus-visible、console/hydration、Safari／LINE實機與WP跨頁由#67驗收。
- [ ] 失敗依停止條件／受限Support模板與paired rollback，GAS/credential/marker/WP另協調，不回復無保護舊入口或D1 schema；最新suppression／刪除／raw到期不得被備份復活。

完整依賴交接：[#79](submission-attribution-79.md)、[#80](google-basic-consent-80.md)、[#68](marketing-crm-68.md)、[#69](data-retention-rights-69.md)、[#67本地驗收](free-assessment-67-local-acceptance.md)。舊文件中90天browser／單一last／政策選項待定以最新V2.1／180天／三種歸因定案為準；未完成的真實證據仍保持未驗收。
