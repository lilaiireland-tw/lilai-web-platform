# Cookie v2／Google Basic Consent Mode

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

目前候選行為與完整授權矩陣以 [#80 runbook](../google-basic-consent-80.md) 為準；取代先前 Advanced Consent Mode、v1 Google 自動恢復及政策待核准敘述。

- Cookie v2／180 天已核准；v1 不升級新用途。
- 分析、廣告量測、個人化分開；個人化依賴廣告。
- React／WordPress entry 使用同一 purpose-gated owner，未選／拒絕不載相應 Google runtime，不送 denied cookieless pings。
- 撤回移除 runtime／待送 queue，來源歷史與提交快照仍由 #79 清理；不影響必要表單、完整評估或獨立 Email 選擇。
- 同意值不是正式安裝證據。#67 必須核對 WP／最終 Signup、現有 GTM/snippet 無旁路及已部署資產；沒有在本票改正式資源。

測試命令、網路驗證、後台操作、URL 安全與已知限制見 runbook。現有非 Google 影片等第三方仍依各元件既有規則處理，本文件不宣稱全面第三方阻擋或法律合規。
