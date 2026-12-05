"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { startAttributionCapture } from "@/lib/analytics/attribution";

export function AttributionCapture() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => startAttributionCapture(), [pathname, search]);
  return null;
}
