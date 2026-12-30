import { defineConfig, devices } from "@playwright/test";
import config from "./playwright.config";
import { SITE_URL } from "./src/lib/site";

// The same visit and checks as on every pull request, but on the site that visitors use.
export default defineConfig({
  ...config,
  use: { ...config.use, baseURL: SITE_URL },
  testIgnore: undefined,
  testMatch: ["visit.spec.ts", "site.spec.ts", "live.spec.ts"],
  projects: [{ name: "live", use: devices["Desktop Chrome"] }],
  webServer: undefined,
  // One lost connection on the way to the site isn't a broken release.
  retries: 2,
});
