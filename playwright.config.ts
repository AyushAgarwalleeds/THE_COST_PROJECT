import { defineConfig } from "@playwright/test";
const baseURL = process.env.COST_TEST_URL || "http://127.0.0.1:4193";
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 60000,
  reporter: "list",
  use: {
    baseURL,
    channel: process.env.COST_BROWSER_CHANNEL || "chrome",
    headless: true,
    viewport: { width: 1440, height: 980 },
  },
  webServer: process.env.COST_TEST_URL
    ? undefined
    : {
        command: "npm run start -- --hostname 127.0.0.1 --port 4193",
        url: baseURL + "/api/v1/health",
        reuseExistingServer: false,
        timeout: 60000,
      },
});
