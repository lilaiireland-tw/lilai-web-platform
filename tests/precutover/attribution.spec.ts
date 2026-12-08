import { buildSync } from "esbuild";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { test, expect } from "./local-test";

declare global {
  interface Window { attributionFixture: { snapshot: () => { data: Record<string, string | null> | null } } }
}

const moduleSource = buildSync({ entryPoints:["src/lib/analytics/attribution.ts"],bundle:true,format:"esm",platform:"browser",write:false,
  define:{"process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE":'"agreement-reference.v2.1"'} }).outputFiles[0].text;
const consentSource = transpileModule(readFileSync("src/lib/analytics/consent.ts", "utf8"), {
  compilerOptions: { module: ModuleKind.ESNext, target: ScriptTarget.ES2022 },
}).outputText;
const deploymentSource = transpileModule(readFileSync("src/lib/deployment.ts", "utf8"), {
  compilerOptions: { module: ModuleKind.ESNext, target: ScriptTarget.ES2022 },
}).outputText;

test.beforeAll(() => {
  // Next builds clean .next; always regenerate the real entry before browser QA.
  execFileSync(process.execPath, ["--import", "tsx", "scripts/build-attribution-entry.ts"], {env:{...process.env,NEXT_PUBLIC_ATTRIBUTION_RELEASE:"agreement-reference.v2.1"}});
});

// Approved-purpose behavior uses synthetic documents on loopback, never a production enable switch.
for (const width of [390, 1440]) test.describe(`${width}px`, () => {
  test.use({ viewport: { width, height: 900 } });
  test("manual entry uses the shared consent UI, preserves legacy evidence, supports reject and withdrawal", async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    // Secure-cookie writes need HTTPS in WebKit; every request is fulfilled below.
    await context.addCookies([{ name: "lilai_consent_v1", value: "v1.111", url: "https://localhost:3100" }]);
    await page.route("**/*", async route => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/entry.js") await route.fulfill({ contentType: "application/javascript", body: readFileSync(".next/attribution-entry/attribution-entry.js", "utf8") });
      else if (path === "/entry.css") await route.fulfill({ contentType: "text/css", body: readFileSync(".next/attribution-entry/attribution-entry.css", "utf8") });
      else if (route.request().resourceType() === "document") await route.fulfill({ contentType: "text/html", body: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/entry.css"><h1>WordPress manual entry fixture</h1><a href="/consult">Assessment fixture</a><footer><a href="/agreement/">隱私權政策</a><button type="button" onclick="window.dispatchEvent(new Event(&quot;lilai:consent-open&quot;))">Cookie 設定</button></footer><script type="module" src="/entry.js"></script>' });
      else await route.fallback();
    });
    await page.goto("https://localhost:3100/wordpress-article/?utm_source=google&gclid=synthetic");
    await page.getByRole("button", { name: "自訂設定", exact: true }).click();
    expect(await page.evaluate(() => document.cookie)).toContain("lilai_consent_v1=v1.111");
    await expect(page.getByText(/Cookie 授權與瀏覽器來源歷史各保存 180 天/)).toBeVisible();
    await expect(page.locator("section").getByRole("link", { name: "隱私權政策", exact: true })).toHaveAttribute("href", "/agreement/");
    await expect(page.getByRole("checkbox", { name: /^網站分析/ })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: /^廣告量測/ })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: /^個人化廣告/ })).toBeVisible();
    await page.getByRole("button", { name: "拒絕非必要", exact: true }).click();
    expect(await page.evaluate(() => document.cookie)).toContain("lilai_consent_v1=v2.000");
    await page.getByRole("button", { name: "Cookie 設定", exact: true }).click();
    await expect(page.getByRole("checkbox", { name: /^網站分析/ })).not.toBeChecked();
    await expect(page.getByRole("checkbox", { name: /^個人化廣告/ })).toBeDisabled();
    await page.getByRole("button", { name: "接受全部", exact: true }).click();
    await page.getByRole("button", { name: "Cookie 設定", exact: true }).click();
    await page.getByRole("button", { name: "拒絕非必要", exact: true }).click();
    await page.reload();
    await expect(page.locator("#lilai-shared-consent > *")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Cookie 設定", exact: true })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("lilai_attribution_v1"))).toBeNull();
    await page.getByRole("button", { name: "Cookie 設定", exact: true }).focus();
    await expect(page.getByRole("button", { name: "Cookie 設定", exact: true })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
  test("WordPress first tagged landing fixture: shared adapter cross-document, reload, back, overwrite and withdrawal", async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await context.addCookies([{ name: "lilai_consent_v1", value: "v2.110", url: "http://127.0.0.1:3100" }]);
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.pathname === "/__attribution-fixture.js") await route.fulfill({ contentType: "application/javascript", body: moduleSource });
      else if (url.pathname === "/__consent-fixture.js") await route.fulfill({ contentType: "application/javascript", body: consentSource });
      else if (url.pathname === "/__deployment-fixture.js") await route.fulfill({ contentType: "application/javascript", body: deploymentSource });
      else if (route.request().resourceType() === "document") {
        await route.fulfill({ contentType: "text/html", body: `<!doctype html><meta name="viewport" content="width=device-width"><title>Synthetic attribution adapter</title>
          <a href="/wordpress-article/">WP fixture</a><a href="/consult">Assessment fixture</a><a href="/language-school-signup/?intent=direct_application">Direct fixture</a><a href="/language-school-signup/?intent=consultation">Consultation fixture</a>
          <script type="module">
            import {createAttributionTracker, readAttributionConsent, startAttributionCapture} from '/__attribution-fixture.js';
            const tracker = createAttributionTracker({storage: localStorage, consent: () => readAttributionConsent(document.cookie), now: Date.now}, {consentVersion:'v2',retentionMs:180*86400000});
            startAttributionCapture(tracker); window.attributionFixture = tracker;
          </script>` });
      } else await route.fallback();
    });
    const snapshot = async () => {
      await page.waitForFunction(() => !!window.attributionFixture);
      return page.evaluate(() => window.attributionFixture.snapshot().data);
    };
    await page.goto("/wordpress-article/?utm_source=google&utm_campaign=25plus8&gclid=synthetic_click");
    const original = await snapshot();
    expect(original?.landing_path).toBe("/wordpress-article/");
    expect(original?.gclid).toBe("synthetic_click");
    await page.reload(); expect(await snapshot()).toEqual(original);
    await page.getByRole("link", { name: "WP fixture", exact: true }).click(); expect(await snapshot()).toEqual(original);
    await page.getByRole("link", { name: "Assessment fixture" }).click(); expect(await snapshot()).toEqual(original);
    await page.goBack(); expect(await snapshot()).toEqual(original);
    for (const name of ["Direct fixture", "Consultation fixture"]) {
      await page.getByRole("link", { name, exact: true }).click(); expect(await snapshot()).toEqual(original);
    }
    await page.goto("/consult?utm_source=instagram&wbraid=new_click");
    expect((await snapshot())?.gclid).toBeNull();
    expect((await snapshot())?.wbraid).toBe("new_click");
    expect((await snapshot())?.utm_campaign).toBeNull();
    await page.evaluate(() => {
      document.cookie = "lilai_consent_v1=v2.000; Path=/";
      dispatchEvent(new Event("lilai:consent-change"));
    });
    expect(await snapshot()).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem("lilai_attribution_v1"))).toBeNull();
    await page.evaluate(() => {
      document.cookie = "lilai_consent_v1=v2.110; Path=/";
      dispatchEvent(new Event("lilai:consent-change"));
    });
    expect(await snapshot()).toBeNull();
    await page.reload(); expect(await snapshot()).toBeNull();
    expect(errors).toEqual([]);
  });
});
