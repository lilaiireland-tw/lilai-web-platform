# #106 / PR #107 發布操作單

狀態：候選版本，等待 Alex 核准；本文件不構成部署或正式轉換測試授權。正式收件未驗收，Issue 保持 OPEN。中文政策定稿候選見 [v3 審核稿](google-consent-v3-review.md)，仍須 Alex 核准後才能發布。

## GitHub Variables 與同一 Build

GitHub 專案 `lilaiireland-tw/lilai-web-platform` → Settings → Secrets and variables → Actions → Variables：

| 名稱 | 核准後值 | 用途 |
| --- | --- | --- |
| `NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE` | `google.v3` | Production validation 與 Production Deploy 的 Next client／SSR 及 WP shared entry 編譯 |
| `NEXT_PUBLIC_ATTRIBUTION_RELEASE` | `agreement-reference.v2.1` | 保留既有 CRM 同意及來源契約 |

目前不要設定 Google marker；空值仍 disabled。Production Deploy 另使用 Settings → Environments → production → Environment variables；若同名變數已存在，必須與 Repository variables 相同（environment 值優先，PR validation 無 environment）。不需要新增 Secret，不需要改 Signup Backend 的 Google 變數。Signup 公開頁由同一 Next Build 提供。

核准後在 build **之前**設定；Worker runtime 補變數無法修復已編譯的 Next client。正式 workflow 的 `ci` 先拒絕缺少或未核准的 marker；`preflight` 及每次 version upload 前另核對 `.next/server/app/{index,consult,language-school-signup}.html` 的 marker、WP manifest 的 `googleConsentRelease`、`nextBuildId` 及 JS/CSS SHA256。這是本地編譯一致性驗證，不等於正式網站或 Google 已收件。

Production Deploy → `mode=release` 的 `production-results` artifact 包含 `.next/attribution-entry/attribution-entry.js`、`attribution-entry.css`、`manifest.json`。使用該次正式 main Build 的三個檔案，禁止另從 PR Build、舊 zip 或不同 build 重新混搭。保留 Build ID、main SHA、workflow run 及 SHA256；先檢查 manifest 為 `google.v3`／`agreement-reference.v2.1`，再依 manifest 重算兩個檔案雜湊。Next、Signup 以新回應 HTML 的 `meta[name=lilai-google-consent-release]` 與載入資產版本核對，不能只看 Google Tag Version 3 後台名稱。

正式 `verify` 階段另以唯讀 GET 檢查 `/`、`/consult`、`/language-school-signup/` 的實際回應 marker，將結果存入 `verified.json.googleConsentPages`；遇到缺失／舊 marker 不會記為 verified。回滾保留原本前一版本的驗證方式，不強迫舊 verified pair 帶新版 marker。WP 必須另外由管理者核對同一 manifest／雜湊，workflow 不會假裝已安裝 WP。

## WordPress 現有 sender 盤點

已知唯讀證據：[公開頁 HTML／資產盤點](qa/issue106-post-account-production.json)，2026-12-08 21:30 UTC。`/about/` 與 `/category/ireland-study-abroad-info/` 均出現直接 `gtag/js?id=AW-17610996814` loader/config，以及 GTM Kit `woocommerce.js`、`engagement-events.js`（2.25.0）。未發現新 shared entry。HTML 無法證明 GTM Kit 容器實際發送、舊 Cookie gating 是否有效或完整外掛清單；未登入 WP admin，以下隱藏來源必須由 Alex／WP 管理者完成清查，不能宣稱已全站排除。

在 WP admin／佈景與自訂程式碼中搜尋 `G-06M3GS0WS0`、`AW-17610996814`、`googletagmanager.com`、`googleadservices`、`gtag(`、`GTM-`、`lilai_consent_v1`、`google-measurement.html`：GTM Kit 容器設定、Site Kit／GA／Ads 外掛、WooCommerce Google integration、Code Snippets／WPCode、header/footer injection、佈景 header/footer/functions、MU plugins、頁面建構器 custom code、自訂 HTML widgets、舊 CMP／Cookie 外掛、CDN script injection。逐項記錄 owner、插入位置、Google sender、Cookie UI 及非 Google 功能。未知項先查明，不能開著兩套 sender 發布。

## WordPress 替換步驟（Alex 核准後由管理者執行）

1. 匯出 GTM Kit／相關外掛與 snippet 設定、目前政策文字、快取設定及 WP 備份；記錄目前 Next／Signup verified pair 與 WP 舊檔雜湊。先在隔離 WP 測試站演練，攔截所有 Google collection，停用 production 表單寫入。
2. 將上述同一正式 Build 的三檔放入 WP 公開靜態目錄 `/wp-content/uploads/lilai-consent/<nextBuildId>/`（以 manifest 的實際 Build ID 建立目錄）。不能用 CMS origin URL，也不新增 Router／DNS 規則。確認三檔從 `https://lilaiireland.com` 讀取 200、正確 MIME、雜湊一致；若既有路由不能提供此路徑則停止，由 owner 提供既有可用靜態位置，不能臨時改 routing。
3. 停用直接 AW loader/config；停用 GTM Kit 的 Google 容器插入與會重新送出 Google hits 的整合。若 GTM Kit 整個容器只做 Google，可停用該外掛；若含非 Google 功能，先列出容器 tags/triggers，保留其獨立服務並確認各自同意，不可整個外掛一刀關閉。移除其他位置重複 GA／Ads snippets、舊 measurement iframe 插入、舊 Cookie UI 及其 Google sender。保留 SEO 外掛、canonical／schema／sitemap、WordPress 內容、WooCommerce 訂單功能、YouTube／Turnstile 與無關服務。
4. 在既有佈景／snippet 管理工具中，讓 WP 公開頁只插入一次下列標籤。將 `BUILD_ID_FROM_MANIFEST` 替換為實際 manifest.nextBuildId；不要把這些標籤插入 Next／Signup 頁，兩者已有自己的 owner。後台、登入、結帳／帳戶／私密頁不插入。不要額外插入 gtag loader/config；shared runtime 依新同意載入官方 Google JS。

```html
<link rel="stylesheet" href="/wp-content/uploads/lilai-consent/BUILD_ID_FROM_MANIFEST/attribution-entry.css">
<script type="module" src="/wp-content/uploads/lilai-consent/BUILD_ID_FROM_MANIFEST/attribution-entry.js"></script>
```

5. 在 WP 頁尾加入既有樣式的可鍵盤操作按鈕：

```html
<button type="button" onclick="window.dispatchEvent(new Event('lilai:consent-open'))">Cookie 設定</button>
```

若 CSP 禁止 inline handler，沿用網站允許的本地 JS 綁定 click，同樣 dispatch 該事件，不放寬 CSP。shared entry 自建 `#lilai-shared-consent` 並避免同 owner 重複掛載；這不能替代移除其他 sender。

6. 同步發布已核准政策與新 v3 告知；舊 v2 不自動升級，需重新選擇。不要批次改訪客 cookie 或強制全部接受。停用 JS 合併／延遲／重寫對這兩個 shared 資產的處理，確認 module 順序不被改寫。
7. 清除 WP 頁面快取、實際使用的快取外掛與 CDN HTML 快取；只使用現有操作介面，不改 DNS／routing。版本化新目錄無須覆寫舊 immutable 資產。確認匿名無痕與既有 v2 訪客實際收到新 HTML，避免登入管理員 bypass cache 的假成功。
8. 檢查文章、landing、分類頁與 Next／Signup 跨頁：未選／拒絕不載入未授權 Google；analytics-only、ads-only、all、撤回；同一頁唯一 loader/config；SPA／完整導航／返回頁不重複 page_view；cid/sid 與合法來源連續；頁尾可重開、未送出表單不丟失；390／1440 寬度、overflow、focus-visible、console／hydration、SEO canonical／內容與非 Google 服務正常。禁止在此步自行提交正式轉換。

## 正式驗證與回滾

三層分開保存 sanitized 證據：真正 Tag Assistant 的 destination／consent／events；瀏覽器 HTTP transport 的 method、URL、POST body、batch、狀態及阻擋；GA4 DebugView／Realtime 與 Ads action／EC Diagnostics 收件。dataLayer、ACK、CI、攔截後的 payload 不是 Google 收件。

若失敗，停止新增提交；由已核准 owner 依 [paired rollback](unified-production-release.md) 還原 Platform／Signup verified pair，同步還原 WP 前一組資產、snippet 與相容的政策／account 設定，再清 HTML 快取。不要還原無同意的直接 tag；若舊版本不能合法隔離，維持 Google disabled，保留網站及業務功能。保留舊版本化檔案供回滾，確認舊 HTML 快取退場後再依既有保留期清理，不刪 WordPress 內容或 SEO。

## Alex 最短人工清單

1. 核准中文版政策／v3 重新詢問、WP owner 與替換／回滾方案；確認後台 automatic detection 與 History 的 saved/effective OFF，以及既有 URL tracking 參數不帶個資。其他待核准 Google 設定依既有帳戶操作單，不改 IDs／labels／goals。
2. 核准後設定兩個 GitHub Variables；人工 review／merge develop → main，等待該 main SHA 全部 CI 綠燈；執行正常 `mode=release`，協調同一 Build 的 WP／政策切換。Codex 不執行。
3. 完成無正式轉換的 Tag Assistant、consent／跨頁／快取檢查。另行核准三組轉換的合成身分、每組次數、時窗及報表影響後，才各做受控提交；debug／Secondary 不保證不計入。記錄 ACK／ID → request → Google 收件；延遲診斷只等待查核，不重送。三層正式驗收完成前 #106 不關閉。
