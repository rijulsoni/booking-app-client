import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the dev server (started here if not already running) and a running API
// (VITE_API_URL, default http://localhost:3000). Payments are stubbed, so nothing is charged or stored.
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:8080",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Locally use the installed Chrome; CI installs Playwright's Chromium.
    ...devices["Desktop Chrome"],
    channel: process.env.CI ? undefined : "chrome",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:8080",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
