# #69 人工台帳模板

配合 [操作手冊](../data-retention-rights-69.md) 使用；這是欄位規格與空模板，沒有建立正式 Google Sheets／Notion。建議於既有受限管理檔插入三張獨立工作表，**不得匯入原收件表／Queue**。每個下列欄名各佔一欄，日期儲存為文字；不把空值填 0／今天／false。清單仍屬個資，真實填寫只在受限副本，禁止提交 GitHub。

## RetentionReview：客戶＋保存類別一列

| 欄名 | 填法 |
| --- | --- |
| caseRef | 內部操作案件號，非新增追蹤身份 |
| customerRef | 既有學生 ID；無則受限對照碼，不能用 touch_id |
| verifiedEmails | 最少必要 Email；多信箱關聯須證據 |
| identityEvidenceRef | 關聯核實方法／受限證據參照，不放證件 |
| submissionRefs | namespace＋submissionId／ST，含全部相關表單／歷史 importId |
| firstReceivedAt | 最早可信後端 UTC；未知空白 |
| firstReceivedDateTaipei | Asia/Taipei 曆日 YYYY-MM-DD；未知空白 |
| dateEvidenceRef | 原始欄／可信格式／時區／批次核實；同客缺未知較早紀錄需標疑慮 |
| dateStatus | verified／date_review |
| retentionClass | unconverted／formal_service／contract_finance／legal_hold／consent_suppression／anonymous／working_copy |
| retentionDueOn | 12 曆月到期日或核准另類期限；YYYY-MM-DD，未知空白 |
| nextRawClickDueAt | 最早尚未處理 touch 的 90 天 UTC；各 touch／副本另列 StoreActions |
| serviceOrLegalException | yes／no／unknown，不以 CRM status 自動判定 |
| exceptionScope | 精確資料子集／用途，不可填全部永久 |
| exceptionBasisRef | 法源／契約／必要性核定證據，缺則待核 |
| exceptionUntilOrReviewAt | 確定期限或待核的下一複核時間，不等於無限保存 |
| activeWork | yes／no／unknown，含 Queue／greeting／D1／重送 |
| activeWorkRefs | jobId／原列位置／狀態／查核 UTC／owner；真實參照受限 |
| suppressionEvidenceRef | contact／marketing 現行 gate、ledger、外部清單及保留欄核對 |
| owner | 實際操作人及代理 |
| reviewStatus | proposed／date_review／blocked_active_work／blocked_compatibility／approved／partly_completed／completed／exception |
| reviewer | Alex 或實際核准人 |
| approvalRef | 具體 store／欄位／物件差異核准參照 |
| decision | delete／anonymize／retain_exception／clear_raw_only／hold |
| reason | 期限、請求、必要性、阻擋原因 |
| actionAt | 實際操作 UTC，未做空白 |
| resultEvidenceRef | 各 StoreActions 驗證結果／受限證據；不放 raw ID |
| nextReviewAt | 未解項／例外／副本下次追蹤時間 |

## RightsRequests：請求一列（不同目的可拆子案件）

| 欄名 | 填法 |
| --- | --- |
| requestRef | 內部案件號 |
| receivedAt | 原受理 UTC，不能因轉交／補件重置 |
| channel | 核實的 Email／LINE／其他原管道 |
| replyChannelRef | 已核實回覆對象的受限參照 |
| customerRefAndSubmissions | 客戶／已核實關聯提交，指向 RetentionReview |
| requestType | access／copy／correct／withdraw_contact／unsubscribe_marketing／withdraw_tracking／erase／restrict／object／portability／other |
| scope | 原請求摘要、目的／儲存點／期間，不貼全文敏感資訊 |
| identityStatus | pending／verified／reasonable_doubt／agent_authority_pending |
| identityMethodEvidenceRef | 必要且適度的核實方法／結果／代理授權證據參照 |
| applicableLawEvidenceRef | Alex／法律核定之法域／條文有效版本／依據；未知明寫 pending |
| originalDueAt | 各適用期限及來源，混合請求分列；未明先按較早可能期限排內部日期 |
| internalTargetAt | 內部較早目標，不代替法定期限 |
| extensionReasonAndApproval | 必要理由、核准人／證據，不自動延期 |
| extensionNoticeAt | 原期限內已通知的 UTC，未通知空白 |
| revisedDueAt | 有效核定的新期限，保留原期限 |
| ownerAndBackup | 受理人／代理，決策負責人 |
| immediateStopAt | 先停爭議行銷／聯繫的 UTC 與範圍 |
| storeActionRefs | 第三表逐 store 的 found／not_checked／blocked 結果 |
| recipientNotificationRefs | 下游更正／刪除／限制通知與回覆，不能只通知就填完成 |
| exceptionsAndResiduals | 留存子集、依據／期限，未解工作／備份／已寄副本限制 |
| suppressionAndRestoreCheckRef | 原列／ledger／外部抑制、重填／恢復不復活驗證 |
| status | received／identity_review／searching／awaiting_approval／processing／partly_completed／replied／closed |
| reviewerAndDecisionRef | 決策核准／拒絕或例外理由及適用申訴／救濟核對 |
| repliedAt | 實際回覆 UTC、交付範圍／受限證據參照 |
| closedAtAndNextReviewAt | 結案或仍需追蹤的時間；partial 不能宣稱全刪 |
| logRetentionBasisAndReviewAt | 本台帳自身必要保存依據／複核日，不永久保留核實副本 |

## StoreActions：每個 store／物件／touch／動作一列

| 欄名 | 填法 |
| --- | --- |
| actionRef | 唯一人工處置編號 |
| caseOrRequestRef | 對應前兩表 |
| storeAndOwner | 手冊清單中的儲存點、持有人／代理 |
| privateLocator | 最少必要受限檔案／原列／ID 參照，不放公共 issue |
| submissionRefAndTouchId | 關聯提交、touch_id（legacy 留空） |
| dataClassAndFields | 原／衍／服／抑，精確 scalar／JSON 欄／副本範圍 |
| capturedAtAndRawDueAt | 各 touch 原 UTC＋90 天，未知明標，不用副本建立日 |
| searchAtAndScope | 唯讀查詢時間、關鍵字／全部分頁／版本／垃圾桶範圍 |
| discoveryStatus | found／not_found／not_checked／blocked |
| queueAndReplayCheck | active／unknown／verified_inactive、原 row／job／checkpoint 對照及安全窗口證據 |
| proposedActionAndReason | 具體刪欄／匿名化／保留／撤鏈／hold 與原因 |
| beforeAfterSpecRef | 精確前後值的受限對照；不增加公共 raw 副本 |
| approvalRef | 具體動作核准，沒核准不做 |
| backupRefAndExpiry | 可讀可復原備份／ACL／期限；到期 raw 不可因備份重新延長 |
| actionAtAndOperator | 真正執行 UTC／人，未做空白 |
| validationAndEvidenceRef | 核對人、物件／欄位數、JSON 有效、報表不變、suppression 等證據 |
| remainingCopiesAndLimits | 不可控收件副本／版本／third-party logs／工作阻擋 |
| restoreRestrictions | 禁止復活 grant／已刪／過期 raw／重播；最新台帳參照 |
| statusAndNextReviewAt | proposed／approved／blocked／partly_completed／completed／exception；下一處理時間 |

使用前：在副本貼入各欄名並造一筆 `.test` 假資料，確認文字日期／空值／中文／多行與存取權限；不要開啟可將內容轉為公式的自動轉換。正式表的建立、匯入及權限變更仍須 Alex 另行核准，本票未做。
