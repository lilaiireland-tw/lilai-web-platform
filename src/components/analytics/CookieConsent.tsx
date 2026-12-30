"use client";

import { useEffect, useRef, useState } from "react";
import {
  ACCEPTED_PREFERENCES,
  CONSENT_CHANGE_EVENT,
  CONSENT_OPEN_EVENT,
  ATTRIBUTION_NOTICE,
  REJECTED_PREFERENCES,
  readCurrentConsentCookie,
  type ConsentPreferences,
} from "@/lib/analytics/consent";
import { CONSENT_STORAGE_ERROR_EVENT, readGoogleConsentCookie, saveGoogleConsentCookie } from "@/lib/analytics/google-consent";
import { startGoogleMeasurement } from "@/lib/analytics/google-measurement";
import {
  META_ASSESSMENT_RELEASE,
  META_PAGEVIEW_RELEASE,
  readActiveMetaNotice,
  readMetaAssessmentConsent,
  readMetaAssessmentNotice,
  saveMetaAssessmentConsent,
  suspendMetaAssessmentMeasurement,
  invalidateMetaAssessmentNotice,
  startMetaAssessmentConsent,
} from "@/lib/analytics/meta-assessment";
import { startMetaPageViewMeasurement } from "@/lib/analytics/meta-pageview";
import styles from "./cookie-consent.module.css";

export function CookieConsent({ productionDeployment }: { productionDeployment: boolean }) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [metaSaveError, setMetaSaveError] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [preferences, setPreferences] = useState<ConsentPreferences>({ ...REJECTED_PREFERENCES });

  useEffect(() => {
    const stopMeta = startMetaAssessmentConsent();
    const stopGoogle = startGoogleMeasurement(productionDeployment);
    const stopMetaPageView = startMetaPageViewMeasurement(productionDeployment);
    const saved = readGoogleConsentCookie(document.cookie);
    const previous = readCurrentConsentCookie(document.cookie);
    if (saved || (previous && !previous.analytics && !previous.advertising)) {
      setPreferences(saved ?? { ...REJECTED_PREFERENCES });
      if (META_ASSESSMENT_RELEASE && saved?.advertising && !readActiveMetaNotice(document.cookie)) {
        // Existing Google purposes remain effective; no preselected new Meta grant.
        setPreferences({ ...saved, advertising: false, personalization: false });
        setOpen(true);
      }
    } else {
      setOpen(true);
    }
    setReady(true);
    const reopen = () => {
      opener.current = document.activeElement as HTMLElement | null;
      const current = readGoogleConsentCookie(document.cookie);
      const upgrading = !!(META_ASSESSMENT_RELEASE && current?.advertising && !readActiveMetaNotice(document.cookie));
      setPreferences(upgrading ? { ...current!, advertising: false, personalization: false } : current ?? { ...REJECTED_PREFERENCES });
      setSaveError(false);
      setMetaSaveError(false);
      setOpen(true);
      setCustomize(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => { window.removeEventListener(CONSENT_OPEN_EVENT, reopen); stopMetaPageView(); stopGoogle(); stopMeta(); };
  }, [productionDeployment]);

  useEffect(() => {
    if (open && customize) panel.current?.focus();
  }, [open, customize]);

  function save(preferencesToSave: ConsentPreferences) {
    const normalized: ConsentPreferences = {
      ...preferencesToSave,
      personalization: preferencesToSave.advertising && preferencesToSave.personalization,
    };
    const hadValidMetaConsent = readMetaAssessmentConsent(document.cookie);
    try {
      const current = readGoogleConsentCookie(document.cookie);
      if (!current || current.analytics !== normalized.analytics || current.advertising !== normalized.advertising || current.personalization !== normalized.personalization) {
        saveGoogleConsentCookie(document, normalized);
      }
      const saved = readGoogleConsentCookie(document.cookie);
      if (!saved || saved.analytics !== normalized.analytics || saved.advertising !== normalized.advertising || saved.personalization !== normalized.personalization) {
        throw new Error("consent_not_saved");
      }
    } catch {
      suspendMetaAssessmentMeasurement();
      try { invalidateMetaAssessmentNotice(document); } catch { /* Measurement remains blocked in this document. */ }
      window.dispatchEvent(new Event(CONSENT_STORAGE_ERROR_EVENT));
      window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
      setSaveError(true);
      return;
    }
    let metaFailed = false;
    try {
      if (!normalized.advertising) {
        invalidateMetaAssessmentNotice(document);
      } else if (!META_ASSESSMENT_RELEASE) {
        if (!readMetaAssessmentNotice(document.cookie)) invalidateMetaAssessmentNotice(document);
      } else {
        if (!hadValidMetaConsent) invalidateMetaAssessmentNotice(document);
        if (!readActiveMetaNotice(document.cookie)) {
          saveMetaAssessmentConsent(document, normalized);
          if (!readActiveMetaNotice(document.cookie)) {
            invalidateMetaAssessmentNotice(document);
            throw new Error("notice_not_saved");
          }
        }
      }
    } catch {
      suspendMetaAssessmentMeasurement();
      metaFailed = true;
    }
    // Wake other tabs immediately; never store the preferences or form values here.
    try { window.localStorage.setItem("lilai:consent-change", String(Date.now())); } catch { /* Runtime also polls the cookie. */ }
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    setPreferences(normalized);
    setMetaSaveError(metaFailed);
    if (metaFailed) { setSaveError(false); return; }
    setCustomize(false);
    setOpen(false);
    setSaveError(false);
    opener.current?.focus();
  }

  if (!ready || !open) return null;

  return (
    <div className={styles.positioner}>
      <section ref={panel} tabIndex={-1} className={styles.panel} aria-labelledby="lilai-cookie-title" aria-describedby="lilai-cookie-description">
        <h2 id="lilai-cookie-title">Cookie 與隱私設定</h2>
        <p id="lilai-cookie-description">
          經你同意後，我們會使用 Google 分析網站流量、使用者行為、行銷來源與表單漏斗；
          衡量廣告轉換，並將你主動提供的 Email／合格電話以雜湊方式交由 Google 進行轉換配對。
          另經個人化授權，可進行受眾、跨裝置分析、個人化廣告及再行銷。
          廣告量測包括 Google Ads、Meta Pixel 與 Meta Conversions API，用於轉換配對及廣告成效優化。
          {META_PAGEVIEW_RELEASE ? (
            <>Meta 會在可量測的公開頁面（含官網、活動頁、WordPress 公開頁面與文章、免費評估及語校報名公開頁）經由本站伺服器端 Conversions API 接收標準 PageView 頁面瀏覽事件、獨立事件 ID、事件時間與清理後的安全公開網址，並在免費評估首次成功收件時接收完成事件、去重 Event ID、事件時間、固定來源頁面及 User-Agent；經你確認本版告知並同意廣告量測後，我們也會主動向 Meta 提供訪客 IP 位址及有效的瀏覽器識別碼（fbp）、廣告點擊識別碼（fbc），用於廣告歸因、轉換配對及成效優化。本站會讀取或建立第一方識別碼，最長保存 90 天，一般瀏覽不延長期限；新的真實廣告點擊可更新 fbc。識別碼可在本站 WordPress、評估及語校報名頁間沿用；拒絕或撤回後停止蒐集、儲存及傳輸並清除本站管理的 Meta 識別碼。</>
          ) : (
            <>
              Meta 僅在免費評估首次成功收件時接收完成事件、去重 Event ID、事件時間、固定來源頁面及 User-Agent；
              {META_ASSESSMENT_RELEASE && <>經你確認本版告知並同意廣告量測後，我們也會主動向 Meta 提供訪客 IP 位址及有效的瀏覽器識別碼（fbp）、廣告點擊識別碼（fbc），用於廣告配對。本站會讀取或建立第一方識別碼，最長保存 90 天，一般瀏覽不延長期限；新的真實廣告點擊可更新 fbc。識別碼可在本站 WordPress、評估及語校報名頁間沿用；拒絕或撤回後停止蒐集、儲存及傳輸並清除本站管理的 Meta 識別碼。</>}
            </>
          )}
          Pixel 連線亦會提供 IP 位址及瀏覽器／裝置技術資訊，可能依瀏覽器設定使用第三方識別資訊。
          我們不主動將表單答案、姓名、Email、電話、CRM Job ID 或其他網址參數傳送給 Meta。
          你可以接受全部、自訂或拒絕非必要用途，並隨時從頁尾「Cookie 設定」撤回。
          拒絕或撤回不影響報名、諮詢及完整免費評估報告，也不影響你的獨立 Email 行銷選擇。
          詳情請參閱 <a href="/agreement/" target="_blank" rel="noopener noreferrer">隱私權政策</a>。
        </p>
        <p className={styles.note}>{customize && ATTRIBUTION_NOTICE}舊版同意不會自動延伸為新版用途授權。</p>
        {customize && (
          <fieldset className={styles.preferences}>
            <legend>選擇允許的用途</legend>
            <label>
              <input type="checkbox" checked={preferences.analytics} onChange={event => setPreferences(current => ({ ...current, analytics: event.target.checked }))} />
              <span>網站分析：使用 Google Analytics 分析流量、瀏覽與互動、表單漏斗及行銷來源；保存 UTM、入口安全路徑與接觸歷史，與成功提交及內部服務紀錄關聯。</span>
            </label>
            <label>
              <input type="checkbox" checked={preferences.advertising} onChange={event => setPreferences(current => ({ ...current, advertising: event.target.checked, personalization: event.target.checked ? current.personalization : false }))} />
              <span>廣告量測：使用 Google Ads、Meta Pixel 及 Meta Conversions API 衡量轉換、進行轉換配對及廣告成效優化。Google 使用公開頁面、來源、瀏覽器與 Click ID（最長 90 天）衡量廣告；成功提交後，將你提供的 Email／合格電話透過 Google 官方 Enhanced Conversions／User-Provided Data 機制雜湊配對。若同時允許分析，也用於 Google Analytics 的轉換配對；不傳送問卷答案或完整 CRM。{META_PAGEVIEW_RELEASE ? "Meta 僅接收上述經伺服器端傳送之公開頁面瀏覽（PageView）、免費評估完成事件、第一方識別碼（fbp／fbc，最長 90 天）及技術資訊，不接收我們主動提供的聯絡資料或問卷答案。" : "Meta 僅接收上述完成事件及技術資訊，不接收我們主動提供的聯絡資料。"}</span>
            </label>
            <label>
              <input type="checkbox" checked={preferences.personalization} disabled={!preferences.advertising} onChange={event => setPreferences(current => ({ ...current, personalization: event.target.checked }))} />
              <span>個人化廣告：允許 Google 受眾分析、個人化廣告及再行銷；同時允許分析時，也支援 Google Signals 與跨裝置分析。這與獨立的 Email 行銷選擇分開。</span>
            </label>
          </fieldset>
        )}
        {saveError && <p role="alert">無法儲存 Cookie 偏好，當頁 Google 與 Meta 量測已停止。請允許本站儲存 Cookie 後重試，確保撤回或變更可在後續頁面生效。你的選擇尚未成功儲存。</p>}
        {metaSaveError && <p role="alert">Google 偏好已儲存；Meta 新版確認尚未完成，Meta 量測保持停止。你的有效 Google 授權不受此錯誤影響，請允許本站儲存 Cookie 後重試。</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => save({ ...REJECTED_PREFERENCES })}>拒絕非必要</button>
          {customize ? (
            <button type="button" className={styles.secondary} onClick={() => save(preferences)}>儲存我的選擇</button>
          ) : (
            <button type="button" className={styles.secondary} onClick={() => setCustomize(true)}>自訂設定</button>
          )}
          <button type="button" className={styles.primary} onClick={() => save({ ...ACCEPTED_PREFERENCES })}>接受全部</button>
        </div>
      </section>
    </div>
  );
}
