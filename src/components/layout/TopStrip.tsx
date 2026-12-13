"use client";

import { useEffect, useRef, useState } from "react";
import { topStripLink } from "@/config/navigation";
import { getStatus } from "@/content/events/december-departure-2026";
import { departureConfig, departureExpiresAt } from "@/content/events/december-departure-config";
import styles from "./layout.module.css";

export function TopStrip() {
  const [promoting, setPromoting] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      setPromoting(getStatus() === "active");
      const now = Date.now();
      const next = [Date.parse(departureConfig.publishedAt ?? ""), departureExpiresAt]
        .filter(time => time > now).sort((a, b) => a - b)[0];
      if (next !== undefined) timer = setTimeout(update, Math.min(next - now, 2147483647));
    };
    update();
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--site-top-strip-height", `${strip.current?.getBoundingClientRect().height ?? 28}px`);
    });
    if (strip.current) observer.observe(strip.current);
    window.addEventListener("pageshow", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("pageshow", update);
      document.documentElement.style.removeProperty("--site-top-strip-height");
    };
  }, []);
  const link = promoting ? {
    label: "12 月出發應援計畫｜完成諮詢，哩來請你喝星巴克，再抽全家禮物卡！立即了解 →",
    href: "https://lilaiireland.com/december-departure-2026/",
  } : topStripLink;
  return (
    <div ref={strip} className={styles.topStrip} data-site-top-strip="true" data-promoting={promoting}>
      <a href={link.href}>{link.label}</a>
    </div>
  );
}
