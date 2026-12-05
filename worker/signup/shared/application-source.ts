import { DISCOVERY_OPTIONS, type DiscoveryChannel } from "../../../src/lib/discovery";
import type { ApplicationRow } from "./types";

export function applicationSourceFields(application: ApplicationRow): Array<[string, string]> {
  let channels: string[] | null = null;
  try {
    const parsed: unknown = JSON.parse(application.discovery_channels_json ?? "null");
    if (Array.isArray(parsed) && parsed.every(code => typeof code === "string" && Object.hasOwn(DISCOVERY_OPTIONS, code))) channels = parsed;
  } catch { /* Historical or invalid source data is unknown, never inferred. */ }
  const discovery = channels === null ? `歷史未知${application.discovery_source ? `（原值：${application.discovery_source}）` : ""}` :
    channels.length ? channels.map(code => DISCOVERY_OPTIONS[code as DiscoveryChannel]).join("、") : "未答";
  return [
    ["來源提交編號", application.reference_code], ["收件 UTC", application.created_at], ["表單類型", application.service_type],
    ["認識管道", discovery], ["其他管道", application.discovery_other ?? ""],
    ["流量來源狀態", application.attribution_status ?? "historical_unknown"],
    ["utm_source", application.utm_source], ["utm_medium", application.utm_medium], ["utm_campaign", application.utm_campaign],
    ["utm_content", application.utm_content], ["utm_term", application.utm_term], ["gclid", application.gclid],
    ["gbraid", application.gbraid ?? ""], ["wbraid", application.wbraid ?? ""],
    ["入口", application.landing_page_url], ["來源擷取 UTC", application.source_captured_at ?? ""],
  ];
}
