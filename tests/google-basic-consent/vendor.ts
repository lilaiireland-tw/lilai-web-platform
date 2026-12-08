import { readFileSync } from "node:fs";
import { join } from "node:path";

// Only original official loader responses are replayed; callers abort every
// collection request. No test may fetch a live collection/conversion endpoint.
export function googleScript(url: URL): string | undefined {
  if (url.hostname !== "www.googletagmanager.com" || !["/gtag/js", "/gtag/destination"].includes(url.pathname)) return;
  if (!process.env.GOOGLE_TAG_FIXTURE_DIR) return "";
  const id = url.searchParams.get("id");
  if (id !== "G-06M3GS0WS0" && id !== "AW-17610996814") throw new Error("Unexpected Google destination " + id);
  const purpose = id.startsWith("G-") ? "ga" : "ads";
  const suffix = url.pathname === "/gtag/destination" ? "-destination" : url.searchParams.has("cx") ? "-linked" : "";
  return readFileSync(join(process.env.GOOGLE_TAG_FIXTURE_DIR, purpose + suffix + ".js"), "utf8");
}
