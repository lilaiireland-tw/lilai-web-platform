# WordPress Unified Consent & Tracking — #120 Runbook

狀態：Repository 接線候選，尚未部署、安裝 WPCode 或驗證正式網址。基準為 PR #119 合併後的 `develop` `2f1d527f151581e0e3a9cb22385b926a3c5a2ee1`。本票 P0、單一 PR 回 develop；完成後等待 GitHub Actions 與 ChatGPT 獨立 Review，不自行合併／部署。

開始時沒有 open PR。既有 #106 Google／#67 正式驗收票仍存在；本票不重開其帳戶、GAS 或業務流程開發，也不宣稱正式驗收已完成。

## 已確認問題與盤點界線

使用者回報：WordPress 原 WPCode Header 的無條件 `AW-17610996814` 已手動移除，Body／Footer 空白；單一頁面全新無痕觀測為無 gtag、Google cookies 或 Google tracking scripts。先前該頁沒有共用 Banner、Consent Cookie、Attribution 或 `lilai-shared-consent`。Rank Math 的 Install Analytics Code 已關閉。這不代表所有商品／結帳／其他模板皆已驗證。

Repository 沒有可確認的正式 GTM Kit Container 設定、WordPress 主題／頁尾模板或完整 WooCommerce Data Layer 清單；本票沒有對正式站執行額外 QA。GTM Kit 外掛仍存在，不能推論已無其他 Tag Sender，亦不能擅自停用。歷史 [#106 操作單](google-106-release-preparation.md) 的 direct tag／GTM Kit 觀測是歷史，須連同上述最新使用者回報閱讀。

既有 Router 已保留 `/assets/` 給 Platform；repository `public` 沒有本票使用的 `assets/tracking`。打包時若既有 public 或 OpenNext output 使用相同 namespace，立即停止。既有 `audit:production-assets` 逐資產核對 ownership，沒有修改 Router／路由設定。**正式 WordPress／CDN 是否原有同路徑資源尚未獨立核實**；安裝前由維運核對 media、主題／外掛資產及 Cache Rules，不能以 repository 無碰撞代替線上盤點。

## 實作路徑與發布方式

以下為本 PR 已實作的正式部署路徑；**目前不是已上線或已驗證成功的宣告**。只有核准發布且 smoke hash 驗證通過後，才進行 WPCode 安裝。

| 用途 | URL | 回應／快取 |
| --- | --- | --- |
| 穩定入口 JS | `https://lilaiireland.com/assets/tracking/attribution-entry.js` | JavaScript，`no-store` |
| 穩定入口 CSS | `https://lilaiireland.com/assets/tracking/attribution-entry.css` | `text/css`，`no-store`；版本中立 bootstrap |
| 公開 build receipt | `https://lilaiireland.com/assets/tracking/manifest.json` | `application/json`，`no-store` |
| 實際 JS／CSS | `/assets/tracking/<manifest.version>/attribution-entry.js` 與 `.css` | 同一 build 配對，content-addressed，`public, max-age=31536000, immutable` |

1. 既有 `scripts/cloudflare-production.ts` 執行 OpenNext build／populateCache，之後以同一環境執行既有 `build-attribution-entry.ts`，產生 `.next/attribution-entry` 的 JS／CSS／manifest。
2. `scripts/production/tracking-assets.mjs` 核對原始成對 hash／bytes，依 commit、Next Build ID、release 設定及原始資產 hash 計算 `version`，打包至 `.open-next/assets/assets/tracking/`。僅公開上述五個檔案；不複製 GAS、server-only modules、Secret 或 source map。Manifest 只含公開版本與 hash，不含 Token／表單資料。
3. 穩定 JS 只負責資產載入：以固定 version 及 SRI SHA-256 載入 CSS，成功後才載入同版 JS。CSS／JS 失敗時 console 報錯，不改載另一版或無條件 Google Tag。穩定 CSS 刻意不含版本樣式，避免 Header 載到一版樣式而 JS 屬於另一版；真正品牌與 Banner CSS 隨 loader 載入。這不是另一套 Consent Runtime。
4. `src/integrations/attribution-entry.tsx` 仍掛載同一 React `CookieConsent`、啟動同一 Attribution；容器只建立一次。沿用同一 `fonts.css`／tokens，字型引用既有 Platform `/fonts/` 資產，不新增字型系統；Banner 自身補齊原 Next 全域提供的 border-box／按鈕字型繼承，避免依賴 WP 主題 reset。Next.js／已整合 Signup 保留原生 Root Layout／React，不引用 standalone。Loader／entry 都檢查原生 `lilai-google-consent-default`，避免誤裝造成第二個 owner。
5. 既有 Platform Worker 僅對 `/assets/tracking/` 直接使用既有 `ASSETS` binding；限定檔名、GET／HEAD，檢查上游狀態與 MIME，設定 `nosniff` 及 Browser／CDN cache headers。未知檔案回 404，HTML／redirect／其他錯誤回空的錯誤回應，不進 OpenNext 或 WordPress fallback。無新 Worker，Router 不變。
6. 同一次受保護 Production Deploy：Validate build → packaging／audit／tracking check → Preflight → 原有 upload／activation 順序。既有 artifact／hash／Secret／main-only／reviewer／concurrency 保護不變。Platform 階段透過既有唯讀 binding probe 驗證實際資產；最後公開 smoke 比對 manifest、JS／CSS bytes/hash、MIME／cache、零 redirect 及缺檔 404，成功才保存 `production-verified.trackingAssets`。`production-results` 保留 `.next/attribution-entry` receipt／原始 pair。

Static Assets 與 Worker 同版本發布；`run_worker_first=true`／ASSETS 行為與 header 處理依 [Cloudflare binding 文件](https://developers.cloudflare.com/workers/static-assets/binding/)及 [header 文件](https://developers.cloudflare.com/workers/static-assets/headers/)。跨請求仍可能跨越部署邊界；content-addressed 配對與 SRI 使錯版失敗，而非把不同版拼接。

## WPCode 一次性安裝（由有權維運人員操作）

先備份當前 WPCode 與真正頁尾模板。**保留現有 llms.txt Snippet 不變。** 不安裝額外 CMP，不恢復舊無條件 Google Tag，不加入 GTM Container。此操作不由本 PR 直接執行。

### WPCode Header 完整 HTML

待上述正式資產 smoke 通過後，只貼一次：

```html
<link rel="stylesheet" href="https://lilaiireland.com/assets/tracking/attribution-entry.css">
<script type="module" src="https://lilaiireland.com/assets/tracking/attribution-entry.js"></script>
```

`type="module"` 預設延後至 HTML 解析完成才執行，body 已可用，不加 async。真正 CSS 由 loader 固定同版並等候載入，不需維運每版手動更換 URL 或 SRI。若 WordPress 有 JS 合併、delay／defer 重寫、移除 type=module、CSS 合併或資產代管，將 `/assets/tracking/` 排除在這些改寫之外；不可把 runtime inline 進 WordPress HTML 快取。核對現有 CSP 允許同源 module／stylesheet，不能用放寬第三方或關閉 CSP 作為解法。

### WPCode Body／Footer

**均維持空白，不使用該區域新增腳本或任意 body 尾端按鈕。** Header 已提供完整引用，Footer 不需重複貼 JS。頁尾設定入口必須安裝到真實政策連結區，方式如下。

### 真正頁尾的 Cookie 設定入口

Repository 無正式主題模板，不能猜 selector。維運於 WordPress 目前實際使用的主題 Footer／Site Editor／頁尾政策選單支援的 HTML 區，放在隱私權政策連結旁；套用該政策連結區已有的字型、顏色與 focus-visible 規則：

```html
<button type="button" onclick="window.dispatchEvent(new Event('lilai:consent-open'))">Cookie 設定</button>
```

此按鈕不得 fixed／sticky／浮動；保留鍵盤 Tab、Enter／Space 與可見焦點。若現有 CSP 不允許 inline handler，由主題維護者在既有可用的事件接線檔呼叫同一 `window.dispatchEvent(new Event('lilai:consent-open'))`，不要新增 cookie writer 或猜全站 selector。驗證所有載入 entry 的模板（文章、分類、搜尋、商品及敏感模板）均有實際頁尾入口，不能只在某篇文章加一次。

成功接受、拒絕或自訂儲存後 Banner 完全消失；頁尾可重開、讀回及撤回。主介面只有「拒絕非必要／自訂設定／接受全部」，自訂仍只有三用途與「儲存我的選擇」。沿用 PR #119 必要儲存錯誤提示、安全停止與 Google／Meta 故障隔離；沒有第四個按鈕、用途、浮動入口或 Meta 額外提醒。

## 快取、版本與回滾

- Stable JS／CSS／manifest 都是 `no-store`，不使用 immutable；版本目錄的 pair immutable。WordPress HTML 可保留穩定外部引用，不鎖住某個 bundle hash。不要在 WP 快取／最佳化器把引用轉成舊內容的合併檔。
- 首次安裝或更動 Snippet／Footer 後，用目前已安裝的 WordPress 快取工具清除相關文章、分類、搜尋、商品／政策頁及頁尾模板快取。未盤點工具名稱，這裡不杜撰按鈕或外掛 selector。
- 若既有 Cloudflare Cache Rules 曾對 `/assets/` 強制 Edge TTL，維運先核對本 namespace 的 `no-store` 未被覆寫；必要時依既有權限人工精確 purge stable 三 URL 與受影響 WordPress HTML，不以全站 Cookie／Attribution Reset 補救。版本化 URL 正常不需 purge；若 bytes/hash 不符，停止安裝／發布驗收，不能忽略 SRI。
- 每次正常 Production Deploy 自動更新入口及配對，不需修改 WPCode。新開文件重新請求 stable JS；已開啟分頁、bfcache、離線或自有 Service Worker 可能繼續跑舊程式，部署不會強制更新所有分頁。
- 既有 Production Rollback 仍用可信 before／verified artifacts 恢復既有 Worker versions，不新增版本服務。`before` 延續前次 tracking evidence；回復有 receipt 的版本後，驗證目標 pair／MIME／cache／hash。無 receipt 的歷史版本會明確警告，不能宣稱 WordPress 量測已恢復；由人工核對 snippet 與目標資產相容性，必要時暫停 WordPress 引用，不能恢復無條件 tag。
- 舊 loader 正要載入 pair 時若遇跨版／回滾而該 hash 不存在，404／SRI 使其不掛載，重新載入文件取得入口；不 fallback 到其他版本。這會暫時失去該文件量測／Banner，不影響必要服務，也不重設 cookie／歷史。部署及回滾交界需人工覆蓋此情境。
- 沿用 [PR #119 SOP](meta-assessment-119.md#已接受的發布與回滾-sop)。Meta disabled；不支援 Meta 的舊 Bundle 在沒有新版觀測前「撤回→寫回相同位元」仍不可辨識，輪詢不保證消除。相容回滾核對後可沿用 Notice；不相容回滾先停 Pixel／CAPI，保留 Google／CRM／合法歷史，恢復後重新啟用 Meta 前升級 Meta 專屬 Notice（例如 v1→v2）並透過原 Banner 取得必要授權。

## Google、功能性網址及 WooCommerce

保留 `G-06M3GS0WS0`、`AW-17610996814`、Google Basic Consent Mode、原 Signals／Enhanced Conversions／User-Provided Data／labels／事件及成功 ACK 去重。無授權時可有本地 gtag stub／denied 命令，但不能有 Google vendor 網路載入、未授權量測或非必要 Google cookie；因此 `typeof window.gtag` 單獨不足以判定是否違規載入。

WordPress 掛載容器只識別 standalone，不改資料契約。安全公開文章可在對應授權後載入一份 Google Tag、每文件一筆 GA4 PageView；廣告／分析用途分開。不新增 WooCommerce purchase／add_to_cart 轉換或 Meta 全站事件。

現有 Google 會在允許載入 SDK 前處理不安全 URL；WordPress 的 URL 屬於原站功能，本票採保守處理：**若清理會改變目前 query／anchor，該文件不載入量測，也不改網址；唯一例外是已知廣告專用 `fbclid`，會在 Google 載入前移除，且不會傳給 Google，單獨移除此參數不阻止 PageView。** 既有安全 `p`／`page_id`／`s`／UTM 等規則不放寬，安全 referrer 規則保留。不安全來源、登入／帳戶／付款／結帳路徑仍不量測。WooCommerce `woocommerce`／`woocommerce-page` body 模板保持不量測；包含商品變體、購物車、分頁等未知功能參數的文件亦不量測，功能參數保持原樣。自訂 commerce 模板的實際 class／URL 仍須維運盤點，不宣稱涵蓋所有第三方 checkout。

`document.referrer` 是 Google SDK 可直接讀取的瀏覽器資料。若原始 Referrer 含 `fbclid`，或含 gclid／其他 Google Ads Click ID 而目前沒有有效廣告授權，整頁維持 fail-closed，不載入 Google；只清空 `page_referrer` 不足以解除此限制。乾淨自然搜尋／站內 Referrer 與已核准的行銷參數照常量測。Meta `site_source_name` 長數字 UTM 目前限定接受 `fb`／`ig`／`msg`／`an`（另保留既有 `facebook`／`instagram`／`meta` 別名）；其中 `msg` 與 `an` 分別涵蓋 Messenger 與 Audience Network，其他未知來源不會取得長數字例外。此白名單只影響共用行銷驗證，不新增 CRM 欄位。

一個結果是：WordPress 廣告入口若帶 raw Google Click ID，但使用者僅允許分析，該文件會先不載入 Google（不能移除功能網址，也不能把未授權 raw ID 暴露給 SDK）；安全的後續完整導航可恢復已授權分析。這是資料最小化限制，不是擴大授權。

不量測文件不等於撤回，不能因此清除仍有效 Google Cookies。真正拒絕／撤回依原目的清理、Google 儲存失敗仍當頁安全停止。Loader error 只移除本 runtime 的 pending Google event，保留其他 Data Layer 物件；不清空 WooCommerce Data Layer。

Standalone 發現已有 Google／GTM script 時，不啟動第二份 shared Google sender並 console 提示人工盤點；不移除或停用外掛。這不能防止外掛較晚才注入 tag，也不能讓既有未授權 sender 自動合法化。安裝前及模板驗收時列出 WPCode、Rank Math、GTM Kit、主題、付款／行銷外掛的實際 sender、觸發時點、Data Layer 依賴與保留方案；Rank Math Analytics Code 維持 OFF、舊無條件 tag 維持移除，GTM Kit 本票不變。若仍有獨立 Container／電商事件依賴，停止宣稱統一驗收完成，交營運核准個別處理，不刪除 Data Layer 或擅改電商。

## V3.1 公開政策與內部契約

| 項目 | 保持值 |
| --- | --- |
| CRM Consent | v2 |
| Google Consent Release | google.v3 |
| Attribution Release／提交告知證據 | agreement-reference.v2.1 |
| Attribution History | attribution.v2；`lilai_attribution_v1` storage key |
| Meta Notice | meta-assessment.notice.v1 |
| Meta Release | disabled |

Repository 的現行 Banner／Footer／評估／Signup 連到既有 `/agreement/`，沒有需改寫的公開 V3.0／V3.1 顯示。內部 `privacyNoticeVersion` 是歷史證據／契約，不能替換成公開 V3.1，不回填歷史提交。

公開政策 V3.1 由營運另行審查、更新 WordPress `/agreement/`，沿用 [PR #119 補充草稿](meta-assessment-119.md#隱私權政策補充段落待營運確認並發布至-wordpress-agreement)。本 PR 不修改正文、生效日或正式政策，不宣稱尚未發布版本已生效。一般部署或公開政策升版都不重設有效同用途授權、GA4 ID／cookies 或歷史；Touch 180 天／Click ID 90 天仍從原 UTC 計算，不滑動延長。Google 有效授權繼續運作；Meta 新用途仍須獨立 Notice 確認。

Meta 正式啟用須另行核准：V3.1 確認已公開、所有正式授權介面／舊快取／既有分頁與實際資料處理一致、Google／Meta 故障隔離及拒絕／撤回／資料最小化受控驗收完成。此票不設定 `META_ASSESSMENT_ACCESS_TOKEN`，不修改正式環境變數；`NEXT_PUBLIC_META_ASSESSMENT_RELEASE=disabled` 不變。

## Chrome Console 唯讀核對

以下只讀取該瀏覽器頁面與資產，不寫 Cookie／Storage、不派送授權事件、不提交表單、不呼叫 collection。不要公開貼上完整 Data Layer、聯絡資料或 raw Click ID。

```js
(() => {
  const cookieNames = document.cookie.split(';').map(x => x.trim().split('=')[0]);
  const history = JSON.parse(localStorage.getItem('lilai_attribution_v1') || 'null');
  const commands = (window.dataLayer || []).filter(x => x && x[0] === 'event');
  return {
    sharedContainers: document.querySelectorAll('#lilai-shared-consent').length,
    bannerVisible: !!document.querySelector('#lilai-cookie-title'),
    nativeOwner: !!document.getElementById('lilai-google-consent-default'),
    assetVersion: window.__lilaiTrackingLoader || null,
    trackingAssets: [...document.querySelectorAll('script[src],link[rel="stylesheet"]')]
      .map(x => x.src || x.href).filter(x => x.includes('/assets/tracking/')),
    googleScripts: [...document.scripts].map(x => x.src)
      .filter(x => /googletagmanager\.com|google-analytics\.com/.test(x)),
    cookiesPresent: cookieNames.filter(x => /^lilai_|^_ga|^_gcl_|^_gac_/.test(x)),
    attributionVersion: history?.version,
    touches: history?.touches?.map(x => ({ id: x.touch_id, capturedAt: x.source_captured_at })),
    queuedPageViews: commands.filter(x => x[1] === 'page_view').length,
    googleAdsConversions: commands.filter(x => x[1] === 'conversion').length,
    dataLayerObjectEvents: (window.dataLayer || []).filter(x => x && typeof x.event === 'string').map(x => x.event)
  };
})()
```

實際資產 hash／版本核對（GET，與該次 `production-verified.trackingAssets`／`production-results` receipt 比較，不只信任當下 manifest）：

```js
await (async () => {
  const base = 'https://lilaiireland.com';
  const response = await fetch(base + '/assets/tracking/manifest.json', { cache: 'no-store', redirect: 'error' });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error('Invalid manifest');
  const m = await response.json();
  const checks = [];
  for (const file of m.assets) {
    if (!/^\/assets\/tracking\/(?:[a-f0-9]{64}\/)?attribution-entry\.(js|css)$/.test(file.url)) throw Error('Unexpected asset URL');
    const r = await fetch(base + file.url, { cache: 'no-store', redirect: 'error' });
    const bytes = await r.arrayBuffer();
    const sha256 = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
    checks.push({ url: file.url, status: r.status, mime: r.headers.get('content-type'), cache: r.headers.get('cache-control'), matches: r.ok && sha256 === file.sha256 && bytes.byteLength === file.bytes });
  }
  return { commit: m.commit, build: m.nextBuildId, version: m.version, attribution: m.release, google: m.googleConsentRelease, meta: m.metaAssessmentRelease, checks };
})()
```

`queuedPageViews` 是本地命令計數，不是 Google 收件或 exactly-once 證據；`assetVersion` 只代表此文件載入的入口版本，不能宣稱所有已開分頁都更新。

## 人工安裝／正式驗收清單（尚未執行）

1. CI 與獨立 Review 通過、依既有流程核准 main／Production Deploy；核對實際 manifest commit、Next Build ID、pair hashes、release markers、MIME、cache／零 redirect、未知檔案 404。不得只看 WordPress script tag 出現便宣稱整合成功。Next／Signup 必須原生 owner、無 standalone 下載／第二個容器。
2. 人工盤點每種 WP 模板的 sender／GTM Kit／Data Layer／功能與 namespace 碰撞，保留 Rank Math Analytics Code OFF／llms snippet／其他功能。確認真正頁尾位置及鍵盤接線，再安裝上述 Header／頁尾 HTML、清相關快取。
3. 全新無痕文章：未選擇／拒絕時無 Google vendor／collection／非必要 cookies；三操作三用途正確；成功儲存後 Banner 完全消失，無浮動入口。頁尾可重開／撤回，blocked cookie 儲存保留錯誤而非假成功。接受分析才有允許的 PageView；僅廣告不送 GA4 PageView，個人化依原相依。
4. 使用隔離合成來源 WordPress 文章附五欄 UTM／既有 Google Click ID → 接受對應用途 → `/consult` → `/language-school-signup/?intent=consultation`／`direct_application`。另以 `utm_source=ig&utm_medium=paid_social&utm_campaign=120210123456789&utm_content=120230987654321&utm_term=120220123456789&fbclid=synthetic_fbclid` 驗證真實 Meta 參數形狀：五個 UTM 可進 Attribution 與 GA4 Campaign，WordPress PageView 正常，URL 清理只移除 `fbclid`；Touch 只建立一次，內部跳轉不覆蓋來源，原有效 Google Cookies 保留。確認 `fbclid` 不在 Google payload、Attribution History 或任何提交資料；僅分析授權不得把未獲廣告授權的 gclid／其他 Click ID 傳給 Google。另驗既有廣告授權下 gclid 仍可用。拒絕／撤回不送未授權量測，並回歸敏感 URL／個資、登入與帳戶頁、搜尋／分頁／商品變體／購物車／結帳功能參數。DevTools Application 僅檢視合成資料；不提交正式表單。不把站內來源當新的外部 campaign，不新增自然搜尋 CRM 資料。
5. 既有有效 v2／v3 使用者先進 WP，無不必要 Banner／cookie 重寫／ID reset；頁尾主動改用途／撤回後停止並依目的清理，後續導航不復活撤回資料。Meta disabled 時無新 Notice 或 Pixel／CAPI 事件。
6. 真實搜尋、分頁、錨點、商品變體、加入購物車、結帳、帳戶、付款、登入及公開文章功能回歸：網址／hash 不被改寫、原 Data Layer 保留，敏感／不安全頁面不量測。驗收不送出付款、不提交正式客戶資料；第三方晚載 sender 必須另外確認。既有 Google withdrawal CSP 會停止本文件 vendor；含其他第三方腳本的文章模板仍需確認必要功能不受影響，Woo 模板不載 vendor。
7. 1440／768／390／375／320px：原 Banner 排版、換行／overflow、focus-visible、三選擇、頁尾重開、console／hydration；WordPress theme 全域樣式／canonical tokens 的實際相容性待確認，不能以合成 DOM 代替真實視覺驗收。
8. 經授權的 Tag Assistant：於 `tagassistant.google.com` 連線安全公開文章、只對自己的裝置開啟 debug session，驗證 consent 前後及 GA4 PageView，核對只有一份官方 tag、原 IDs／Consent／Signals／EC 設定。不點或提交轉換測試。於 GA4 Admin → Data display → DebugView 選取自己的 Debug Device，核對實際目的地、PageView location/referrer 與拒絕／撤回；完成後 Stop Debugging。既有程式保留 `_dbg=1`／`gtm_debug=x` 這類旗標，但單靠 query 不保證 DebugView 已啟用，不另加 config／事件來補測。缺事件時保留 HTTP／Consent 診斷，不靠重送正式轉換補救。依 [Google DebugView 說明](https://support.google.com/analytics/answer/7201382)及 [Tag Assistant 操作](https://support.google.com/tagassistant/answer/10039345)；這些操作另由營運安排，不是本 PR 已執行證據。
9. V3.1 由營運審查發布並記錄實際日期／接收方與全站用途；不能因政策升版修改內部證據或重置歷史。Meta 正式啟用仍另行核准，需滿足 #119 正常發布／回滾 SOP。

## CI 覆蓋與未執行項目

既有 Production validation 增加／沿用：`tests/production/*.test.mjs`、`tests/production/tracking-assets.test.ts`、`tests/attribution/*.test.ts`、原 Proxy／Google／Meta／UI 回歸；正式 build 後檢查實際打包 manifest／pair／hash／release。隔離 fixtures 覆蓋 source／distributed 篡改、marker 不符、SRI／CSS 成功前不掛載、缺檔／錯 MIME／cache／redirect、原 Router ownership／HEAD／拒絕 POST、native 不重掛、WordPress 五 UTM → Next → Signup／原 TTL、用途分離／拒絕撤回／無重複 tag／PageView／Touch、功能網址與有效 cookies 保護、既有 Data Layer 不清空。原 browser fixture 的 analytics-only＋raw gclid 預期同步為安全不載 vendor。

依使用者指示，未執行本地測試、Build、Lint、Typecheck、瀏覽器或額外 QA；不宣稱測試 PASS、正式量測恢復或收件成功。沒有修改 GAS、資料庫／表單契約、CRM／Notion、PDF／Email／Queue／Retry／Fallback／Checkpoint、Google IDs／labels、活動或正式 WordPress 設定；未合併、部署、安裝 Snippet、設定正式憑證或啟用 Meta。
