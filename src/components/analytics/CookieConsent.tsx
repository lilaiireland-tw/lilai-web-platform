"use client";

import { useEffect, useState } from "react";
import {
  ACCEPTED_PREFERENCES,
  CONSENT_CHANGE_EVENT,
  CONSENT_OPEN_EVENT,
  ATTRIBUTION_NOTICE,
  REJECTED_PREFERENCES,
  readCurrentConsentCookie,
  saveConsentCookie,
  type ConsentPreferences,
} from "@/lib/analytics/consent";
import { startGoogleMeasurement } from "@/lib/analytics/google-measurement";
import styles from "./cookie-consent.module.css";

export function CookieConsent({ productionDeployment }: { productionDeployment: boolean }) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences>({ ...REJECTED_PREFERENCES });

  useEffect(() => {
    const stopGoogle = startGoogleMeasurement(productionDeployment);
    const saved = readCurrentConsentCookie(document.cookie);
    if (saved) {
      setPreferences(saved);
    } else {
      setOpen(true);
    }
    setReady(true);
    const reopen = () => { setOpen(true); setCustomize(true); };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => { window.removeEventListener(CONSENT_OPEN_EVENT, reopen); stopGoogle(); };
  }, [productionDeployment]);

  function save(preferencesToSave: ConsentPreferences) {
    const normalized: ConsentPreferences = {
      ...preferencesToSave,
      personalization: preferencesToSave.advertising && preferencesToSave.personalization,
    };
    saveConsentCookie(document, normalized);
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
    setPreferences(normalized);
    setCustomize(false);
    setOpen(false);
  }

  if (!ready) return null;
  if (!open) return <div className={styles.positioner}><button type="button" className={styles.reopen} onClick={() => { setOpen(true); setCustomize(true); }}>Cookie 設定</button></div>;

  return (
    <div className={styles.positioner}>
      <section className={styles.panel} aria-labelledby="lilai-cookie-title" aria-describedby="lilai-cookie-description">
        <h2 id="lilai-cookie-title">Cookie 與隱私設定</h2>
        <p id="lilai-cookie-description">
          我們使用必要的網站功能及經你同意的分析、廣告量測與個人化設定。
          你可以拒絕非必要項目，或自訂允許的用途。
          拒絕或撤回不影響報名、諮詢及完整免費評估報告，也不影響你的獨立 Email 行銷選擇。
          詳情請參閱 <a href="/agreement/" target="_blank" rel="noopener noreferrer">隱私權政策</a>。
        </p>
        <p className={styles.note}>{ATTRIBUTION_NOTICE}舊版同意不會自動延伸為新版用途授權。</p>
        {customize && (
          <fieldset className={styles.preferences}>
            <legend>選擇允許的用途</legend>
            <label>
              <input type="checkbox" checked={preferences.analytics} onChange={event => setPreferences(current => ({ ...current, analytics: event.target.checked }))} />
              <span>網站分析：經你同意後，保存 UTM、入口安全路徑與接觸歷史，可將來源、成功提交與內部服務紀錄關聯，衡量招生成效。</span>
            </label>
            <label>
              <input type="checkbox" checked={preferences.advertising} onChange={event => setPreferences(current => ({ ...current, advertising: event.target.checked, personalization: event.target.checked ? current.personalization : false }))} />
              <span>廣告量測：經你同意後，使用 Click ID（gclid、gbraid、wbraid，最長 90 天）、非原始廣告訊號摘要及轉換識別碼，關聯來源與成功提交。</span>
            </label>
            <label>
              <input type="checkbox" checked={preferences.personalization} disabled={!preferences.advertising} onChange={event => setPreferences(current => ({ ...current, personalization: event.target.checked }))} />
              <span>個人化廣告：依相關授權提供更符合興趣的廣告，可與分析、量測分別選擇。</span>
            </label>
          </fieldset>
        )}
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
