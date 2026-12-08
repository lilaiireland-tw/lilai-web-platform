# #67 正式發布與協調回復手冊（未執行）

> Latest #106 operating decision: Google scope v3 requires renewed consent and
> reviewed `NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=google.v3` in addition to the
> unchanged CRM v2.1 marker. See [the policy/migration review packet](google-consent-v3-review.md).
> Earlier v2/iframe/off-by-default feature instructions below are historical and
> do not authorize the expanded Google purposes. Do not deploy from them alone.

> Issue #106 candidate supersedes the iframe runtime and its HTML asset contract.
> Use [the #106 architecture, blockers and acceptance runbook](google-tag-106.md).
> Current shared-entry builds contain JS/CSS/manifest only; old frame hashes below
> are historical rollback evidence, not required new-build assets. No release is
> approved until the #106 privacy and real Google acceptance gates pass.

2026-12-07 Phase B 補充：實際盤點、精確唯讀命令、Router／secrets／baseline 缺口及**單一發布順序**以 [Phase B 操作準備](release-67-phase-b.md) 為準。本文件保留原 S／A 操作卡供對照；不得略過 Phase B 的停收決策與 candidate secrets 停止點直接執行 S09–S12。

本手冊沿用 [#84](production-infrastructure-84.md) 及 [既有雙Worker發布器](unified-production-release.md)。最新定案與 [#67需求矩陣](release-67-final-acceptance.md) 優先於舊文件：不要求重建整套隔離Google資源；沿用現有資源的受控測試仍須Alex逐階段批准，確認測試收件者及副作用。本輪沒有任何正式資源操作，也沒有可無條件執行所有步驟的腳本。

## 操作紀錄及維護窗口

Alex在既有受限本地紀錄填寫：releaseRef、最終develop SHA、main SHA、CI run、核准者／時間／範圍、UTC與Asia/Taipei開始／最晚結束、go/no-go時點、操作者與代理、監看者、測試收件者、停止收件方法、必要服務接管與未知ACK對帳方法、各階段回復決策人。**尚未指定實際日期／時段，屬執行前停止點**，不得用本文件日期當維護日期。

同一窗口依序：停收與在途工作核對 → D1獨立核准操作及真baseline審核（可在更早獨立窗口完成）→ 安全GAS Head／properties／Web App配對 → 最終main／CI確認 → Platform → Binding Probe → Signup Backend → Verify → WP最終bundle同步 → 核准受控真收件 → 人工放行。每一階段要有預留回復時間；到go/no-go時點尚未完成就停，不以延長窗口掩蓋未知狀態。

所有私人值只留受限紀錄：實際account／DB／Worker版本／project／deployment／resource ID、endpoint、secret、token scope截圖、測試收件／submission／PDF私人連結、客戶資料。公開PR只留SHA、非敏感Hash、去識別結果與證據參照。不要把本機原始log或私人GAS上傳artifact。

GitHub marker需設Repository Actions Variable，因`production-private-deploy.yml`驗證job未掛production Environment，不能只在Environment設值。正式deploy job才受production Environment保護；如該層同名variable存在，須與repository同值並核對有效優先層。marker是公開版本字串，不是secret。

S12可以是**另經批准的受控切換／測試窗口**，用來取得M01–M10尚缺的真證據；不等於S15公開放行。B3未驗前只能進已批准且停收的受控測試，不能讓一般流量先收件再補驗。

**S06目前不可直接執行**：原碼搜尋沒有可據此使用的maintenance toggle；也未取得真實trigger清冊。Alex須補上既有維護介面的精確位置／操作、對已開舊表單的保護、每個trigger暫停與恢復方法，並驗證後附在私人操作卡；若現有方法不能安全停收，另審最小方案後再排窗口。本票不杜撰WAF規則／維護開關或新增gate。尤其舊`no-cors`表單可能把HTTP拒絕當resolve，只封舊exec不等於已避免假成功；需核對實際仍服務的前端版本並受控處理。Apps Script沒有可由本文假定的通用「暫停全部trigger」按鈕，不批量刪trigger或重建one-off greeting來湊靜止狀態。

## 逐步操作卡

下表每列均有前條件、具體操作、預期與驗證、停止與回復，以及Alex批准範圍；「另批」表示本輪授權不涵蓋。各遠端命令僅供未來批准後逐條使用。

| 步驟／執行前條件 | 具體指令或介面操作 | 預期結果／驗證方式 | 停止條件 | 回復方式 | Alex核准 |
| --- | --- | --- | --- | --- | --- |
| S01 規格／本地候選已審核 | Review本Draft PR與R01–R27、M01–M10；`gh pr view <本PR> --json headRefOid,statusCheckRollup`；由有權者合入develop後`git fetch origin`、`git rev-parse origin/develop` | 私人清冊固定最終develop SHA及三組CI；本文件起點SHA不可冒充合併後最終SHA | CI未完、混入未驗改動、任何blocker無處置 | 不發布；新候選只補受影響測試 | 本PR審核；合併由人工 |
| S02 實際政策與權限事實齊備 | WP既有/agreement/編輯介面依[精確更新稿](privacy-v2.1-release-copy.md)核對V2.1正文／實際生效日；核實控制者、必要服務／選填自述／內部分析適用依據及衡量、權利窗口、第三方角色／合約／跨境、PDF持鏈風險、180／90天／12曆月 | 保存新舊revision、正文快照Hash、核准者；手機桌面可讀、權利窗口可收信；對應v2.1/v2，不推定舊v1 | 真實事實未填、保存起算仍最後互動、正文版本不同、窗口不可用 | 保留revision；若回舊文不足以支援新用途，停新追蹤／收件，不用舊政策合法化新用途 | 另批WP修改及收信測試 |
| S03 Google目的／測試隔離方案已審核 | GA4 Admin→Data settings→Data retention：14月、reset on new activity關閉；Ads→各現有Conversion action：逐一核對支援的90天click-through window／原label；Settings→Auto-tagging；核對native／GA4 import及account/campaign/custom goals的Primary／Secondary；僅25+8廣告群組、keyword／sitelink最終URL採核准的/ireland-25-plus-8及UTM | 依[#80](google-basic-consent-80.md)保存每項前後證據；不改view／engaged-view為90天；語校比較廣告不一律換URL | 不支援範圍未經Alex處置、重複Primary、測試會進真實Ads conversion | 不送轉換；保存原設定，回復亦另批且不擴大量測 | 另批每項Google設定 |
| S04 窗口／操作者／必要服務接管已批准 | CF Dashboard核對Token目標account／Worker Scripts Write（舊Edit命名）、expiry／not-before／runner出口IP；保留既有read scopes。核對GitHub Settings→Environments→production Required Reviewers、main-only branch policy、environment secret來源。**不顯示token值、不以POST試權** | Token policy而非active/read結果證明範圍；Wrangler精確4.171.0、Node≥22.12；不加Admin／DNS／Route寫權 | 目標、有效期、IP或reviewer不符 | 維持現行服務；不自行擴權／輪替secret | 另批遠端核對／必要設定 |
| S05 真實資源身份與Router相容已確認 | Dashboard唯讀逐一記Platform／Backend／Router active version、百分比、annotations／commit；與`cloudflare/production-baseline.json`及所測舊原碼比對；核對Routes／bindings／Queue／DLQ／Cron／rate limit／workers.dev。特別確認三條精確consult API經PLATFORM | 單一100%版本、來源可追溯，原Route table／WP fallback保留；歷史baseline只是比對，不是當日實值 | drift／split／未知owner；Router仍不認consult API；assets namespace未核 | 不啟用新表單；另提精確Router版本操作審核與rollback，不能靠Platform／Backend發布假設修好 | 另批唯讀；Router mutation另案批准 |
| S06 已停收，舊任務與未知ACK有清冊 | 用既有受控維護方式停止新表單提交／非必要聯繫；記每個GAS Queue／greeting／正在執行trigger及D1 jobs、pending／retry／DLQ；等待已開始工作結束，確認不再並發才改Head | 必要報告有接管；每個job為completed／pending／unknown且保留checkpoint；既有開頁明確失敗引導重開，未送填答請使用者保留 | 無可用停收方式、仍有舊Head執行、無法核對未知ACK／副作用 | 保持停收並人工對帳；不clear Queue／cache／attempts，不自動重送、不重放completed | 另批維護與暫停／恢復trigger方法；不得改Queue核心 |
| S07 D1身份與備份已核實，獨立migration批准 | 依下節D1卡逐條list／export／Time Travel、完整DDL與0001/0002 history比對、可恢復性驗證；精確pending只有0003/0004才apply | 舊資料／jobs／序號不變，新七欄nullable，完整history取真applied_at，CHECK／index／FK不漂移 | 任何identity／Hash／pending／DDL不符、備份不可讀／不可恢復、單檔部分成功 | 停並讀現況；優先保留additive schema＋相容舊Worker，不能DROP／刪history／偽造時間；DB restore另批 | **獨立migration批准**，非部署批准 |
| S08 S07實際結果已驗 | 建最小baseline evidence PR，記真history／applied_at／完整hash與schema證據，經develop審核；不得前綴匹配／動態接受當下history／skip gate | 原assertMigrations精確斷言仍在；更新後重新CI／Preflight；main release候選包含此批准結果 | 未審baseline、尚無真history、當下DDL未核 | 不dispatch發布；保留現狀，不還原DB只為湊gate | 另批baseline PR／人工merge |
| S09 S06無在途Head，完整私人GAS備份及安全回復版齊備 | Apps Script由Alex先備份全專案／manifest／scopes／libraries／timezone／Head及所有versioned Web App、owner／trigger inventory。實際本機Hash匹配後，在停收／執行已結束窗口一次套用最終候選；Script Properties安全配對credential、approved v2.1、僅有證據的legacy v1兩properties；Manage deployments建立／切至此已保存Head的版本化Web App | Head與Web App為同一審核原碼，完整專案差異已核；不公開舊無credential exec。時間trigger用Head，**只回Web App不會回Head** | 未知額外gs／manifest差異、舊執行未停、無安全rollback、properties／version未配對 | 在停收狀態回復安全Head及Web App版本、配對properties；先等舊執行結束。無gate舊原檔不能重新公開 | 另批Head／Deployment／Properties／trigger操作 |
| S10 S09安全GAS就緒，Platform尚停收 | 用既有secret管理介面在既有Platform安全配對`CONSULT_GAS_ENDPOINT`、`CONSULT_GAS_CREDENTIAL`、`CONSULT_UNSUBSCRIBE_SECRET`；記key存在／同值／target而非值。不要當public env，不設Router；注意secret put可能立即建立／部署版本，先核對既有版本化秘密操作方案 | 新前端永不接無保護舊GAS；unsubscribe key維持舊link相容；runtime必要secrets在同一候選 | 任一key不符、不同步activation、需輪替但無舊link方案、baseline因secret版本漂移 | 停收；依安全pair／properties紀錄協調回復並重新核對baseline；不盲改回公開舊入口 | 另批秘密設定與activation範圍；不輸出值 |
| S11 B1–B4均具可放行證據／受控測試批准，最終候選已固定 | GitHub Repository Settings→Secrets and variables→Actions→Variables設`NEXT_PUBLIC_ATTRIBUTION_RELEASE=agreement-reference.v2.1`，核對production environment同名值優先層一致；人工開develop→main最終PR，review後由人合併。`gh api repos/lilaiireland-tw/lilai-web-platform/git/ref/heads/main --jq .object.sha`，`gh run list --commit <精確mainSHA> --event push` | 保存精確main SHA及既有三組CI SUCCESS；Production validation／Signup backend的同SHA push run須能被既有ci gate找到；不拿PR89或develop CI替代 | main移動、任一CI缺／fail／pending、Required Reviewers／compatibility未簽 | 不部署；重新固定候選及受影響證據 | 人工main PR／merge及variable另批；Codex不merge |
| S12 S11 PASS，當下preflight及備份可用 | Actions→Production Deploy→main→mode **first-cutover**（目前尚無成功切流證據）→compatibility_approved=true僅在簽核後勾；人工production reviewer放行一次 | Validate→Preflight→保存before.json→Platform upload／commit驗證／activation→Binding Probe→Backend upload／runtime marker驗證／activation→Verify。詳原workflow；Router不在發布範圍 | 任一階段fail、10013、binding／version／marker不符、main在preflight前移動 | 停run，不dispatch重試；如未activation保留現行服務；部分activation按下方成對rollback。後段fail不自動回滾 | **正式部署獨立批准**；本輪禁止執行 |
| S13 同一S12精確build產物已取得、WP既有snippet已備份 | 從該次production-results下載WP entry JS／CSS／HTML／manifest，用SHA256核對；依[entry手冊](attribution-78-entry-integration.md)走既有WP資產機制。CSS head、JS module body end只一次；同源/assets/google-measurement.html不得落CMS／登入HTML。移除停用舊獨立CMP／GTM／Google sender，清核准快取 | served bytes與manifest一致、release v2.1、GA4 ID正確；公開文章／分類／landing皆涵蓋；一個UI／cookie writer，Basic denied先於Google | 不同build／Hash／owner、雙CMP／Google旁路、CSP／frame資產錯、WP內容或版型回歸 | 保持停新追蹤；回已審安全snippet與對應資產、denied defaults；不能回無條件Google tag | 另批WP安裝／移除／快取；不改WP架構 |
| S14 S12/13 verified，受控收件及流量排除已批准 | 逐項執行M01–M10，只用核准TEST收件者及最少合成案例。先攔截所有Google collection／conversion；真GA4需先測試data filter／Debug流量排除並核對效果；Ads保持攔截，若不能證明不污染就不送真conversion，另與Alex定可行驗收方式 | ID／UTC→Sheet/D1→Queue→報告／providers→相應事件逐筆對帳；Tag Assistant為另批觀測，不等於Google後台收到；無真客戶副作用 | 任何未知ACK、未授權跟進、真轉換污染可能、重寄／模板／ACL錯 | 停下一案例，對帳已發副作用；不能重寄湊PASS；套下方異常卡 | **真收件／Google觀測各自另批** |
| S15 所有必要M項人工簽核 | Alex／Arsha核對完整矩陣、版本／Hash／policy／secret pairing與rollback證據，批准恢復新提交及必要trigger；觀察原Queue／Cron／DLQ。保留production-verified及測試紀錄 | 先記正式上線，再以真收件／觀察結果記真實驗收完成；#67仍待全部核准才由人工結案 | 任一B未解、窗口超時、尚有未完成必要真驗收 | 維持停收／追蹤停止，或另批協調rollback；不提前宣稱release成功 | **最後公開放行批准**；不是PR合併即授權 |

## Google事件核對卡（S03／S14）

Google既有事件契約亦須逐一保持，不能因其他intent成功就觸發本列：

| 收件 | GA4成功事件／submission_id | Ads send_to／transaction_id |
| --- | --- | --- |
| 免費評估 | consult_submit_success／原submission UUID | AW-17610996814/Ynp6CPHkhe4cEM74yc1B／同UUID |
| 直接報名 | direct_application_submit／ACK的ST reference | AW-17610996814/MeKhCKz2-e0cEM74yc1B／direct_application:ST-reference |
| 選校諮詢 | consultation_request_submit／ACK的ST reference | AW-17610996814/b4bzCNrO-u0cEM74yc1B／consultation:ST-reference |

以上只在相應v2目的授權及真成功ACK後使用。Ads交易ID只協助**同一conversion action**去重，不會替native與GA4 import兩個Primary去重，也不替GAS提供持久冪等。正式Ads後台未必能逐筆列出transaction_id，不能要求從一般報表辨識客戶。

## D1 精確操作卡（S07的具體命令）

使用目標是既有production config的DB binding；實際database name／UUID／account只在私人清冊比對，不以相似名稱判定。0001／0002目前狀態只是歷史baseline，須重新查真history。SQL內容唯一來源為[0003](../migrations/signup/0003_add_submission_attribution.sql)、[0004](../migrations/signup/0004_add_attribution_history.sql)，LF bytes／Hash見[清冊](release-67-validation.md)。無新DB／無回填。

批准後逐條執行，任一失敗即停；**不要複製整段自動串跑**：

```text
npx wrangler d1 migrations list DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote
npx wrangler d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT id,name,applied_at FROM d1_migrations ORDER BY id"
npx wrangler d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "PRAGMA table_info(applications)"
npx wrangler d1 execute DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --command "SELECT type,name,tbl_name,sql FROM sqlite_master WHERE tbl_name IN ('applications','integration_jobs') ORDER BY type,name"
npx wrangler d1 export <私人清冊核實的既有DB名稱> --config cloudflare/signup-backend/wrangler.jsonc --env production --remote --output <受限的新備份路徑>
npx wrangler d1 time-travel info DB --config cloudflare/signup-backend/wrangler.jsonc --env production --json
```

另外唯讀核對FK／index完整DDL、row／jobs計數／序號；備份Hash、UTC、ACL與到期、Time Travel可用期限／權限／bookmark；在受限本地副本驗證可讀與還原後schema／history／row counts／FK，不建立遠端DB。保存備份後新收件的對帳與保留方案。上述結果全符合且Alex**獨立批准migration**才逐一確認pending精確兩檔，執行：

```text
npx wrangler d1 migrations apply DB --config cloudflare/signup-backend/wrangler.jsonc --env production --remote
```

預期0003追加六欄，0004追加history JSON欄；舊row七欄null、舊欄／jobs不變、新舊writer及Queue相容。重讀以上history／schema與CHECK／FK／index，記真applied_at及部分成功現況。若0003成功0004失敗，不猜測transaction範圍、不盲重套、不改history；先審實際狀態。S08另審baseline，不能預先在本輪更新。

## 協調回復與異常卡

| 異常／執行前條件 | 具體操作 | 預期及驗證 | 停止條件 | 回復限制 | Alex核准 |
| --- | --- | --- | --- | --- | --- |
| A01 assets-upload-session再出10013 | 停該次run；交[#84安全Support模板](production-infrastructure-84.md)與*-upload-diagnostic.json：UTC／code／HTTP status／allowlist headers／工具版本／實際manifest資訊或unavailable | 失敗前無新activation則原服務保留；核對當下active，不靠run紅綠推論 | 不知是否已activation、metadata缺失 | 不反覆dispatch、不改deploy、不清Assets／刪Worker／改Routes；Support開單另批，不貼raw logs／token／JWT／完整body | 另批Support及下一次嘗試 |
| A02 Platform已啟用／Backend未啟用或Verify失敗；before/verified仍可讀 | Actions→Production Rollback→main，source_run_id填失敗run，target=before；若選指定成功pair用該run target=verified；重新核對schema／Queue／secret／GAS相容與reviewer | 原workflow回legacy時Backend（含原資產）→Platform；整合版Platform→Backend；再核對active／smoke，成功才保存新verified | artifact過期／版本不可讀／任一gate drift／舊GAS或secret不相容 | 不單獨盲回一Worker，不假設自動rollback；先停收與非必要聯繫 | **獨立成對rollback批准** |
| A03 Head／Web App／Properties混版 | 保持停收、停止新的非必要trigger啟動並等待已開始執行結束；在既有Apps Script介面核對Head全專案、部署version與properties，回同一已審安全原碼pair | trigger從安全Head執行、Web App同版本；credential／policy／legacy證據配對，未知授權不跟進 | 無已驗安全版本、仍有執行、需重放不明任務 | 只回Web App不足；不公開無credential舊入口，不回復舊表抹除withdrawal，不改checkpoint／TTL | 另批GAS協調回復 |
| A04 D1 migration／資料異常需restore | 先隔離停止發送／sync，保留備份後新收件／jobs／未知ACK；在隔離副本套最新withdrawal／suppression／更正／刪除台帳、排除過期raw及已刪資料，再審必要子集恢復方案 | 真history／schema與gate相容，新資料可對帳，舊link／重填仍抑制 | 最新抑制／處置清冊不全、復原能力未知 | Worker rollback不是D1 rollback；優先保留additive schema，無直接DROP／全表覆寫／重設ST；Time Travel亦不能繞過新資料保護 | **獨立DB restore批准** |
| A05 WP／Policy／marker／secret回復 | 停新用途與必要時停收；回安全snippet／配對資產及經審政策用途，核對相應build marker及Signup runtime／GAS property；秘密配對由既有機制操作 | denied仍先行、無舊CMP／tag旁路、公開政策與實際用途一致 | 回舊政策無法支援現行資料用途、舊unsubscribe key不可用 | 不把停marker當作已收回Google資料；不任意輪替key令舊信失效；build marker變更需重建／原gate，不只Dashboard改值 | 各資源另批協調回復 |
| A06 timeout／重寄／未知ACK／已發信或Calendar錯誤 | 立即停該案例，按submissionId／ST／jobId、UTC及provider evidence人工對帳；查原Queue checkpoint與最新授權，不新增重送 | 保留已接收必要服務、記實際副作用與殘留；無效ACK不算成功 | 無法判定已寄／未寄／原執行仍在途 | 不以重寄或刪row／jobs／Queue消除證據；已寄附件不能遠端收回；現有Cache60秒／in-flight20秒不保證exactly-once | 另批逐筆補救，必要bug最小PR |

回復完仍需重新驗證必要服務、最新授權／退訂、原link與實際owner，不能只看HTTP200。資料恢復始終先疊加最新抑制／權利處置，不能復活退訂、已刪資料或過期raw ID。原安全gate無法通過時保持停止狀態，提出最小審核變更；不偽造baseline、不新增繞過旗標。
