"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { startAttributionCapture } from "@/lib/analytics/attribution";
import { GOOGLE_CONTEXT_CHANGE_EVENT } from "@/lib/analytics/google-measurement";

export function AttributionCapture() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const stop = startAttributionCapture();
    window.dispatchEvent(new Event(GOOGLE_CONTEXT_CHANGE_EVENT));
    return stop;
  }, [pathname, search]);
  return null;
}
