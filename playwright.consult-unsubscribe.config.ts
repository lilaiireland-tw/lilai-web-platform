import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/consult-unsubscribe",
  outputDir: "artifacts/consult-analytics/unsubscribe",
  workers: 1,
  timeout: 30_000,
  use: { javaScriptEnabled: false, serviceWorkers: "block" },
  projects: ["chromium", "firefox", "webkit"].map(browserName => ({
    name: browserName, use: { browserName: browserName as "chromium" | "firefox" | "webkit" },
  })),
});
