import type { Metadata } from "next";
import { Suspense } from "react";
import { AttributionCapture } from "@/components/analytics/AttributionCapture";
import { isProductionDeployment } from "@/lib/deployment";
import { GoogleAdsHead } from "@/components/analytics/GoogleAdsHead";
import { CookieConsent } from "@/components/analytics/CookieConsent";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TopStrip } from "@/components/layout/TopStrip";
import styles from "@/components/layout/layout.module.css";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "./globals.css";
import "@/styles/primitives.css";

export const metadata: Metadata = {
  ...(!isProductionDeployment() ? { robots: { index: false, follow: false } } : {}),
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: `%s｜${SITE_NAME}`
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: absoluteUrl("/")
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: absoluteUrl("/"),
    images: [
      {
        url: absoluteUrl("/assets/lilai-logo.png"),
        width: 512,
        height: 512,
        alt: SITE_NAME
      }
    ]
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const productionDeployment = isProductionDeployment();

  return (
    <html lang="zh-Hant">
      <head>
        {productionDeployment ? <GoogleAdsHead /> : null}
      </head>
      <body>
        <Suspense fallback={null}><AttributionCapture /></Suspense>
        {productionDeployment ? <CookieConsent productionDeployment={productionDeployment} /> : null}
        <a className={styles.skipLink} href="#site-content">跳至主要內容</a>
        <TopStrip />
        <Header />
        <div id="site-content" tabIndex={-1} className={styles.content}>{children}</div>
        <Footer />
      </body>
    </html>
  );
}
