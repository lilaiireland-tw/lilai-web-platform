"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CONSENT_CHANGE_EVENT } from "@/lib/analytics/consent";
import { captureAttributionEntry, getAttributionTracker } from "@/lib/analytics/attribution";

export function AttributionCapture() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const tracker = getAttributionTracker();
    const sync = () => captureAttributionEntry(tracker);
    const storage = () => { tracker.sync(); };
    sync();
    window.addEventListener(CONSENT_CHANGE_EVENT, sync);
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, sync);
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", sync);
    };
  }, [pathname, search]);
  return null;
}
