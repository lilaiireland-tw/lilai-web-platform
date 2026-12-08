# #106／#107 Google Cookie／隱私政策：最終中文候選

本輪已完成技術對應文字；仍待 Alex 核准，不是已生效政策。發布操作與最短清單見 [發布操作單](google-106-release-preparation.md)。不得把帳戶設定、網站部署或本地測試當成正式 Google 收件。

2026-12-08 唯讀核對現行 [V2.1 政策](https://lilaiireland.com/agreement/)：營運單位為「築夢愛爾國際留遊學顧問（Dream Éire International）」、統一編號 `00853881`。本次保留該政策的營運主體、既有權利與聯絡窗口，不重寫無關業務段落。Alex 已回報 GA4 14 個月／不重設期限；此為人工回報，未獨立登入帳戶驗證。

狀態：**待審，不可直接發布**。這份新決策取代先前「全面停用 Signals、Enhanced Conversions、個人化及第一方資料配對」的建議。既有 `/agreement/` 的控制者、聯絡窗口、必要服務、契約、權利與其他第三方條款仍須保留。本稿只新增／替換 Google 與 Cookie 相關段落；沒有修改 WordPress 或正式 Google 帳戶，也沒有核定生效日。

實作已具備獨立的啟用條件：`NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=google.v3`。預設及範例設定為 `disabled`。**審核本稿不等於部署或修改帳戶；啟用前還須完成下列帳戶、版本、頁面與實際收件驗收。** 既有 CRM 來源的 `agreement-reference.v2.1` 標記與資料契約不變。

## 1. 第一層 Cookie Banner

標題：Cookie 與隱私設定。

> 經你同意後，我們會使用 Google 分析網站流量、使用者行為、行銷來源與表單漏斗；衡量廣告轉換，並將你主動提供的 Email／合格電話以雜湊方式交由 Google 進行轉換配對。另經個人化授權，可進行受眾、跨裝置分析、個人化廣告及再行銷。你可以接受全部、自訂或拒絕非必要用途，並隨時從頁尾「Cookie 設定」撤回。拒絕或撤回不影響報名、諮詢及完整免費評估報告，也不影響你的獨立 Email 行銷選擇。詳情請參閱《隱私權政策》。

三個動作維持「拒絕非必要」、「自訂設定」、「接受全部」。自訂後提供「儲存我的選擇」。拒絕不需先開啟自訂。保留鍵盤焦點、頁尾重開與錯誤提示。新版用途未取得授權時，各選項不預勾；單次接受全部可同時授權下列已明確告知的用途，不要求使用者理解四個 Google API 名稱。

本機待審預覽（不是正式環境截圖／Tag Assistant 驗收）：[390×844 手機](qa/issue106-cookie-v3-mobile.png)、[1440×900 桌機](qa/issue106-cookie-v3-desktop.png)。已檢查第一層三個動作均位於可見面板內，沒有水平溢位；完整保存說明位於自訂設定及政策草稿，避免第一層的動作被長文擠出畫面。

自訂選項以 [CookieConsent.tsx](../src/components/analytics/CookieConsent.tsx) 的完整文字為準：

| 選項 | 範圍 | Google 狀態／功能 |
| --- | --- | --- |
| 網站分析 | GA4 流量、瀏覽、互動、自動事件、表單漏斗、UTM 及既有 CRM 來源關聯 | `analytics_storage`；只同意此項不啟用廣告配對、Signals 或再行銷 |
| 廣告量測 | 公開頁面／referrer／瀏覽器與 Click ID、原有三種轉換、第一方聯絡資料配對、Enhanced Conversions | `ad_storage`、`ad_user_data`；配對只讀取該筆有效 ACK 的 Email／合格電話；GA4 配對另需分析同意 |
| 個人化廣告 | 受眾分析、個人化廣告、再行銷；同時允許分析時，支援 Google Signals／跨裝置分析 | `ad_personalization`；依賴廣告同意，不隱含 Email 行銷訂閱 |

廣告轉換配對是廣告成效衡量的一部分，已在第一層及自訂選項明列；它不因此取得 CRM 匯出、敏感資料或任意其他用途的授權。若審核認為當地法規或實際處理目的需要更細的獨立配對選項，須在本票調整 UI／版本／測試後再發布，不能靠概括文字補足。

## 2. 隱私權政策新增／替換草稿

### 網站分析、廣告量測與第一方資料配對

我們使用 Google Analytics、Google Ads 及 Google 官方網站標籤，在您選擇的範圍內分析網站流量、瀏覽頁面、使用者互動、表單步驟與提交結果、行銷來源及廣告成效。相關訊號可能包括公開頁面網址與標題、來源網站、UTM 活動參數、廣告點擊識別碼、Cookie／裝置與工作階段識別碼、瀏覽器與裝置資訊、互動及轉換時間。Google 服務亦會接收網路連線必要的資訊，例如 IP 位址，並依相關服務條款處理。我們不以本政策承諾 Google 不會接收任何網路識別資訊。

經您同意廣告量測後，當您的評估、直接報名或一對一語校諮詢取得有效提交回覆，我們可將您主動提供的 Email，以及能正確辨識國碼的電話，透過 Google 官方 Enhanced Conversions／User-Provided Data 機制處理，與 Google 的資料配對，以改善轉換辨識及廣告歸因。同時允許網站分析時，也可用於 Google Analytics 的轉換配對與相關分析。聯絡欄位會由 Google 官方標籤正規化並雜湊後傳送；雜湊識別碼仍屬需保護、可能連結個人的資料，不代表完全匿名。

我們不將原始 Email、電話或其他可識別個資放入一般 GA4 自訂事件參數、公開網址或 UTM，也不將完整 CRM、護照、敏感個資、問卷自由文字或無關答案交給 Google。一般網站事件及自動表單送出事件不等於我們已成功接收需求；本站成功提交與廣告轉換以有效後端回覆為準。

### 受眾、跨裝置分析、個人化廣告與再行銷

您另行允許個人化廣告時，我們可透過 Google 受眾與廣告功能，分析已授權的網站互動，建立或使用符合 Google 政策的受眾，提供個人化廣告及再行銷。同時允許網站分析及廣告用途時，Google Signals 等功能可在其適用條件下支援受眾與跨裝置分析。這些功能仍受您的選擇、Google 帳戶／地區設定、裝置及瀏覽器限制、Google 使用者設定與官方政策影響，不保證能識別每次瀏覽或所有裝置。

網站分析、廣告量測、個人化廣告及 Email 行銷是不同的選擇；單純接受服務、提交表單或訂閱 Email，不代表同意網站追蹤。未允許個人化時，不因已允許分析或轉換配對而將該資料用於個人化廣告／再行銷。

### Google、資料接收方與跨境處理

Google 是上述資料的接收方，並依各產品適用條款、資料處理條款及其隱私說明，處理量測、配對、受眾與廣告相關資料。各項服務的控制者／處理者角色須依實際合約分別確認，不能一概視為本站委託處理者。Google 的資料處理可能涉及使用者所在地以外的國家，包括美國。我們應依適用法律採取並揭露對應的跨境傳輸保障，並提供適用的資料權利及保障措施查詢方式。

**此段發布前待核實**：沿用政策中經確認的哩來法律主體及可收信權利窗口；確認實際 Google 合約接收方、處理地、各產品角色、適用資料處理條款與跨境保障。核實後將實際名稱、聯絡方式、保障與查詢方式整合到既有政策，不能把本段「應確認」文字當成已完成的正式聲明。本稿沒有杜撰法律主體、傳輸機制或合規結論。

### 保存期限與使用者權利

Cookie 授權及瀏覽器來源歷史各最長保存 180 天，原始廣告 Click ID 各筆最長 90 天；接觸歷史維持逐筆到期，不因一般回訪、續同意或再次提交而延長舊資料。原本的三種來源歸因資訊、資料容量與 CRM 保存規則不變。第一方配對資料由本站表單當次處理並交給官方標籤，不另建立瀏覽器聯絡資料／CRM 配對名單或私人表單草稿。

Google 產品的 Cookie、事件、使用者、配對及廣告資料有不同的適用期限，與本站來源保存期限分開；應依實際產品條款、帳戶設定、資料類型及使用者操作確認。既有 GA4 事件／使用者資料保存目標仍為 14 個月、關閉以新活動重設期限；原 Ads 歸因窗口依現有 action 支援範圍維持核准目標。**這些是待驗證的設定目標，不是已完成設定，也不代表 Google 的所有資料均保存 14 個月。** 發布前須補齊實際 Cookie 清單及各資料類型保存說明。

本次整合的 Cookie／儲存說明如下；Google 預設期限不等於本站同意期限。到期／撤回後依用途停止追蹤並清除可控制資料，瀏覽器亦可能縮短 Cookie 壽命。

| 名稱／資料 | 提供者與用途 | 期限 |
| --- | --- | --- |
| `lilai_consent_v1`、`lilai_google_consent` | 本站；記住必要的用途選擇及版本 | 最長 180 天；不代表全部接受 |
| 本站已同意的來源接觸歷史 | 本站；來源關聯及三種既有歸因 | 各筆最長 180 天；原始 Click ID 各筆最長 90 天 |
| `_ga`、`_ga_06M3GS0WS0` | Google Analytics；辨識瀏覽器與工作階段，需分析同意 | Google 預設 2 年，可依產品設定／活動更新或瀏覽器限制改變；不同於 GA4 事件保存 14 個月 |
| `_gcl_au`、適用時的其他 `_gcl_*` | Google；廣告成效與轉換關聯，需廣告同意 | Google 公布 `_gcl_` Cookie 為 90 天；實際存在種類須於正式驗收記錄 |

依據：[Google GA4 Cookie 說明](https://support.google.com/analytics/answer/11397207?hl=en)、[Google Cookie 用途及期限](https://policies.google.com/technologies/cookies?hl=en)、[GA4 cookie_expires／更新設定](https://developers.google.com/analytics/devguides/collection/ga4/reference/config)。此表不冒充完整 WordPress／第三方 Cookie 掃描；無關服務沿用既有政策，WP 管理者仍須補齊實際外掛與第三方儲存清單。

您可使用首次 Banner 或頁尾「Cookie 設定」拒絕、自訂、接受或撤回授權。本站維持 Basic Consent Mode：未選擇或未允許某用途時，不載入或發送該用途的 Google 量測，不以無 Cookie ping 繞過拒絕。撤回後停止後續追蹤、清除可控制的 Google Cookie、來源資料與待送資料；為保留未送出的表單，本站不強制重新整理，當頁 Google 量測停止，剩餘或重新授權的用途於下一次完整導航恢復。

撤回不影響撤回前合法處理的效力，也不代表本站能取回已送出的網路資料、已交付的報告或使用者自行保存的副本。您可透過政策既有權利窗口提出查詢、存取、更正、刪除、限制、反對、資料可攜或撤回等適用請求，並可向適用的資料保護主管機關申訴；實際權利、例外與處理方式依適用法律判斷，不縮減既有政策的權利條款。

## 3. 新版授權與遷移方案

Google 用途版本定為候選 `v3`；政策文字版本／生效日由 Alex 審核後確定，不假定 V2.1 已涵蓋本次擴充。

| 狀態 | 新版 Google 行為 | 既有 CRM 行為 |
| --- | --- | --- |
| 未選／v1／只有舊 v2 同意／無效／到期 | 不啟用新版 Google，用新文字重新請求，選項不預勾 | 不把舊資料自動升級；有效舊 v2 僅保留原本已授權的來源用途／期限 |
| 舊 v2 已拒絕全部非必要用途 | 保留拒絕，不為了重新詢問而打開 Banner，也不建立新版授權；可主動從頁尾重開 | 原來源用途仍為拒絕 |
| 新版拒絕 | 寫入 v3 拒絕，四個 Google 狀態 denied；不載入 Google | v2 投影也拒絕，依既有邏輯清除對應來源／快照 |
| 新版自訂 | 僅啟用所選用途，個人化依賴廣告 | 投影為相同的 v2 基礎用途，不改後端 schema |
| 新版接受全部 | 四個 Google 狀態在同一次 update 授權 | 沿用 v2 的來源與成功提交關聯契約 |
| 同頁／跨頁撤回、到期或舊 owner 改寫 v2 造成不一致 | 停止、清除不一致的新版記錄，不自動恢復舊授權；重新授權後下一次完整導航恢復 | 既有來源清理仍獨立執行 |

`lilai_google_consent=v3.111` 等是新版明確選擇的前端記錄，host-only、Secure、SameSite=Lax、Path=/、最長 180 天。原 `lilai_consent_v1=v2.111` 等保留作 **原 CRM 基礎用途投影**；它不能單獨授權新版 Google。新 reader 要求兩者一致，且 runtime 必須有審核後的 release marker。這是避免改後端的相容契約，不是另一套量測 runtime。

若儲存失敗，當頁 Google runtime 立即停止並保留表單及錯誤提示；不能宣稱撤回已持久保存。使用者須重試成功或處理瀏覽器 Cookie 設定，讓變更能在後續頁面生效。測試涵蓋已載入的原樣 Google JS 在儲存失敗後的待送事件，不只測第一次訪問時不載入。

讀取舊 Cookie 不會複製成新版，不更新舊來源資料到期時間；重新儲存選擇才建立新版 Cookie。新版 Cookie 不是完整、不可竄改的伺服器授權稽核紀錄；若法律／內部證據要求另有保存方式，Alex 須確認既有機制是否足夠，額外後端變更須另外明確批准，不能宣稱此 Cookie 已解決所有舉證義務。

發布順序：先審核文字、資格及實際接收方／保存／傳輸資料；準備 Next、Signup、WP 同版 owner 與快取退役；確認舊 sender 不會繞過新版本；再由授權人員安排帳戶設定與政策發布，最後依正常 release 啟用 marker。不得只先開 Google 帳戶新功能，卻讓舊 CMP／快取 owner 使用舊同意。回退時亦不可讓新的廣泛帳戶設定搭配舊授權文字繼續處理。

## 4. 自動偵測與明確資料選取的決策

| 方案 | 完整性／正確性 | 維護與風險 |
| --- | --- | --- |
| Google 自動偵測／CSS 選取 | 可在更多頁面找到可用聯絡欄位；可能選到未送出、驗證失敗、不同表單或與 ACK 不同的資料 | 初始成本低；需維護排除 selector、檢查多表單與 SPA、監測 account-driven 行為；不適合直接宣稱 ACK 對應準確 |
| 官方 code `user_data`，取自 ACK 使用的 payload | 明確知道哪一筆成功需求的 Email／電話；不帶姓名、地址、答案或 CRM；無法配對的本地電話不猜國碼，仍以 Email 配對 | 重用現有前端 ACK 與去重，沒有新後端、套件、上傳名單或自製 Google 協定；欄位意義改動時需同步檢查 |

**本次選 code 方案**，同時支援 Ads Enhanced Conversions 與獲得分析＋廣告同意的 GA4 User-Provided Data。使用官方 event-scoped `user_data`，由 Google 正規化／雜湊；一般事件提供空 `user_data`，不把聯絡資料設成持久的全域設定。是否實際接收仍取決於帳戶條款、資格、設定與官方 JS 行為，不能拿 dataLayer 當作 Enhanced Conversions 成功證據。

這不是因為「還沒使用」而關閉能力。帳戶應允許 user-provided data／Enhanced Conversions，並使用 code 模式；本次三個表單不再同時加全頁自動掃描，以避免混入不同資料或重複配對。未來如需自動偵測於其他合法頁面，應先比較新增有效配對收益、取得對應授權、設定排除及實測；不得繞過敏感資料、未成年人或 Google Customer Data Policies 的限制。

## 5. 核准前檢查

- 文字是否完整、具體且能自由拒絕；是否需要把第一方配對再細分；既有權利窗口、控制者、保存及跨境資訊是否已確認。
- Google Customer Data Policies、EU User Consent Policy、個人化政策及適用法律的資格；不得對已知未滿 13 歲／兒童導向服務或被禁止的敏感類別使用配對，亦不因只有 Email 就假定任何轉換均可上傳。沒有為了追蹤增加生日或敏感問題。
- 同版 rollout、v2 不升級、儲存失敗／Cookie 到期／跨分頁撤回、表單不丟失；退版與帳戶設定須配對。
- 依 [#106 runbook](google-tag-106.md) 驗證官方 JS、三組 ACK、Tag Assistant、Network 與 Google 真實後台；配對診斷未完成前不啟用 marker、不關票。

主要依據：[Google Customer Data Policies](https://support.google.com/google-ads/answer/7475709?hl=en)、[EU User Consent Policy](https://www.google.com/about/company/user-consent-policy/)、[官方 gtag.js user_data](https://support.google.com/analytics/answer/14171598)、[Ads Enhanced Conversions](https://support.google.com/google-ads/answer/13258081?hl=en)、[Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode)、[愛爾蘭 DPC Cookie 指引](https://www.dataprotection.ie/en/dpc-guidance/guidance-cookies-and-other-tracking-technologies)。這是待審草稿與技術方案，不是已生效政策或法律合規認證。
