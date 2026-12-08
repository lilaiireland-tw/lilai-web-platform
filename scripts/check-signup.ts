import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import next from "next";
import { chromium, expect, type Page } from "@playwright/test";
import { createSignupTestBackend } from "../tests/signup-backend/fixture";

// Isolated localhost QA. Real local Worker/D1; external providers use fixtures.
process.env.SITE_DEPLOYMENT_ENV = "staging";
process.env.EVENT_DEPLOYMENT_ENV = "preview";
process.env.SIGNUP_LOCAL_PREVIEW = "1";
process.env.NEXT_PUBLIC_ATTRIBUTION_RELEASE = "agreement-reference.v2.1"; // Local synthetic acceptance only.
delete process.env.SIGNUP_LOCAL_BACKEND_ORIGIN;
const baseURL = "http://127.0.0.1:3130";
const artifactDir = ".next/signup-qa-artifacts";

async function main() {
  const app = next({ dev: true, webpack: true, hostname: "127.0.0.1", port: 3130 });
  await app.prepare();
  const server = createServer(app.getRequestHandler());
  await new Promise<void>(resolve => server.listen(3130, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true });
  let backend: Awaited<ReturnType<typeof createSignupTestBackend>> | undefined;
  mkdirSync(artifactDir, { recursive: true });
  try {
    for (const [source, status, destination] of [
      ["/language-school-signup/", 200, null],
      ["/language-school-signup?gclid=local-test&utm_source=qa", 308, "/language-school-signup/?gclid=local-test&utm_source=qa"],
      ["/consult/", 308, "/consult"], ["/events/", 308, "/events"],
      ["/ireland-25-plus-8/", 308, "/ireland-25-plus-8"],
    ] as const) {
      const response = await fetch(baseURL + source, { redirect: "manual" });
      assert.equal(response.status, status, source);
      assert.equal(response.headers.get("location"), destination, source);
      if (status === 200) {
        const html = await response.text();
        assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
        assert(html.includes('href="https://lilaiireland.com/language-school-signup/"'));
        assert(html.includes('content="noindex, nofollow"'));
      }
    }
    const offlineApi = await fetch(baseURL + "/language-school-signup/api/turnstile-config");
    assert.equal(offlineApi.status, 503);
    assert.equal((await fetch(baseURL + "/language-school-signup/api/applications", { method: "POST", body: "{}" })).status, 503);
    console.log("PASS original slash URL, canonical, staging noindex, existing redirects and offline API guard");
    backend = await createSignupTestBackend({ attributionPolicy: {consentVersion:"v2",retentionMs:180*86400000} });
    process.env.SIGNUP_LOCAL_BACKEND_ORIGIN = backend.origin;

    for (const width of [375, 768, 1024, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: width === 1440 ? "no-preference" : "reduce", serviceWorkers: "block" });
      const page = await context.newPage();
      const errors: string[] = [];
      const assets = new Set<string>();
      const submissions: Array<{ body: Record<string, unknown>; key?: string }> = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => {
        // The deliberate first-submit 403 fixture also emits a browser network error.
        if (message.type() === "error" && message.text() !== "Failed to load resource: the server responded with a status of 403 (Forbidden)") errors.push(message.text());
      });
      page.on("response", response => {
        if (new URL(response.url()).pathname.startsWith("/language-school-signup/lilai-assets/") && response.status() >= 400) assets.add(response.url());
      });
      await page.route("**/*", async route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.pathname === "/language-school-signup/api/turnstile-config") {
          await route.continue();
        } else if (url.hostname === "challenges.cloudflare.com") {
          await route.fulfill({ contentType: "application/javascript", body: `window.turnstile = {
            render(container, options) { window.__signupToken = options.callback; setTimeout(() => options.callback('local-fixture-token'), 0); return 'fixture'; },
            reset() { setTimeout(() => window.__signupToken('local-fixture-token'), 0); }, remove() {}
          };` });
        } else if (url.pathname === "/language-school-signup/api/applications") {
          submissions.push({ body: request.postDataJSON(), key: request.headers()["idempotency-key"] });
          if (submissions.length === 1) await route.fulfill({ status: 403, json: { error: { message: "安全驗證失敗，請重新驗證後再試。" } } });
          else await route.continue();
        } else if (url.origin === baseURL) await route.continue();
        else if (request.resourceType() === "image") {
          await route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' });
        } else if (request.method() === "GET") await route.fulfill({ body: "" });
        else throw new Error("Unexpected external write: " + url.origin);
      });

      // v1 migration/CMP behavior is verified separately with the real shared entry.
      await context.addCookies([{ name: "lilai_consent_v1", value: "v2.111", url: baseURL }, {name:"lilai_google_consent",value:"v3.111",url:baseURL}]);
      await page.goto(baseURL + "/ireland-25-plus-8/?utm_source=google&gclid=local-test");
      await expect(page).toHaveURL(/ireland-25-plus-8\?utm_source=google&gclid=local-test$/);
      await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("lilai_attribution_v1") ?? "null")?.touches?.length)).toBe(1);
      for (const [index,source] of ["dcard", "instagram", "line"].entries()) {
        await page.goto(baseURL + "/?utm_source=" + source);
        await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("lilai_attribution_v1") ?? "null")?.touches?.length)).toBe(index+2);
      }
      await page.goto(baseURL + "/language-school-signup/");
      await expect(page.locator('input[name="utmSource"]')).toHaveValue("");
      const history = await page.evaluate(() => JSON.parse(localStorage.getItem("lilai_attribution_v1")!));
      assert.deepEqual(history.touches.map((touch: {utm_source:string}) => touch.utm_source), ["google","dcard","instagram","line"]);
      await expect(page.locator("body > header")).toHaveCount(1);
      await expect(page.locator("body > footer")).toHaveCount(1);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://lilaiireland.com/language-school-signup/");
      const imagePaths = await page.locator('img[src^="/language-school-signup/"]').evaluateAll(images => [...new Set(images.map(image => image.getAttribute("src")!))]);
      for (const imagePath of imagePaths) assert.equal((await fetch(baseURL + imagePath)).status, 200, imagePath);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `overflow at ${width}`);
      for (const y of [0, 2000, 5000, 8000]) {
        await page.evaluate(y => window.scrollTo(0, y), y);
        await page.waitForTimeout(100);
      }
      assert.deepEqual([...assets], [], `broken local assets at ${width}`);
      await page.evaluate(() => window.scrollTo(0, 0));
      writeFileSync(`${artifactDir}/signup-${width}.png`, await page.screenshot({ caret: "initial" }));
      if (width === 375) {
        await page.evaluate(() => {
          const notice = document.createElement("div");
          notice.id = "lilai-cookie-title";
          document.body.appendChild(notice);
        });
        await expect(page.locator(".sticky-mobile-cta")).toBeHidden();
        await page.evaluate(() => document.getElementById("lilai-cookie-title")?.remove());
        await expect(page.locator(".sticky-mobile-cta")).toBeVisible();
      }

      await page.getByRole("tab", { name: /Cork/ }).click();
      await expect(page.locator("#partner-school-panel")).toContainText("SEDA College");
      await expect(page.locator("#partner-school-panel")).not.toContainText("ICOT");
      const faq = page.locator("#faq summary").first();
      await faq.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#faq details").first()).toHaveAttribute("open", "");

      await page.locator(".hero-actions").getByRole("link", { name: "預約一對一語校諮詢" }).click();
      await expect(page.locator("#direct-application-form h2")).toHaveText("預約一對一語校諮詢");
      await page.getByRole("button", { name: /我已大致選好/ }).click();
      await page.getByRole("button", { name: /下一步/ }).click();
      await expect(page.getByText("請完成此欄位").first()).toBeVisible();
      await fillContact(page);
      await page.getByRole("button", { name: /下一步/ }).click();
      await page.locator("#preferredCity").selectOption("Dublin");
      await page.locator("#preferredSchool").selectOption({ label: "ISI Dublin" });
      await page.locator("#courseType").selectOption({ index: 1 });
      await page.locator("#expectedStartMonth").fill("2027-06");
      await page.locator("#courseDuration").selectOption({ index: 1 });
      await page.locator("#accommodationNeeded").selectOption({ label: "不需要" });
      await page.getByRole("button", { name: /下一步/ }).click();
      const channel = (code: string) => page.locator(`input[name="discoveryChannels"][value="${code}"]`);
      await expect(page.locator('input[name="discoveryChannels"]:checked')).toHaveCount(0);
      await expect(page.locator("#dcardExposure, #discoverySource")).toHaveCount(0);
      await expect(page.getByText("你是透過哪些管道認識哩來愛爾蘭的？（可複選、選填）")).toBeVisible();
      await channel("other").check();
      await expect(page.locator("#discoveryOther")).toHaveAttribute("maxlength", "200");
      await page.locator("#discoveryOther").fill("synthetic other");
      await channel("other").uncheck();
      await channel("other").check();
      await expect(page.locator("#discoveryOther")).toHaveValue("");
      await channel("unknown").check();
      await expect(page.locator("#discoveryOther")).toHaveCount(0);
      await expect(page.locator('input[name="discoveryChannels"]:checked')).toHaveCount(1);
      for (const code of ["instagram", "dcard", "google_ads", "line_community"]) await channel(code).check();
      await expect(channel("unknown")).not.toBeChecked();
      await page.getByRole("button", { name: /上一步/ }).click();
      await page.getByRole("button", { name: /下一步/ }).click();
      for (const code of ["instagram", "dcard", "google_ads", "line_community"]) await expect(channel(code)).toBeChecked();
      await channel("dcard").focus();
      await expect(channel("dcard")).toBeFocused();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      writeFileSync(`${artifactDir}/signup-dcard-${width}.png`, await page.screenshot());
      await page.locator('input[name="decisionStage"]').first().check();
      await page.locator("#budgetRange").selectOption({ index: 1 });
      for (const checkbox of await page.locator('.agreements input[type="checkbox"]').all()) await checkbox.check();
      const submit = page.getByRole("button", { name: "提交直接報名需求", exact: true });
      await submit.click();
      await expect(page.getByText("安全驗證失敗，請重新驗證後再試。", { exact: true })).toBeVisible();
      if (width === 375) {
        await channel("youtube").check();
        page.once("dialog", dialog => dialog.dismiss());
        await submit.click();
        assert.equal(submissions.length, 1, "cancelling changed answers does not send another submission");
        page.once("dialog", dialog => dialog.accept());
      }
      await submit.click();
      await page.locator("form.application-form").evaluate(form => {
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      });
      await expect(page.getByRole("heading", { name: "已收到你的直接報名需求" })).toBeVisible();
      assert.equal(submissions.length, 2);
      assert.equal(submissions[1].body.serviceType, "direct_application");
      assert.equal(submissions[1].body.turnstileToken, "local-fixture-token");
      assert.equal(submissions[1].body.utmSource, "line");
      assert.equal(submissions[1].body.discoverySource, "");
      assert.deepEqual(submissions[1].body.discoveryChannels, ["instagram", "google_ads", "dcard", "line_community", ...(width === 375 ? ["youtube"] : [])]);
      if (width === 375) assert.notEqual(submissions[1].key, submissions[0].key, "confirmed changed answers receive a new ID");
      else assert.equal(submissions[1].key, submissions[0].key, "unchanged retry retains the same ID");
      assert.equal(Object.hasOwn(submissions[1].body, "dcardExposure"), false, "independent exposure collection was cancelled");
      assert.equal(submissions[1].body.gclid, "");
      assert.match(submissions[1].key!, /^[0-9a-f-]{36}$/);
      assert.equal(submissions[1].body.consultationGoal, "");

      // Mode switching still clears direct-only values and submits to the same API.
      await page.locator(".hero-actions").getByRole("link", { name: "預約一對一語校諮詢" }).click();
      await fillContact(page);
      await page.getByRole("button", { name: /下一步/ }).click();
      await page.locator("#preferredCity").selectOption({ label: "尚未確定" });
      await page.locator("#courseType").selectOption({ label: "尚未確定／希望諮詢" });
      await page.locator("#expectedStartMonth").selectOption({ label: "尚未確定" });
      await page.locator("#courseDuration").selectOption({ label: "尚未確定" });
      await page.locator("#accommodationNeeded").selectOption({ label: "不需要" });
      await page.getByRole("button", { name: /下一步/ }).click();
      for (const code of ["google_website", "google_ads", "line_community"]) await channel(code).check();
      await expect(page.locator("#dcardExposure, #discoverySource")).toHaveCount(0);
      await expect(channel("google_website")).toBeChecked();
      await expect(channel("google_ads")).toBeChecked();
      await page.locator('input[name="consultationGoal"]').first().check();
      await page.locator("#budgetRange").selectOption({ index: 1 });
      for (const checkbox of await page.locator('.agreements input[type="checkbox"]').all()) await checkbox.check();
      await page.getByRole("button", { name: "送出一對一諮詢需求", exact: true }).click();
      await expect(page.getByRole("heading", { name: "已收到你的一對一諮詢需求" })).toBeVisible();
      assert.equal(submissions.length, 3);
      assert.equal(submissions[2].body.serviceType, "consultation");
      assert.equal(submissions[2].body.preferredSchool, "");
      assert.equal(submissions[2].body.isicInitiallyEligible, false);
      if (width === 375) {
        await page.locator("body > footer").scrollIntoViewIfNeeded();
        await expect(page.locator(".sticky-mobile-cta")).toBeHidden();
      }
      assert.deepEqual(errors, [], `browser errors at ${width}`);
      console.log(`PASS ${width}px: shared shell, assets, overflow, school tabs, FAQ keyboard, direct/consultation forms, retry, attribution and success`);
      await context.close();
    }
    const rows = await backend.db.prepare("SELECT reference_code, service_type, utm_source, gclid, attribution_history_json FROM applications ORDER BY reference_code").all();
    assert.equal(rows.results.length, 8, "both browser form modes must reach real local D1 at all widths");
    assert.deepEqual(rows.results.map((row: { service_type: string }) => row.service_type), ["direct_application", "consultation", "direct_application", "consultation", "direct_application", "consultation", "direct_application", "consultation"]);
    assert.deepEqual(rows.results.map((row: { reference_code: string }) => row.reference_code), ["ST-000001", "ST-000002", "ST-000003", "ST-000004", "ST-000005", "ST-000006", "ST-000007", "ST-000008"]);
    assert(rows.results.every((row: { utm_source: string; gclid: string; attribution_history_json:string }) => row.utm_source === "line" && !row.gclid && JSON.parse(row.attribution_history_json).touches.length === 4));
    assert.equal((await backend.db.prepare("SELECT COUNT(*) AS n FROM integration_jobs").first()).n, 24);
    assert.deepEqual(backend.state.unexpected, []);
    console.log("PASS browser -> Next API bridge -> migrated Worker -> local D1: 8 applications, 24 jobs, original ST codes and attribution");
  } finally {
    await browser.close();
    server.closeAllConnections();
    server.close();
    await app.close();
    await backend?.mf.dispose();
    delete process.env.SIGNUP_LOCAL_BACKEND_ORIGIN;
  }
}

async function fillContact(page: Page) {
  await page.locator("#chineseName").fill("本機測試");
  await page.locator("#email").fill("local-test@example.invalid");
  await page.locator("#phone").fill("0900000000");
  await page.locator("#currentLocation").selectOption({ label: "台灣" });
}

main().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
