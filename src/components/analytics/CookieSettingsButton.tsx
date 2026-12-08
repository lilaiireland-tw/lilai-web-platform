"use client";

import { CONSENT_OPEN_EVENT } from "@/lib/analytics/consent";

export function CookieSettingsButton({ className }: { className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>Cookie 設定</button>;
}
