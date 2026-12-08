import { contactNavigation, footerNavigation, policyNavigation, serviceNavigation } from "@/config/navigation";
import { Brand } from "./Brand";
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { isProductionDeployment } from "@/lib/deployment";
import { Navigation } from "./Navigation";
import styles from "./layout.module.css";

export function Footer() {
  return (
    <footer className={styles.footer} id="resources">
      <div className={`ds-container ds-container--wide ${styles.footerGrid}`}>
        <div><Brand inverse /><p>一起把夢，過成生活 ☘️</p></div>
        <div><h2>認識哩來</h2><Navigation links={footerNavigation} label="頁尾主要導覽" /></div>
        <div><h2>開始規劃</h2><Navigation links={serviceNavigation} label="常用服務" /></div>
        <div><h2>聯絡我們</h2><Navigation links={contactNavigation} label="社群與聯絡方式" /></div>
      </div>
      <div className={`ds-container ds-container--wide ${styles.footerBottom}`}>
        <small>© {new Date().getFullYear()} 哩來愛爾蘭 Lilai Ireland</small>
        <Navigation links={policyNavigation} label="相關政策" />
        {isProductionDeployment() ? <CookieSettingsButton className={styles.cookieSettings} /> : null}
      </div>
    </footer>
  );
}
