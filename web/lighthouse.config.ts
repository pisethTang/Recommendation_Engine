import { defineConfig } from "@playwright/test";
import config from "./playwright.config";

// Apart from the other tests, because a busy computer makes every page look slow.
export default defineConfig({
  ...config,
  testIgnore: undefined,
  testMatch: "lighthouse.spec.ts",
  projects: undefined,
  fullyParallel: false,
  workers: 1,
  timeout: 120_000,
});
