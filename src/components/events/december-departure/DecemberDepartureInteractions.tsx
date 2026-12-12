"use client";

import { useEffect, type ReactNode } from "react";

export function DecemberDepartureInteractions({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.getElementById("lilai-dc2026");
    if (!root) return;
    const sticky = root.querySelector<HTMLElement>(".ldc-sticky");
    const update = () => {
      const consent = document.getElementById("lilai-cookie-title");
      root.classList.toggle("is-cookie-open", Boolean(consent));
      root.style.setProperty("--ldc-sticky-h", `${sticky?.getBoundingClientRect().height ?? 0}px`);
      let offset = 0;
      document.querySelectorAll<HTMLElement>("header, [data-site-top-strip]").forEach(element => {
        if (root.contains(element)) return;
        const style = getComputedStyle(element);
        if (["fixed", "sticky"].includes(style.position) && style.top !== "auto") {
          offset = Math.max(offset, (parseFloat(style.top) || 0) + element.getBoundingClientRect().height);
        }
      });
      root.style.setProperty("--ldc-anchor-offset", `${Math.round(offset) + 16}px`);
    };
    const toggle = (event: MouseEvent) => {
      const button = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>(".ldc-faq__btn, .ldc-faq__more") : null;
      if (!button) return;
      const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
      if (!panel) return;
      const open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      if (open) {
        const rect = button.getBoundingClientRect();
        const limit = window.innerHeight - (sticky?.getBoundingClientRect().height ?? 0) - 24;
        if (rect.bottom > limit) window.scrollBy({ top: Math.min(rect.bottom - limit + 96, rect.top - 24), behavior: "instant" });
      }
    };
    update();
    root.addEventListener("click", toggle);
    window.addEventListener("resize", update);
    const observer = new MutationObserver(records => {
      if (records.some(record => !root.contains(record.target))) update();
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "aria-hidden", "open"] });
    return () => {
      observer.disconnect();
      root.removeEventListener("click", toggle);
      window.removeEventListener("resize", update);
    };
  }, []);
  // Draft previews retain source interactions without sending campaign analytics.
  return children;
}
