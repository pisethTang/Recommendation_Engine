import { expect, test } from "@playwright/test";

test("an error reaches Sentry", async ({ page }) => {
  // Answers in Sentry's place, so that this test doesn't set off an alert.
  const reports: string[] = [];
  await page.route("**/envelope/**", async (route) => {
    reports.push(route.request().postData() ?? "");
    await route.fulfill({ json: {}, headers: { "Access-Control-Allow-Origin": "*" } });
  });

  await page.goto("/");
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error("a test of the live site");
    });
  });

  await expect.poll(() => reports.join("\n")).toContain("a test of the live site");
});
