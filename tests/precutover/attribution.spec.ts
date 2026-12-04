import { readFileSync } from "node:fs";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";
import { test, expect } from "./local-test";

declare global {
  interface Window { attributionFixture: { snapshot: () => { data: Record<string, string | null> | null } } }
}

const moduleSource = transpileModule(readFileSync("src/lib/analytics/attribution.ts", "utf8"), {
  compilerOptions: { module: ModuleKind.ESNext, target: ScriptTarget.ES2022 },
}).outputText.replace('"./consent"', '"/__consent-fixture.js"').replace('"../deployment"', '"/__deployment-fixture.js"');
const consentSource = transpileModule(readFileSync("src/lib/analytics/consent.ts", "utf8"), {
  compilerOptions: { module: ModuleKind.ESNext, target: ScriptTarget.ES2022 },
}).outputText;
const deploymentSource = transpileModule(readFileSync("src/lib/deployment.ts", "utf8"), {
  compilerOptions: { module: ModuleKind.ESNext, target: ScriptTarget.ES2022 },
}).outputText;

// Approved-purpose behavior uses synthetic documents on loopback, never a production enable switch.
for (const width of [375, 1440]) test.describe(`${width}px`, () => {
  test.use({ viewport: { width, height: 900 } });
  test("attribution browser adapter fixture: cross-document, reload, back, overwrite and withdrawal", async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await context.addCookies([{ name: "lilai_consent_v1", value: "fixture_v2.110", url: "http://127.0.0.1:3100" }]);
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.pathname === "/__attribution-fixture.js") await route.fulfill({ contentType: "application/javascript", body: moduleSource });
      else if (url.pathname === "/__consent-fixture.js") await route.fulfill({ contentType: "application/javascript", body: consentSource });
      else if (url.pathname === "/__deployment-fixture.js") await route.fulfill({ contentType: "application/javascript", body: deploymentSource });
      else if (route.request().resourceType() === "document") {
        await route.fulfill({ contentType: "text/html", body: `<!doctype html><meta name="viewport" content="width=device-width"><title>Synthetic attribution adapter</title>
          <a href="/wordpress-article/">WP fixture</a><a href="/consult">Assessment fixture</a><a href="/language-school-signup/?intent=direct_application">Direct fixture</a><a href="/language-school-signup/?intent=consultation">Consultation fixture</a>
          <script type="module">
            import {createAttributionTracker, readAttributionConsent, captureAttributionEntry} from '/__attribution-fixture.js';
            const tracker = createAttributionTracker({storage: localStorage, consent: () => readAttributionConsent(document.cookie), now: Date.now}, {consentVersion:'fixture_v2',retentionMs:90*86400000});
            const sync = () => captureAttributionEntry(tracker);
            sync(); addEventListener('lilai:consent-change', sync); addEventListener('pageshow', sync);
            addEventListener('storage', () => tracker.sync()); window.attributionFixture = tracker;
          </script>` });
      } else await route.fallback();
    });
    const snapshot = async () => {
      await page.waitForFunction(() => !!window.attributionFixture);
      return page.evaluate(() => window.attributionFixture.snapshot().data);
    };
    await page.goto("/ireland-25-plus-8?utm_source=google&utm_campaign=25plus8&gclid=synthetic_click");
    const original = await snapshot();
    expect(original?.landing_path).toBe("/ireland-25-plus-8");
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
      document.cookie = "lilai_consent_v1=fixture_v2.000; Path=/";
      dispatchEvent(new Event("lilai:consent-change"));
    });
    expect(await snapshot()).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem("lilai_attribution_v1"))).toBeNull();
    await page.evaluate(() => {
      document.cookie = "lilai_consent_v1=fixture_v2.110; Path=/";
      dispatchEvent(new Event("lilai:consent-change"));
    });
    expect(await snapshot()).toBeNull();
    await page.reload(); expect(await snapshot()).toBeNull();
    expect(errors).toEqual([]);
  });
});
