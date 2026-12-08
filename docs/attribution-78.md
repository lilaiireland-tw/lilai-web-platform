# #78 共用 Attribution／來源調查交接

更新：2026-12-05。#78／PR83 的共用來源題與入口成果已由 #79／原 PR85 承接；**目前設定與資料契約以 [#79 最新交接](submission-attribution-79.md) 為準**。Cookie v2／180 天、每筆 browser touch 180 天、原始 Click ID 90 天、First／Last Tagged／History 同時保存，均已核准，不再等待營運選項。既有單快照及政策 null 的描述已失效。

本候選未部署。實際公開 V2.1 政策／生效日／第三方與法律依據、正式 marker、Google 設定及全入口授權驗收，由 #67 依統一發布程序留存證據；不是重新決定已核准參數。#80 負責 Google Basic Consent Mode／事件，#84 處理部署修復，兩者不在本票提前實作。

## 單一品牌來源契約

兩套既有表單共用 `src/lib/discovery.ts`：「你是透過哪些管道認識哩來愛爾蘭的？」（可複選、選填）。預設 `[]`；unknown 與其餘所有選項互斥。other 補充選填、最多 200 字；取消 other／選 unknown 清空；返回保留；不計分。答案不進評估 PDF、學生 Email 或一般 GA4／Ads。

| code | 顯示名稱 |
| --- | --- |
| instagram | Instagram（IG） |
| threads | Threads |
| facebook | Facebook（粉絲專頁／社團） |
| google_website | Google 搜尋／網站 |
| google_ads | Google 廣告 |
| dcard | Dcard（文章／心得分享） |
| line_community | LINE 社群 |
| youtube | YouTube |
| referral | 朋友、學長姐或熟人推薦 |
| accupass | Accupass／活動或說明會 |
| other | 其他 |
| unknown | 不確定／沒有印象 |

`discoveryChannels: string[]`、`discoveryOther: string` 是自述來源，與觀測流量歷史分開。包含 dcard 不代表首次或唯一來源。取消獨立 Dcard 曝光題；新 free-assessment.v1 固定 `dcardExposure:null`，舊合法曝光四碼及歷史列保留；Signup 不新增 dcard_exposure。新多選不截斷或串接成舊單選，不回填歷史。

#79 已把整份多選及 other 接至原 Sheet／D1／Notion／內部通知，保留原單選相容。評估 PDF、算法、學生信及 contact／marketing gate 不使用來源答案。Signup 兩 intent 共用 state；重整不保留選填 UI 答案。保存、匯出與遷移詳見 #79 交接。

## 入口與授權邊界

- Next App Router 共用 layout 與手動 entry 使用同一 `startAttributionCapture()`、CookieConsent、consent.ts、attribution.ts，不另建 tracker、Worker 或套件。
- 必要服務、contact、Email 行銷與 Cookie 各自獨立，拒絕不阻擋原服務／完整報告。舊 v1 不取得新逐筆用途；v2 必須明確重新選擇，不批次改寫歷史證據。
- `lilai_consent_v1` 名稱保留，active value 為 v2，180 天；`lilai_attribution_v1` 名稱保留，envelope 為 attribution.v2。來源各筆依原 UTC 固定到期，不因提交、回訪或續同意延長。
- 無標記導航不新增或覆蓋來源；不同有效標記進站保留全部合法 touches，既有 scalars 只是同一筆 Last Tagged Touch 投影；不得以 scalar 覆蓋整份歷史。
- WP origin 不執行 Next layout；所有 WP landing 必須接入相同 bundle。最終 Signup owner 依既定整合計畫核對，不能把目前獨立 vinext build 當作已更新。

2026-12-05 的前輪唯讀入口證據：`/consult`／`/ireland-25-plus-8` 為 Next；`/language-school-signup/` 載入獨立 vinext 資產；獨立 repo `lilaiireland-tw/language-school-signup-page` main `8b47338f89834805d2197f1cf3607c49f10b6c71` 的 layout 直接安裝 Google tag，沒有共用 capture／CookieConsent。這些是當時來源盤點，不是本候選已正式接入或 active deployment 身份證據。

最終統一使用本平台 Signup／既有 Backend；不要求先在舊 vinext repo 發布另一中間版本。若 #67 核對發現仍由舊 build 服務，先停止切換並核實 owner，不以本地 mock 宣稱正式接入。WP 安裝步驟見 [入口交接](attribution-78-entry-integration.md)。公開 URLs、WordPress ownership 及既有 query／redirect／slash 不改。

## 私人來源與歷史證據

PR83 私人完整 GAS `backups/issue78-gas/GAS.issue78.discovery-candidate.gs.txt`，SHA-256 `4bbf805485902ac1905ddc9487224cc91efcb7c449c259200368ab73d64a977b`，完整交付見 [#78 GAS](attribution-78-gas.md)。PR77、PR83、原 PR85 原檔均保留。#79 最新候選承接原 PR85，不回退而遺失 12 碼；完整私人檔不進 GitHub。

PR83 歷史本地證據：26 個 attribution／discovery／consent／proxy 單元、63 個 Chromium consult＋adapter、12 個三引擎 adapter、10 個 Signup 單元與三寬度雙 intent，以及 build／型別／shared layout／design system 均通過。這不是新多接觸候選的測試紀錄；**本輪確切測試、GAS／bundle hash、0003＋0004 及真正舊 vinext Backend 相容結果見 #79 交接及 PR85**。

正式 WP→評估／Signup 兩 intent、HTTPS 同 host cookie、政策與合法授權、Google Basic Mode、Safari／LINE 實機，以及 375／768／1024／1440px overflow／focus-visible／console／hydration 仍按 #67 統一驗收。不部署中間版、不提交正式客戶資料、不發真實轉換。
