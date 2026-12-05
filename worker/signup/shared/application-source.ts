import { DISCOVERY_OPTIONS, type DiscoveryChannel } from "../../../src/lib/discovery";
import type { ApplicationRow } from "./types";
import { summarizeAttributionHistory } from "../../../src/lib/analytics/attribution-history";

export function applicationSourceFields(application: ApplicationRow): Array<[string, string]> {
  let channels: string[] | null = null;
  try {
    const parsed: unknown = JSON.parse(application.discovery_channels_json ?? "null");
    if (Array.isArray(parsed) && parsed.every(code => typeof code === "string" && Object.hasOwn(DISCOVERY_OPTIONS, code))) channels = parsed;
  } catch { /* Historical or invalid source data is unknown, never inferred. */ }
  const discovery = channels === null ? `歷史未知${application.discovery_source ? `（原值：${application.discovery_source}）` : ""}` :
    channels.length ? channels.map(code => DISCOVERY_OPTIONS[code as DiscoveryChannel]).join("、") : "未答";
  let history: unknown = null;
  try { history = JSON.parse(application.attribution_history_json ?? "null"); } catch { /* Historical unknown. */ }
  const summary = summarizeAttributionHistory(history);
  return [
    ["來源提交編號", application.reference_code], ["收件 UTC", application.created_at], ["表單類型", application.service_type],
    ["認識管道", discovery], ["其他管道", application.discovery_other ?? ""],
    ["流量來源狀態", application.attribution_status ?? "historical_unknown"],
    ["utm_source", application.utm_source], ["utm_medium", application.utm_medium], ["utm_campaign", application.utm_campaign],
    ["utm_content", application.utm_content], ["utm_term", application.utm_term],
    ["入口", application.landing_page_url], ["來源擷取 UTC", application.source_captured_at ?? ""],
    ["First Touch", summary.first ? JSON.stringify(summary.first) : "未知"],
    ["Last Tagged Touch", summary.last ? JSON.stringify(summary.last) : "未知"],
    ["接觸歷史", history ? `${summary.count} 筆；truncated=${summary.truncated}；完整資料依申請編號由受限內部查詢／JSON 匯出取得` : "歷史未知"],
  ];
}
