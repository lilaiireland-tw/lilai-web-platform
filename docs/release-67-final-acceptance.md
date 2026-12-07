# #67 最終需求與版本驗收

PR90 已人工合併；後續 Phase B 的 GitHub／歷史部署證據、尚待批准的正式唯讀盤點與發布操作準備見 [Phase B](release-67-phase-b.md)。下列為 PR90 原驗收快照，不改寫成正式環境已通過。

盤點日期：2026-12-07。本輪只做本地驗收及正式操作準備；#67 保持 open，PR 使用 `Part of #67`。正式部署、遠端 migration、Google／GAS／WP／Notion／客戶資料操作均未授權、未執行。

## 版本及判定方式

已透過 GitHub 核對 [PR89](https://github.com/lilaiireland-tw/lilai-web-platform/pull/89)：head `937ff207566351e3f52b8a7debd1140c34626401`，2026-12-07T10:17:17Z 合併 develop，merge／本輪起點 `4f80225279af0896d8ecf10db595e9780f4776c1`。`git fetch origin` 後從 origin/develop 建立 `chore/issue-67-final-acceptance`。PR89 三組 check SUCCESS；staging deploy SKIPPED：這是驗證證據，沒有發布。當時 comments／reviews API 均空，不能把使用者回報的主要程式審核寫成 GitHub reviewer approval。

已讀取 #61–#69、#78、#79、#80、#81、#84 本文及留言。最新營運決策覆蓋歷史文件：單一選填 12 碼品牌多選，無新 Dcard Q2；四組獨立 contact／marketing opt-in；V2.1／Cookie v2；First／Last Tagged／History；每 touch 180 天、raw Click ID 90 天；首次相關收件起 12 曆月；Basic Consent Mode。舊 `dcardExposure` 僅歷史／wire 相容，新評估送 null。這些不是待選政策。

狀態分開登記：**開發完成**＝原碼已交付；**本地 PASS**＝指定候選在 loopback／stub 通過；**人工 PASS**＝具體人／版本／範圍證據；**正式上線**＝批准後切流成功；**真實驗收完成**＝實際收件與副作用有逐筆證據。後兩項本輪全部 NOT RUN。PR77 舊候選單筆 false/false Full Test 僅「Alex 回報人工 PASS」，不外推至最終 GAS 或其他組合。

本輪結果見 [測試與 Hash 清冊](release-67-validation.md)，後續逐步操作見 [發布及回復手冊](release-67-runbook.md)，人工簽核見 [真實環境矩陣](release-67-manual-acceptance.md)。歷史證據只引用，不改寫成當日重跑結果。

## Requirement Traceability Matrix

表中「現」指本輪重跑通過的套件，精確數字／命令以驗證紀錄為準；「既」指連結文件原有證據。M 編號對應人工矩陣，B 編號對應下方 blocker。程式路徑以 repository 根為基準。

| ID／原始需求 | Issue／PR | 實際原碼／單一來源 | 已有測試證據 | 最終本地判定 | 尚需人工設定 | 尚需真實環境驗收／阻礙 |
| --- | --- | --- | --- | --- | --- | --- |
| R01 五步；姓名／暱稱／Email 必填；IG／LINE／lifeChange／webinar 選填 | #61/#65，70/72/83 | `src/components/consult/ConsultationPage.tsx`、`consult-content.ts` | 既 #67 問卷與四寬度；現 consult browser／check-consult | 原契約保留；表單自動化結果見紀錄 | 實際政策連結／IME | M01；B2/B5 |
| R02 單一多選 12 碼、Dcard＋Google Ads＋LINE 社群、other 200 字、unknown 互斥、未答、返回 | #65/#78/#79，83/85 | `src/lib/discovery.ts`、兩表單、`scripts/gas/assessment-compat.js`、Signup repository | 現 attribution／discovery-gas／Signup／browser | 完整多選、legacy null 相容；無 Q2 | 真實 Sheet headers、D1 0003 | M01/M04；B1/B3 |
| R03 四 opt-in 同等完整結果／報告，來源不計分 | #62/#63/#66，73/75/76 | `src/lib/consult/assessment.ts`、GAS helper／私人候選 | 現 check-consult 32 組及 GAS 四授權回歸 | PASS（計算、stub 報告）；非實際 PDF | GAS policy registry／模板 | M02；B2/B3 |
| R04 同網域 proxy、固定 endpoint、server credential、安全 Google redirect | #64/#62，74/75 | `src/lib/consult/proxy.ts`、`src/app/api/consult/`、`cloudflare/production-routing-policy.ts` | 現 proxy／credential／workerd fixture | PASS；線上 Router 不在本地證據範圍 | endpoint／credential／精確路由身份 | M01/M08；B3/B4 |
| R05 真 ACK＋submissionId，HTTP錯誤／HTML／IN_FLIGHT／mismatch 不假成功 | #64，74/75 | `ack.ts`、`request.ts`、`submission.ts`、GAS doPost | 現 proxy／GAS／React analytics | PASS；ACK只代表接收，非寄信完成 | HTTPS／feedback cookie | M01；B3/B4 |
| R06 timeout／網路失敗／雙擊／短窗口人工重試同 ID，改答明確新 ID | #64/#79/#80，74/85/86 | 同上、兩表單 snapshot／Signup idempotency | 現 proxy／browser／Signup backend | PASS；不宣稱跨 TTL exactly-once | 未確認 ACK 對帳責任人 | M01/M04；B3 |
| R07 Hot／Warm／Nurture、25+8／一般、Queue／PDF／Email／Calendar／Slides／feedback | #62/#63/#66，75/76 | 私人 GAS、`assessment-compat.js`、`src/lib/consult/assessment.ts` | 既 PR77 單筆人工 PASS；現完整私人 GAS stub | 原核心未改，stub PASS；真模板 NOT RUN | Slides 固定 CTA／owner／實際帳號 | M02/M03；B3 |
| R08 contact 才 1–2 工作天，週五→週一／二；手動免費重播／諮詢人人可取 | #61/#66，70/73/75 | assessment CTA／GAS follow-up helpers／Email | 現 check-consult／GAS；既 #66 文案矩陣 | PASS（原碼／stub），無自動影片 | LINE 實際帳號／回信入口／模板 | M02/M03；B3 |
| R09 附件＋持鏈 PDF，單檔 VIEW、無報告不假交付 | #61/#62，70/75 | 私人 `sendEmailToUser/createPdfReport` | 現 gas-regression PDF／link fallback；既單筆人工 | stub PASS，實際 ACL／附件待驗 | 模板／資料夾 ACL／正確 PDF | M02；B3 |
| R10 legacy unknown／撤回／退訂抑制及舊排程 gate | #63/#69，76/88 | GAS consent／withdraw／export helpers、unsubscribe route | 現 GAS／unsubscribe／retention；既三引擎退訂 | PASS；resubscribe 仍停用 | sender／外部 suppression／權利窗口 | M03/M07；B2/B3 |
| R11 Signup 兩 intent，真 HTTP成功＋ok:true＋合法 ST 才成功 | #79/#80，85/86 | `LanguageSchoolSignupPage.tsx`、`src/lib/language-school-signup/`、`worker/signup/routes/applications.ts` | 現 Signup unit／backend／React analytics | PASS；原價錢／選校邏輯回歸 | Runtime marker、舊新 owner | M04；B1/B3 |
| R12 D1 來源／History、ST延續、Notion／學生信／團隊信、重複提交／Queue | #79，85 | `migrations/signup/0003*`、`0004*`、`worker/signup/repositories/`、`queue/` | 現 migration／backend／check-signup；既 #79 真舊原碼 harness | 本地 D1／mock providers PASS | 真 migration、Notion mapping／既有 secret | M04；B1/B3 |
| R13 真舊 vinext／PR83／新 Worker 混合、rollback additive 相容 | #79/#84，85/89 | 同上、既有 release orchestration | 既 #84 33檔／35檔 hash及兩 harness；現 migration tests | 沿用精確舊原碼證據；非 live 身份證明 | active version→原碼映射 | M08；B1/B4 |
| R14 正式 Signup runtime marker，缺錯值不啟追蹤／發布拒絕 | #84，89 | `scripts/production/{lib,release}.mjs`、Signup route | 現 14 release tests、外部 marker 有／無各2項 | PASS；本輪只改測試隔離 | GitHub variable＋候選 plain_text binding | M08；B2 |
| R15 Google Ads→Dcard→Instagram→LINE→無標記→三 intent | #78/#79/#80，83/85/86 | `src/lib/analytics/attribution*.ts`、shared entry | 現 history／submission／browser；既 #79 | 合成觀測 PASS；direct 不新增來源 | WP 共用 entry／正式 Signup owner | M05；B2/B3/B4 |
| R16 First／Last／History，同 touch_id去重、180天逐筆到期、90天raw清理、截斷 | #79/#69，85/88 | `attribution-history.ts`、generated GAS helper、retention SOP | 現 attribution／retention，32筆／12KiB／32KiB | PASS；非後端自動清理服務 | 人工逐副本到期清單／owner | M05/M07；B2 |
| R17 中文／空格 UTM、未知query不殺合法追蹤；安全referrer origin／公開 WP | #80，86 | `google-measurement.ts`、attribution schema | 現 24 Google browser；既 #80 原樣 vendor JS | PASS；所有 collection abort | WP 真模板／CSP／sender覆蓋 | M05/M06；B2/B3 |
| R18 無直接個資、完整原始URL／History／憑證外傳 | #79/#80，85/86 | safe context／Google frame／allowlist、proxy | 現 Google網路攔截／proxy／Signup／報表 | PASS於指定fixture；非絕對隔離保證 | 檢查其他WP plugins／auto events | M06；B2/B3 |
| R19 Basic Mode，拒絕／部分／撤回／重同意，拒絕可正常收件 | #80，86 | `CookieConsent`、`GoogleAdsHead`、google measurement | 現 Google 24／attribution／React表單 | PASS；舊 v1不取得新用途 | 單一CMP／單一Google owner | M05/M06；B2/B3 |
| R20 正確成功事件／labels、submission_id／transaction_id、跨頁cid／sid／campaign及去重 | #80，86 | consult／Signup analytics、google-ads | 現 vendor network（全部abort）／React ACK | PASS於本地；不等於Google收到 | GA4／Ads後台／排除測試流量 | M06；B2/B3 |
| R21 CRM三類、提交／客戶去重、First／Last／History、取得名單vs成交歸因 | #68，87 | `scripts/marketing-report.ts`、`scripts/marketing-report/` | 現21 report tests；既 #68 11CSV演練 | 合成 PASS；不推造真實績效 | 真實完整分頁／期間／業務里程碑 | M07；B2 |
| R22 Legacy UTM／Dcard自述、成本／漏斗／週期、未知日期、授權及退訂保護 | #68，87 | 同上 | 現21 tests；既 #68 undated輸出 | PASS；未知成本／日期保留null | Arsha合成演練及定義簽核 | M07；B2 |
| R23 raw清後報表一致；12曆月、權利模板、恢復不復活撤回／刪除／raw | #69，88 | `docs/data-retention-rights-69.md`、`templates/data-management-69.md` | 現5 retention tests（含完整報表deepEqual）；既桌上演練 | 合成 PASS；真實處置未執行 | owner／代理／每日raw檢查／權利窗口 | M07；B2；未來個別清理另核准 |
| R24 375／768／1024／1440、overflow／focus／console／hydration、返回／reload | #67/#81，77/82 | 原頁面／shared shell；本輪只補既有QA的1024寬 | 既 #67多引擎；現browser結果見紀錄 | 自動化與人工視覺分列 | Safari／LINE／實機 | M09；B5 |
| R25 常態Top Strip、sticky/header offset、活動／25+8 | #81，82 | `src/config/navigation.ts`、layout／活動元件 | 現shared-layout／pages／25+8 checks | 原文與/consult正確；本地fixture | 真圖／觸控／全站實機 | M09；B5 |
| R26 canonical／sitemap／SEO／Router／WP fallback／WooCommerce | #62/#67/#84，71/89 | `src/app/` metadata、routing policy／router、Next rewrites | 現routing／SEO fixtures；既 #84 packaging | 本地 PASS；即時WP／Routes未查 | 真Router身份／WP內容與購物車 | M08/M09；B4/B5 |
| R27 版本／Hash、封存最終GAS、依賴順序、核准及回復 | #67/#84，89/本PR | 此組文件、原release workflows／baseline | 現marker／release／Hash重核；既 #84 | 本地準備完成；正式NOT RUN | Alex逐階段簽核 | M08/M10；B1–B5 |

## Release blockers 與可延後範圍

| ID | 真正停止點 | 解除證據／負責人 |
| --- | --- | --- |
| B1 | 新Backend需要0003＋0004，但現有baseline仍只承認舊history/hash；本輪沒有真schema／backup／applied_at | Alex另批 migration、確認identity／完整DDL／備份可復原／舊新相容；套用後以真history另審最小baseline PR，再經develop→main及既有CI。不能在本票預填時間或放寬gate |
| B2 | 實際V2.1正文／生效日／處理依據／權利窗口／第三方跨境、Google設定、WP entry／marker及基本保存責任尚無最終證據 | Alex逐項填受限清冊並批准；Arsha演練。這不是重新選政策參數 |
| B3 | 最終GAS的Browser→Proxy→Google真ACK、四授權及所有必要副作用／退訂／Signup providers未完成真實驗收；安全停收／舊開頁／trigger靜止方法未有當下操作證據 | M01–M07批准後補缺口，保留原單筆人工證據、不重驗無關案例。Alex先補S06具體維護方法及試驗；先完成受控測試，不能以mock宣布可公開收件 |
| B4 | Cloudflare 10013尚未真切流證實解除；當前Worker／Router身份未知；歷史Router缺consult API轉送 | Alex核對active原碼／精確API ownership。若仍歷史版，既有Platform→Backend流程不會修Router；另提精確受控Router版本更新與核准／回復，不在本票自行改發布架構或Routes。10013重現即停 |
| B5 | 最終真圖片／WP／WooCommerce與指定裝置人工UI證據未齊 | M09簽核；未完成列NOT RUN，不用headless WebKit冒充Safari／LINE |

本輪沒有發現須改業務runtime的可重現缺陷。B4是**原碼層級發現的發布覆蓋缺口**：`git show 32e9629:cloudflare/production-routing-policy.ts` 無 `isConsultApiPath`；現候選有；`release.mjs`只發布Platform／Backend。未查線上Router，不能斷言現站有錯，也不能假設現站已具備新API。Router版本核對不等於允許改Route table。

可延後：重新訂閱恢復能力、持久exactly-once／跨Cache與部分寫入重構、進階CRM／清理自動化、歷史未知日期補算、全站Headless遷移、lint基建與無關依賴清理。上述不是新增發布gate；授權、必要報告、可靠ACK、退訂抑制及基本保存履行不可延後。無已識別且可執行suppression的行銷sender時不啟用行銷，不因此建立新EDM。
