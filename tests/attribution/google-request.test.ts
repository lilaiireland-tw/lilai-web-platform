import assert from "node:assert/strict";
import test from "node:test";
import { ga4Events } from "../google-basic-consent/requests";

test("GA4 parses query, POST and batched event identities independently", () => {
  const url = "https://region1.analytics.google.com/g/collect?tid=G-06M3GS0WS0";
  const events = ga4Events([
    { url: url + "&en=page_view", method: "GET", body: "" },
    { url, method: "POST", body: "en=consult_submit_success&ep.submission_id=one%3Atwo" },
    { url: url + "&sid=123", method: "POST", body: "en=consult_submit_attempt&ep.submission_id=wrong\r\nen=consult_submit_success&ep.submission_id=right" },
    { url: "https://stats.g.doubleclick.net/g/collect?tid=G-06M3GS0WS0&en=consult_submit_success", method: "POST", body: "" },
    { url: url.replace("G-06M3GS0WS0", "G-OTHER") + "&en=consult_submit_success", method: "POST", body: "" },
  ]);
  assert.deepEqual(events.map(event => [event.get("en"), event.get("ep.submission_id")]), [
    ["page_view", null], ["consult_submit_success", "one:two"], ["consult_submit_attempt", "wrong"], ["consult_submit_success", "right"],
  ]);
  assert.equal(events[3].get("sid"), "123");
  assert.equal(events.filter(event => event.get("en") === "consult_submit_success" && event.get("ep.submission_id") === "wrong").length, 0);
});
