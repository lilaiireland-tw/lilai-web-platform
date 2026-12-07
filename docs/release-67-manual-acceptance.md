# #67 Alex／Arsha及真實環境驗收矩陣

Phase B 的逐步批准、唯讀指令與單一發布順序見 [操作準備](release-67-phase-b.md)；先解除該文件的停收／Router／secrets／baseline 停止點，再使用下列 M 矩陣。以下歷史本地及人工驗收狀態不因 PR90 合併而自動改為正式 PASS。

全部項目目前 **NOT RUN（最終候選真實環境）**。本地結果另見[驗證紀錄](release-67-validation.md)，不得用mock、舊PR77單筆、CI或勾選本清單取代實際證據。部署／真收件／Google觀測／正式資料處置均依[操作卡](release-67-runbook.md)另經Alex批准；未批准不操作。沿用現有資源可行，但須指定窗口、受控TEST收件者、允許副作用及回復，不能把共用Google資源稱完全隔離。

每筆受限驗收記錄須有：caseRef、Requirement ID、精確main／Worker／GAS Head／Web App version／WP artifact Hash／policy revision、裝置瀏覽器與寬度、UTC、批准參照、前置條件、預期與實際、去識別證據索引、submissionId／ST／jobId關聯、殘留副作用／停止／回復、操作者與審核人。真實ID、收件者、私人連結只留受限本機；PR只放結果摘要。標記PASS／FAIL／BLOCKED／NOT RUN，不用「大致完成」。

## 真實環境驗收矩陣

| ID／對應需求 | 批准後最少必要操作 | 必須核對的真實證據 | 負責人／停止條件 |
| --- | --- | --- | --- |
| M01／R01–R06 | 從正式相同origin走/consult五步，測必填錯誤、空lifeChange／webinar、返回／reload；單一12碼多選的合法選項及Dcard＋Google Ads＋LINE社群／other／unknown／未答沿用本地完整矩陣，真實收件只補保存缺口。以受控新案例覆蓋四組C/M | Browser→精確Router→Platform proxy→credential保護GAS→Google redirect→真JSON ACK，UUID jobId與submissionId匹配，Sheet／Queue可查；HTTPS Secure HttpOnly feedback cookie。HTTP200 error／缺job／timeout／網路失敗不得假成功、不得自動重寄；必要時用受控端點故障而非破壞正式服務 | Alex技術、Arsha操作；任一錯誤／未知ACK停該案並人工對帳。不能為測timeout放寬安全或盲重送 |
| M02／R03/R07–R09 | 使用M01案件，最少補四opt-in、Hot／Warm／Nurture、一般／25+8未覆蓋組合，不重跑已接受舊案；記候選變更影響需要的回歸 | 同等完整結果／Queue完成／正確PDF與Email附件＋下載連結；持鏈未登入可讀不可編輯、只有單檔公開，folder／Slides模板不公開。真Slides所有固定CTA／四Stage／25+8、Fit Check／雙航線與HTML／純文字無誤；無問卷敏感原文／來源／授權資料。附件失敗只有有效報告link才可宣告交付；無報告不假成功 | Alex資源、Arsha內容；錯報告、錯收件者、模板／權限／附件錯即停。只讀已建立PDF即可，不為驗證反覆寄信 |
| M03／R07/R08/R10 | 對核准測試身份驗contact與marketing獨立；legacy unknown／withdrawn／退訂；一般／Hot／25+8／feedback／舊greeting／retry／fallback在副作用前最新gate。退訂信link先GET再明確POST，再查匯出／發送前排除 | 無contact不產生非必要跟進、Calendar／alert／greeting；contact有效才1–2工作天（台灣週五→週一／二）、保留18:11。全部可手動免費回信／LINE索取重播及觀看後免費諮詢，無自動影片；每封實際行銷信可退訂，GET不寫、POST真ACK、重複保留第一次時間、再填true不復活；contact撤回不改marketing，反之亦然 | Alex／GAS owner，Arsha核內容；未識別sender不建立EDM、不寄行銷；無法驗最新suppression則不啟行銷。不為測試開啟停用resubscribe |
| M04／R02/R11–R14 | Signup同一表單direct_application／consultation各補一筆核准TEST；正常雙擊／同Idempotency-Key短窗口重試；核對原價格／優惠／選校／條款／報名與諮詢流程 | HTTP成功＋ok===true＋合法ST才成功；ST延續不重設；D1三種來源資料／History／自述多選完整；每件原三jobs、學生Email／團隊通知／Notion六properties及body非raw摘要。舊row新欄null、舊新Worker混合／Queue相容及active version對應所測原碼；候選API只有一個精確plain_text ATTRIBUTION_RELEASE | Alex技術、Arsha業務；任何假ACK／序號異常／重寄／provider錯停。不能只用SSR stub宣稱舊vinext全站PASS |
| M05／R15–R19 | 同一瀏覽器以核准合成標記Google Ads→Dcard→Instagram→LINE→無標記回訪→三intent；涵蓋WP公開文章／分類→React、返回／reload；拒絕／analytics-only／ads-only／both／撤回／重同意／v1 | First=Google、Last=LINE、history四筆標記（無標記不加direct）；相同touch_id跨快照去重；scalars只投影Last。180天逐筆及90天raw邊界、截斷32筆／12KiB、缺時間／blocked storage等沿用已PASS本地證據，真環境只補store版本／到期清理安裝驗證，避免改正式機器時鐘。中文／空格UTM、未知參數與敏感query混合仍保留合法授權來源；撤回清相應store／snapshot、重同意不復活。拒絕仍能正常收件／完整報告 | Alex前端／Arsha；同origin、共用entry、正式Signup owner任一不符停；不測跨裝置／曝光推定，不繞過拒絕 |
| M06／R17–R20 | 先核准Google流量排除及網路攔截，再Tag Assistant／Network逐目的觀測；另核實Google真後台收件可行方案，不送真Ads成功轉換作測試 | Basic未選／拒絕不載相應tag／不送ping；部分授權無另一目的旁路，撤回後停止。loader／collection／auto events／parent referrer不洩漏姓名Email電話LINE/IG／問卷／完整原始URL／history／proof／token。自然搜尋／referral僅安全origin；GA4同cid/sid/campaign跨頁，三intent事件／label正確、submission_id／transaction_id與ACK一致，重複／fail／reload不再送success；GA4／Ads設定證據見S03 | Alex Google owner；測試流量未證明排除即不送。DebugView／dataLayer／Tag Assistant不是Ads官方歸因證據，Google後台與真Ads歸因未驗保持NOT RUN；不宣稱180天Google window |
| M07／R10/R21–R23 | Arsha先依下節合成演練；正式資料匯出／查閱另批。核對真Sheet header／日期格式、Signup全部分頁total、跨三類同客、legacy／undated、progress／成本語意／權限；#69三模板及store owner／代理實際就位 | submissions與unique customers分開，取得名單First/Last固定、成交lifecycle另列；Dcard是自述、unknown／未答不補；成本同cohort／幣別／可靠里程碑，資料不足null；Contact／Marketing候選分開，完整最新suppression。raw清除前後完整報表相等的合成證據可沿用；真處置只另批。首次相關收件12曆月不續期；備份恢復疊加withdrawal／刪除／更正且排除過期raw | Arsha營運、Alex簽核；權利窗口／日期／最新抑制不全就BLOCKED。不得將申請條款當行銷授權、不得用報表代替GAS gate |
| M08／R04/R13/R14/R26/R27 | S04–S12逐卡核對真Token policy／active versions／原碼／Routes／bindings／Queue／Cron、D1身份／history／DDL／backup、最終Git SHA／CI／reviewers／markers | 真applied_at、最小baseline批准、before／verified pair；consult三精確API ownership；原Router與WP fallback未被誤改；10013未重現、切流＋smoke真成功才解除。所有真設定只放私人紀錄 | Alex；B1/B4任何未解不公開新表單；不因CI PASS宣布Cloudflare已修好 |
| M09／R24–R26 | 375／768／1024／1440px桌面手機，Safari／LINE內建與真手機；首頁、events／既有活動、/consult、/ireland-25-plus-8、Signup兩intent；WP文章／分類／原內容版型／WooCommerce cart與session只瀏覽，不下單 | overflow、中文長字／IME、keyboard及focus-visible／螢幕閱讀器、console／hydration、返回／reload、常態Top Strip原文／consult及sticky Header offset；canonical／slash／UTM redirect／robots／sitemap與原index/noindex。舊WebKit退訂成功頁返回link鍵盤限制須實機補證；真圖片無遮擋 | Arsha UI、Alex console／routing；指定項有缺口記NOT RUN或FAIL，不能以headless WebKit替Safari、fixture圖片替正式視覺 |
| M10／R27 | 核准協調回復演練或桌上推演，分清實際執行／僅推演；核對Head／Web App／Properties／secrets／WP／policy／Worker pair與D1狀態、in-flight jobs／舊開頁 | 每個失敗點有安全恢復版本、可讀artifact與backup、操作者／窗口／停止點；Worker rollback不改schema，DB恢復不能復活withdrawal／刪除／raw，無未知重播 | Alex；無安全恢復路徑則不發布；演練不能偷偷啟用舊無保護exec |

## Alex 人工操作清單

依序完成，不把一次同意當所有正式動作批准：

1. 審本Draft PR的程式最小修正、27列需求、測試結果、B1–B5與Router缺口；人工合入develop後記最終SHA。#67不提前關閉。
2. 私人填S01–S05清冊：政策正文／生效日與權利窗口證據、第三方／跨境與處理依據、實際Google設定、Token scope／expiry／IP、三Worker身份／Router精確API、原部署器是否並發。
3. 核定Arsha與每個store owner／代理，批准#69人工週期及模板受限位置；每日raw到期檢查的人力未齊不能等月底超90天。
4. 定具體維護日期／起訖／go-no-go／回復預留，核准TEST收件者、必要服務接管、未知ACK對帳、Google攔截與流量排除。未填時不進正式操作。
5. 獨立批准D1 identity／before schema-history／備份可回復與兩SQL，再批准migration；查真applied_at後另審最小baseline更新。舊新Worker相容不等於migration已做。
6. 核准S06、S09–S10：無在途Head／trigger，最終GAS全專案及Hash、Web App同版本、properties／credential／endpoint／unsubscribe key配對、可繞過舊入口停用及受控回復。秘密不傳chat。
7. 核准最終develop→main PR、精確main CI、Required Reviewers／compatibility、GitHub variable；另外批准first-cutover／WP bundle安裝及移除舊sender。由人工操作，不由本輪Codexdispatch。
8. 各M項逐階段批准，逐筆核對真ACK／報告／抑制／Signup providers／UI與Google；只有受控測試PASS並簽核後才批准恢復公開收件。保存verified artifacts與監看結果；任何失敗按A01–A06停及另批回復。

## Arsha 可直接操作的本地演練

以下只產生假資料，不需要Google、Notion或客戶權限；輸出路徑必須尚不存在。日期只是本輪合成批次名，不是正式期間或維護窗口。

本輪Codex已執行下列兩個產出命令，既有`backups/issue67-arsha-demo-report/`可供Arsha直接開啟核對；自行重跑請先選新的批次檔名及目錄，不覆蓋此快照。

```powershell
npx.cmd tsx tests/marketing-report/fixtures.ts backups/issue67-arsha-demo-input.json
npx.cmd tsx scripts/marketing-report.ts backups/issue67-arsha-demo-input.json backups/issue67-arsha-demo-report
npx.cmd tsx --test tests/marketing-report/report.test.ts tests/data-management/retention.test.ts
```

1. 開report.json核對合成基準：7提交＝免費評估5／直接報名1／諮詢1，5群（4個可識別Email群＋1無法關聯）。Alpha三次提交touch聯集Google→Dcard→Instagram，acquisition First Google／Last Dcard、lifecycle Last Instagram。Dcard自述2人／有效答題2人，多選比例可超100%。這些不是正式數據。
2. 檢查11份CSV、原source未變、raw Click ID不輸出；聯繫／行銷候選分開看，withdrawn永遠優先、Signup agreements不變成granted。金額只驗公式，缺真費用不填0。
3. 複製config為新的合成批次，query.cohort改undated並用新輸出目錄；未知日期仍獨立可查legacy UTM／Dcard，不塞月份／首填cohort，不補算成本／週期。
4. 依[三模板](templates/data-management-69.md)在受限副本填SYN案例：閏日12曆月、同客跨三intent不續期、每touch raw各90天、正式學生必要子集例外、active Queue blocked、withdrawn最小證據、恢復套最新抑制／刪除／過期raw。參考[#69既有桌上演練](data-retention-rights-69-validation.md)，不對正式表排序／移Queue列／刪jobs。
5. 核對查詢／更正／撤回／刪除四類請求受理、身份方法、owner／期限／StoreActions及殘留；窗口／法域與法律期限交Alex確認，不自行以模板判定法律適用。
6. 完成後填自己的操作者／UTC／結果與問題交Alex；本輪程式跑過合成命令不等於Arsha已親自PASS。

正式流程另批後才依[#68手冊](marketing-crm-68.md)下載原Sheet CSV及Signup全分頁（Authorization只用header），用完整可用歷史和最新suppression建立私人config，不修改來源；先核對total與UUID／ST唯一，再輸出。每次實際聯繫／行銷仍查原#63最新gate／外部suppression，舊CSV不是授權。保存與權利依[#69](data-retention-rights-69.md)，無法確認日期／副本／gate時登BLOCKED，不填completed。

## 不宣稱完成的項目

正式Google收件／Ads歸因、Tag Assistant、Safari／LINE／真手機、真Slides／PDF ACL／Email／Calendar、真Notion／Gmail、current active versions／實際D1 schema-history／備份恢復、公開政策正文與人工設定均待批准與證據。沒有污染真廣告資料、沒有提交正式表單、沒有正式設定或資料清理。所有簽核空缺都是真實待辦，不由Codex推定。
