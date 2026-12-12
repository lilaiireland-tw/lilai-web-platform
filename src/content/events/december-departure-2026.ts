import type { EventContent } from "../../lib/events/event-types";
import { departureConfig, departureEndAt, departureExpiresAt } from "./december-departure-config";

const title = "哩來 12 月出發應援計畫";
const description = "想去愛爾蘭，卻還在煩惱預算、選校與出發準備？這個 12 月，哩來學長姐團隊準備了三份出發應援，陪你把計畫往前推進一點。";
const endAt = departureEndAt;

export function getStatus(status: EventContent["status"] = departureConfig.campaignStatus): EventContent["status"] {
  const publishedAt = Date.parse(departureConfig.publishedAt ?? "");
  if (status === "draft" || !Number.isFinite(departureExpiresAt) ||
      !Number.isFinite(publishedAt) || publishedAt >= departureExpiresAt || publishedAt > Date.now() ||
      !departureConfig.officialTermsApproved || !Object.values(departureConfig.launchGate).every(Boolean)) return "draft";
  return status === "archived" || Date.now() >= departureExpiresAt ? "archived" : "active";
}

export const decemberDepartureEvent: EventContent = {
  slug: "december-departure-2026", title, shortTitle: title, description,
  startAt: `${departureConfig.startDate}T00:00:00+08:00`,
  endAt,
  dateLabel: "2026/12/1–12/31", venue: "線上", format: "online",
  registrationUrl: departureConfig.planUrl, registrationLabel: "立即完成免費出發評估",
  // Approval values remain unchanged; only Ticket 04 may authorize publication.
  status: getStatus(departureConfig.campaignStatus), campaignName: title,
  heroImage: { src: "/events/december-departure-2026/team-window.webp", width: 1600, height: 888, alt: "哩來學長姐團隊在窗邊錄節目、聊天" },
  seo: { index: false, title, description,
    ogImage: { src: "/events/december-departure-2026/og-dc2026.png", width: 1200, height: 630, alt: title } },
  sections: [],
};
