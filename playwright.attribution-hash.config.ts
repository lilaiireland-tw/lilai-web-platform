import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/consult-analytics",
  testMatch: "hash-navigation.spec.ts",
  globalSetup: "./tests/consult-analytics/global-setup.ts",
  outputDir: "artifacts/attribution-hash",
  workers: 1,
  timeout: 60_000,
  use: { serviceWorkers: "block", viewport: { width: 375, height: 812 } },
  projects: ["chromium", "firefox", "webkit"].map(name => ({ name, use: { browserName: name as "chromium" | "firefox" | "webkit" } })),
});
