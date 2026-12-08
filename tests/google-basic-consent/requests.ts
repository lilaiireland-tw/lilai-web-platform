export type GoogleRequest = { url: string; method: string; body: string };

// GA4 shares query fields across newline-delimited POST events. Count events,
// not HTTP requests, and never associate one batch event's ID with another.
export function ga4Events(requests: GoogleRequest[]) {
  return requests.flatMap(request => {
    const url = new URL(request.url);
    if (url.pathname !== "/g/collect" || !(url.hostname.endsWith(".google-analytics.com") ||
        url.hostname === "analytics.google.com" || url.hostname.endsWith(".analytics.google.com"))) return [];
    return (request.body ? request.body.split(/\r?\n/).filter(Boolean) : [""]).flatMap(line => {
      const event = new URLSearchParams(url.search);
      for (const [key, value] of new URLSearchParams(line)) event.set(key, value);
      return event.get("tid") === "G-06M3GS0WS0" && event.has("en") ? [event] : [];
    });
  });
}
