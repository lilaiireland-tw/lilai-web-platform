export const DCARD_EXPOSURE_OPTIONS = {
  yes: "有，我曾經看過",
  maybe_dcard: "不太確定，但有印象在 Dcard 看過相關分享",
  maybe_other: "不太確定，有印象看過相關分享，但不是在 Dcard",
  no_recall: "沒有／沒有印象",
} as const;
export type DcardExposure = keyof typeof DCARD_EXPOSURE_OPTIONS;
export const DCARD_EXPOSURE_CODES = Object.keys(DCARD_EXPOSURE_OPTIONS) as DcardExposure[];
