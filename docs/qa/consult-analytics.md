# Consult／Signup GA4 驗收

> Latest #106 operating decision: Google scope v3 requires renewed consent and
> reviewed `NEXT_PUBLIC_GOOGLE_CONSENT_RELEASE=google.v3` in addition to the
> unchanged CRM v2.1 marker. See [the policy/migration review packet](../google-consent-v3-review.md).
> Earlier v2/iframe/off-by-default feature instructions below are historical and
> do not authorize the expanded Google purposes. Do not deploy from them alone.

> Issue #106 candidate supersedes the iframe runtime and its HTML asset contract.
> Use [the #106 architecture, blockers and acceptance runbook](../google-tag-106.md).
> Current shared-entry builds contain JS/CSS/manifest only; old frame hashes below
> are historical rollback evidence, not required new-build assets. No release is
> approved until the #106 privacy and real Google acceptance gates pass.

最新規格、目的矩陣、成功識別碼與 Google 後台操作見 [#80 runbook](../google-basic-consent-80.md)，取代先前單一 AW loader／v1 Google consent／原生完整 URL-referrer 敘述。

既有 consult_form_start、consult_step_view、consult_step_complete、consult_validation_error、consult_submit_attempt、consult_submit_success 保留。step_number 限 1–5，各階段 view／complete 不重複；attempt 允許明確重試。GA4 只在 analytics v2 送出，Ads 只在 advertising v2 送出。

成功必須有效後端 ACK，GA4 帶原提交 UUID／Signup ST reference 的 submission_id；Ads 帶同一評估 UUID 或 serviceType:ST-reference 的 transaction_id。保留三個獨立 label。缺 ACK、timeout、validation error、導航或 LINE click 均不當作成功。重整不從結果回放。

事件只包含白名單參數，不帶填答／PII／授權值／Job ID／token／history。Google runtime 使用安全 URL context 與空白 referrer，UTM 經驗證後映射 campaign_*，不把完整 URL 交給自動量測。GA4 page_view 由分析 runtime 以 send_page_view=false 加一筆明確安全事件產生，防止自動與手動雙送；session_start 仍由 GA4 自行產生。

先以 production Next build 執行 `npx.cmd playwright test --config playwright.consult-analytics.config.ts`。這些測試攔截所有網路，沒有正式後台收件證據。實際官方 tag 的網路測試另用 `playwright.google-basic-consent.config.ts`，仍攔截所有 collection。不要把 dataLayer 排隊當作送達證明。

人工驗收：GA4 step_number 可作低基數維度；submission_id 不設 User ID／常態高基數維度。依 Session source／medium／campaign 看漏斗，UTM content 使用內建 Session manual ad content。成功事件若設 Key event，不直接再匯入 Ads 當另一個 Primary；先完成 runbook 的 native／import／custom goal 去重盤點。正式受控提交與 DebugView 由 #67／Alex 核准執行。
