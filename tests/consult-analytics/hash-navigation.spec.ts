import { test, expect } from "@playwright/test";

const origin = "https://lilaiireland.com";

test("tagged consult hash navigation keeps its original touch", async ({ page, context }) => {
  await context.addCookies([
    { name: "lilai_consent_v1", value: "v2.110", url: origin },
    { name: "lilai_google_consent", value: "v3.110", url: origin },
  ]);
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.hostname === "lilaiireland.com" && (url.pathname.startsWith("/consult") || url.pathname.startsWith("/_next/"))) {
      const response = await route.fetch({ url: `http://127.0.0.1:3101${url.pathname}${url.search}`, maxRedirects: 0 });
      await route.fulfill({ response });
    } else if (url.hostname === "www.googletagmanager.com") {
      await route.fulfill({ contentType: "application/javascript", body: "" });
    } else await route.abort();
  });
  const history = () => page.evaluate(() => JSON.parse(localStorage.getItem("lilai_attribution_v1") ?? "null"));
  const landing = `${origin}/consult?utm_source=instagram&utm_campaign=anchor_probe`;
  await page.goto(landing);
  await expect.poll(async () => (await history())?.touches.length).toBe(1);
  const original = await history();
  await page.locator('a[href="#form"]').first().click();
  await page.waitForTimeout(1200); // Includes the Google runtime's 1-second sync.
  expect(await history()).toEqual(original);
  await page.locator('a[href="#form"]').first().click();
  await page.evaluate(() => {
    const target = document.createElement("div");
    target.id = "another-section";
    document.body.append(target);
    const anchor = document.createElement("a");
    anchor.href = "#another-section";
    anchor.textContent = "Another section";
    document.body.append(anchor);
    anchor.click();
  });
  await page.waitForTimeout(1200);
  expect(await history()).toEqual(original);
  await page.goBack();
  await page.goForward();
  await page.waitForTimeout(1200);
  expect(await history()).toEqual(original);
  await page.reload();
  await page.waitForTimeout(1200);
  expect(await history()).toEqual(original);
  await page.goto(`${origin}/consult`);
  await page.goto(landing); // A new tagged entrance is genuine, even with identical UTM.
  await expect.poll(async () => (await history())?.touches.length).toBe(2);
  expect((await history()).touches[0]).toEqual(original.touches[0]);
  await page.goto(`${origin}/consult?utm_source=google&utm_campaign=another_entrance`);
  await expect.poll(async () => (await history())?.touches.length).toBe(3);
  expect((await history()).touches[2].utm_source).toBe("google");
  await page.evaluate(() => {
    document.cookie = "lilai_consent_v1=v2.000; Path=/";
    dispatchEvent(new Event("lilai:consent-change"));
  });
  expect(await history()).toBeNull();
  await page.goto(`${landing}&utm_content=rejected`);
  await page.locator('a[href="#form"]').first().click();
  await page.evaluate(() => {
    document.cookie = "lilai_consent_v1=v2.110; Path=/";
    dispatchEvent(new Event("lilai:consent-change"));
  });
  expect(await history()).toBeNull(); // Regrant cannot revive the rejected hash entry.
});
