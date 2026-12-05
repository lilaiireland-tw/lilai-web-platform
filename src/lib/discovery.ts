export const DISCOVERY_QUESTION = "你是透過哪些管道認識哩來愛爾蘭的？";
export const DISCOVERY_OPTIONS = {
  instagram: "Instagram（IG）",
  threads: "Threads",
  facebook: "Facebook（粉絲專頁／社團）",
  google_website: "Google 搜尋／網站",
  google_ads: "Google 廣告",
  dcard: "Dcard（文章／心得分享）",
  line_community: "LINE 社群",
  youtube: "YouTube",
  referral: "朋友、學長姐或熟人推薦",
  accupass: "Accupass／活動或說明會",
  other: "其他",
  unknown: "不確定／沒有印象",
} as const;
export type DiscoveryChannel = keyof typeof DISCOVERY_OPTIONS;
export const DISCOVERY_CODES = Object.keys(DISCOVERY_OPTIONS) as DiscoveryChannel[];

export function toggleDiscoveryChannel(selected: readonly DiscoveryChannel[], code: DiscoveryChannel): DiscoveryChannel[] {
  if (code === "unknown") return selected.includes(code) ? [] : [code];
  return DISCOVERY_CODES.filter(item => item !== "unknown" && (item === code ? !selected.includes(item) : selected.includes(item)));
}

// Existing v1 wire contract only; #79 updates GAS before enabling the new codes.
export const LEGACY_DISCOVERY_CODES = ["instagram", "threads", "google_website", "dcard", "facebook", "accupass", "referral", "youtube", "other", "unknown"];
export const DCARD_EXPOSURE_CODES = ["yes", "maybe_dcard", "maybe_other", "no_recall"] as const;

export function legacyAssessmentDiscovery(channels: DiscoveryChannel[], other: string) {
  // shortcut: withhold the whole answer if GAS cannot accept it; #79 must enable full multi-select persistence.
  const supported = channels.every(code => LEGACY_DISCOVERY_CODES.includes(code));
  return { discoveryChannels: supported ? channels : [], discoveryOther: supported && channels.includes("other") ? other.trim() : "", dcardExposure: null };
}
