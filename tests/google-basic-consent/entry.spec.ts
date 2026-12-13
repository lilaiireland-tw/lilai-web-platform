import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

declare global { interface Window { sawPanel: boolean } }

async function installFixture(page: Page, footer: "WP" | "Next/Signup" = "WP") {
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== "lilaiireland.com") return route.fulfill({ contentType: "application/javascript", body: "" });
    const assets: Record<string, string> = {
      "/entry.js": ".next/attribution-entry/attribution-entry.js",
      "/entry.css": ".next/attribution-entry/attribution-entry.css",
      "/footer.js": ".next/issue96/footer.js",
      "/footer.css": ".next/issue96/footer.css",
    };
    const asset = assets[url.pathname];
    if (asset) return route.fulfill({ contentType: asset.endsWith(".js") ? "application/javascript" : asset.endsWith(".css") ? "text/css" : "text/html", body: readFileSync(asset, "utf8") });
    const footerHtml = footer === "WP"
      ? `<footer><a href="/agreement/">隱私權政策</a><button type="button" onclick="window.dispatchEvent(new Event('lilai:consent-open'))">Cookie 設定</button></footer>`
      : '<div id="footer-root"></div><link rel="stylesheet" href="/footer.css"><script type="module" src="/footer.js"></script>';
    return route.fulfill({ contentType: "text/html; charset=utf-8", body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/entry.css"><h1>Local shared entry fixture</h1><a href="/language-school-signup/">Signup</a>${footerHtml}<script type="module" src="/entry.js"></script>` });
  });
}

const panel = (page: Page) => page.getByRole("region", { name: "Cookie 與隱私設定" });
const settings = (page: Page) => page.locator("footer").getByRole("button", { name: "Cookie 設定", exact: true });
const noFloatingUi = async (page: Page) => { await expect(page.locator("#lilai-shared-consent > *")).toHaveCount(0); };

for (const width of [390, 1440]) test.describe(`${width}px`, () => {
  test.use({ viewport: { width, height: 900 } });
  for (const footer of ["WP", "Next/Signup"] as const) {
    for (const choice of ["接受全部", "拒絕非必要", "自訂"] as const) {
      test(`${footer}: ${choice}, reload, cross-page, keyboard reopen and revoke`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", error => errors.push(error.message));
        page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
        await installFixture(page, footer);
        await page.goto("https://lilaiireland.com/about/?utm_source=google&gclid=synthetic");
        await expect(panel(page)).toBeVisible();
        await expect(page.locator("iframe")).toHaveCount(0);
        if (choice === "自訂") {
          await page.getByRole("button", { name: "自訂設定", exact: true }).click();
          await expect(page.getByRole("checkbox", { name: /^網站分析/ })).not.toBeChecked();
          await page.getByRole("checkbox", { name: /^網站分析/ }).check();
          await page.getByRole("button", { name: "儲存我的選擇", exact: true }).click();
        } else await page.getByRole("button", { name: choice, exact: true }).click();
        await noFloatingUi(page);
        const expected = choice === "接受全部" ? "v2.111" : choice === "自訂" ? "v2.100" : "v2.000";
        expect((await page.context().cookies()).find(cookie => cookie.name === "lilai_consent_v1")?.value).toBe(expected);
        // Standalone preserves the WP URL; analytics-only cannot expose the raw gclid.
        const expectedTags = choice === "接受全部" ? 1 : 0;
        await expect(page.locator("#lilai-google-gtag")).toHaveCount(expectedTags);
        if (choice !== "拒絕非必要") await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("lilai_attribution_v1") ?? "null")?.touches?.length)).toBe(1);
        await page.evaluate(() => { const script = document.createElement("script"); script.type = "module"; script.src = "/entry.js?duplicate"; document.body.append(script); });
        await expect(page.locator("#lilai-shared-consent")).toHaveCount(1);
        await expect(page.locator("#lilai-google-gtag")).toHaveCount(expectedTags);
        await page.reload();
        await expect(settings(page)).toBeVisible();
        await noFloatingUi(page);
        await page.getByRole("link", { name: "Signup", exact: true }).click();
        await expect(settings(page)).toBeVisible();
        await noFloatingUi(page);
        await settings(page).focus();
        await expect(settings(page)).toBeFocused();
        if (footer === "Next/Signup") expect(await settings(page).evaluate(element => getComputedStyle(element).outlineStyle)).not.toBe("none");
        await settings(page).press("Enter");
        await expect(panel(page)).toBeFocused();
        await expect(page.getByRole("checkbox", { name: /^網站分析/ })).toBeChecked({ checked: choice !== "拒絕非必要" });
        await expect(page.getByRole("checkbox", { name: /^廣告量測/ })).toBeChecked({ checked: choice === "接受全部" });
        await page.getByRole("button", { name: "拒絕非必要", exact: true }).click();
        await noFloatingUi(page);
        await expect(settings(page)).toBeFocused();
        await expect(page.locator("iframe")).toHaveCount(0);
        expect(await page.evaluate(() => localStorage.getItem("lilai_attribution_v1"))).toBeNull();
        await settings(page).press("Space");
        await expect(page.getByRole("checkbox", { name: /^網站分析/ })).not.toBeChecked();
        await page.getByRole("button", { name: "儲存我的選擇", exact: true }).click();
        await noFloatingUi(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(errors).toEqual([]);
      });
    }
  }

  for (const value of ["v2.111", "v2.000", "v1.111", "invalid", "expired"]) {
    test(`existing ${value}: initial render and reload`, async ({ page, context }) => {
      await context.addCookies([{ name:"lilai_google_consent", value:value.replace("v2.","v3."), url:"https://lilaiireland.com", ...(value === "expired" ? { expires: Math.floor(Date.now() / 1000) - 60 } : {}) }, { name: "lilai_consent_v1", value, url: "https://lilaiireland.com", ...(value === "expired" ? { expires: Math.floor(Date.now() / 1000) - 60 } : {}) }]);
      await installFixture(page);
      await page.addInitScript(() => {
        window.sawPanel = false;
        new MutationObserver(records => {
          for (const record of records) for (const node of record.addedNodes) {
            if (node instanceof Element && (node.id === "lilai-cookie-title" || node.querySelector("#lilai-cookie-title"))) window.sawPanel = true;
          }
        }).observe(document, { subtree: true, childList: true });
      });
      await page.goto("https://lilaiireland.com/about/");
      for (let visit = 0; visit < 2; visit++) {
        await expect(page.locator("#lilai-shared-consent")).toHaveCount(1);
        if (value.startsWith("v2.")) {
          await noFloatingUi(page);
          expect(await page.evaluate(() => window.sawPanel)).toBe(false);
          await settings(page).click();
          await expect(panel(page)).toBeVisible();
          await page.getByRole("button", { name: value === "v2.111" ? "接受全部" : "拒絕非必要", exact: true }).click();
          await noFloatingUi(page);
        } else await expect(page.getByRole("button", { name: "自訂設定", exact: true })).toBeVisible();
        if (visit === 0) await page.reload();
      }
    });
  }

  test("blocked writes keep panel; reopen reads current cookie", async ({ page }) => {
    await installFixture(page);
    await page.goto("https://lilaiireland.com/about/");
    await page.getByRole("button", { name: "拒絕非必要", exact: true }).click();
    await page.evaluate(() => { document.cookie = "lilai_consent_v1=v2.100; Path=/; Secure"; document.cookie = "lilai_google_consent=v3.100; Path=/; Secure"; });
    await settings(page).click();
    await expect(page.getByRole("checkbox", { name: /^網站分析/ })).toBeChecked();
    await page.evaluate(() => { Object.defineProperty(document, "cookie", { configurable: true, get: () => "lilai_consent_v1=v2.100", set: () => {} }); });
    await page.getByRole("button", { name: "接受全部", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("尚未成功儲存");
    await expect(panel(page)).toBeVisible();
    await page.evaluate(() => { Object.defineProperty(document, "cookie", { configurable: true, get: () => "", set: () => { throw new Error("Blocked"); } }); });
    await page.getByRole("button", { name: "拒絕非必要", exact: true }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(panel(page)).toBeVisible();
  });
});

for(const value of ["v2.111","v2.000"]) test(`old ${value} does not become expanded v3 consent`,async({page,context})=>{
  await context.addCookies([{name:"lilai_consent_v1",value,url:"https://lilaiireland.com"}]);
  await installFixture(page);
  await page.goto("https://lilaiireland.com/about/");
  if(value==="v2.000") {await noFloatingUi(page);await settings(page).click();}
  else await page.getByRole("button",{name:"自訂設定",exact:true}).click();
  await expect(page.getByRole("checkbox",{name:/^網站分析/})).not.toBeChecked();
  await expect(page.getByRole("checkbox",{name:/^廣告量測/})).not.toBeChecked();
  await expect(page.locator("#lilai-google-gtag")).toHaveCount(0);
  expect((await context.cookies()).find(c=>c.name==="lilai_google_consent")).toBeUndefined();
});
