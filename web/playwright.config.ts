import { defineConfig, devices } from "@playwright/test";

const SITE = "http://127.0.0.1:4320";

export default defineConfig({
  testDir: "e2e",
  testIgnore: ["lighthouse.spec.ts", "live.spec.ts"],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  // For a failed test, keeps a recording of every step to look at.
  use: { baseURL: SITE, trace: "retain-on-failure" },
  // The visit runs in every browser. The rest would find the same mistakes in each, so they run where it makes a difference.
  projects: [
    { name: "chrome", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"], testMatch: "visit.spec.ts" },
    { name: "safari", use: devices["Desktop Safari"], testMatch: "visit.spec.ts" },
    { name: "phone", use: devices["iPhone 15"], testMatch: ["visit.spec.ts", "accessibility.spec.ts"] },
  ],
  // The built site, so run "pnpm build" first.
  webServer: { command: "next start -H 127.0.0.1 -p 4320", url: SITE, reuseExistingServer: !process.env.CI },
});
