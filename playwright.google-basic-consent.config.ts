import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/google-basic-consent", globalSetup: "./tests/google-basic-consent/setup.ts",
  outputDir: ".next/google-basic-consent-results", workers: 1, timeout: 30000,
  use: { browserName: "chromium", serviceWorkers: "block" },
});
