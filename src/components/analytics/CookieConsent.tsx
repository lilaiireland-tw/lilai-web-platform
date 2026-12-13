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
import { META_ASSESSMENT_RELEASE, readMetaAssessmentConsent, saveMetaAssessmentConsent } from "@/lib/analytics/meta-assessment";
import styles from "./cookie-consent.module.css";

export function CookieConsent({ productionDeployment }: { productionDeployment: boolean }) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [preferences, setPreferences] = useState<ConsentPreferences>({ ...REJECTED_PREFERENCES });
  const [metaConsent, setMetaConsent] = useState(false);

  useEffect(() => {
    const stopGoogle = startGoogleMeasurement(productionDeployment);
    const saved = readGoogleConsentCookie(document.cookie);
    const previous = readCurrentConsentCookie(document.cookie);
    const metaSaved = META_ASSESSMENT_RELEASE ? readMetaAssessmentConsent(document.cookie) : null;
    setMetaConsent(metaSaved === true);
    if (saved || (previous && !previous.analytics && !previous.advertising)) {
      setPreferences(saved ?? { ...REJECTED_PREFERENCES });
    } else {
      setOpen(true);
    }
    setReady(true);
    const reopen = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setPreferences(readGoogleConsentCookie(document.cookie) ?? { ...REJECTED_PREFERENCES });
      setMetaConsent(META_ASSESSMENT_RELEASE && readMetaAssessmentConsent(document.cookie) === true);
      setSaveError(false);
      setOpen(true);
      setCustomize(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => { window.removeEventListener(CONSENT_OPEN_EVENT, reopen); stopGoogle(); };
  }, [productionDeployment]);

  useEffect(() => {
    if (open && customize) panel.current?.focus();
  }, [open, customize]);

  function save(preferencesToSave: ConsentPreferences, metaToSave: boolean) {
    const normalized: ConsentPreferences = {
      ...preferencesToSave,
      personalization: preferencesToSave.advertising && preferencesToSave.personalization,
    };
    try {
      saveGoogleConsentCookie(document, normalized);
      const saved = readGoogleConsentCookie(document.cookie);
      if (!saved || saved.analytics !== normalized.analytics || saved.advertising !== normalized.advertising || saved.personalization !== normalized.personalization) {
        window.dispatchEvent(new Event(CONSENT_STORAGE_ERROR_EVENT));
        setSaveError(true);
        return;
      }
      if (META_ASSESSMENT_RELEASE) {
        saveMetaAssessmentConsent(document, metaToSave);
        if (readMetaAssessmentConsent(document.cookie) !== metaToSave) {
          window.dispatchEvent(new Event(CONSENT_STORAGE_ERROR_EVENT));
          setSaveError(true);
          return;
        }
      }
    } catch {
      window.dispatchEvent(new Event(CONSENT_STORAGE_ERROR_EVENT));
      setSaveError(true);
      return;
    }
    // Wake other tabs immediately; never store the preferences or form values here.
    try { window.localStorage.setItem("lilai:consent-change", String(Date.now())); } catch { /* Runtime also polls the cookie. */ }
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    setPreferences(normalized);
    setMetaConsent(metaToSave);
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
          {META_ASSESSMENT_RELEASE && " 若另行允許 Meta 廣告量測，免費評估成功送出時才會將完成事件、去重編號、頁面及瀏覽器技術資訊交給 Meta。"}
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
              <span>廣告量測：使用公開頁面、來源、瀏覽器與 Click ID（最長 90 天）衡量廣告；成功提交後，將你提供的 Email／合格電話透過 Google 官方 Enhanced Conversions／User-Provided Data 機制雜湊配對。若同時允許分析，也用於 Google Analytics 的轉換配對；不傳送問卷答案或完整 CRM。</span>
            </label>
            <label>
              <input type="checkbox" checked={preferences.personalization} disabled={!preferences.advertising} onChange={event => setPreferences(current => ({ ...current, personalization: event.target.checked }))} />
              <span>個人化廣告：允許 Google 受眾分析、個人化廣告及再行銷；同時允許分析時，也支援 Google Signals 與跨裝置分析。這與獨立的 Email 行銷選擇分開。</span>
            </label>
            {META_ASSESSMENT_RELEASE && (
              <label>
                <input type="checkbox" checked={metaConsent} onChange={event => setMetaConsent(event.target.checked)} />
                <span>Meta 廣告量測：透過 Meta Pixel／Conversions API 記錄成功完成免費評估所需的事件及技術資訊。表單答案、姓名、Email 和電話皆不會傳給 Meta。</span>
              </label>
            )}
          </fieldset>
        )}
        {saveError && <p role="alert">無法儲存 Cookie 偏好，當頁 Google 量測已停止。請允許本站儲存 Cookie 後重試，確保撤回或變更可在後續頁面生效。你的選擇尚未成功儲存。</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => save({ ...REJECTED_PREFERENCES }, false)}>拒絕非必要</button>
          {customize ? (
            <button type="button" className={styles.secondary} onClick={() => save(preferences, metaConsent)}>儲存我的選擇</button>
          ) : (
            <button type="button" className={styles.secondary} onClick={() => setCustomize(true)}>自訂設定</button>
          )}
          <button type="button" className={styles.primary} onClick={() => save({ ...ACCEPTED_PREFERENCES }, META_ASSESSMENT_RELEASE)}>接受全部</button>
        </div>
      </section>
    </div>
  );
}
