import { expect, test } from "@playwright/test";

test("an error reaches Sentry, without what the visitor searched for", async ({ page }) => {
  // Answers in Sentry's place, so that this test doesn't set off an alert.
  const reports: string[] = [];
  await page.route("**/envelope/**", async (route) => {
    reports.push(route.request().postData() ?? "");
    await route.fulfill({ json: {}, headers: { "Access-Control-Allow-Origin": "*" } });
  });

  await page.goto("/");
  await page.getByRole("combobox", { name: "Search movies" }).fill("zzzz");
  await expect(page.getByText('No movies match "zzzz".')).toBeVisible();
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error("a test of the live site");
    });
  });

  await expect.poll(() => reports.join("\n")).toContain("a test of the live site");
  expect(reports.join("\n")).not.toContain("zzzz");
});

test("Sentry can turn an error back into the code we wrote", async ({ page, request }) => {
  await page.goto("/");
  const scripts = await page.locator("script[src]").evaluateAll((all) => all.map((script) => (script as HTMLScriptElement).src));

  const sources: string[] = [];
  for (const script of scripts) {
    const map = (await (await request.get(script)).text()).match(/sourceMappingURL=(\S+)/)?.[1];
    if (!map) continue;
    const answer = await request.get(new URL(map, script).href);
    // Vercel blocks these files for new projects, so this fails if that setting is back on.
    expect(answer.status(), map).toBe(200);
    sources.push(await answer.text());
  }
  expect(sources.join("\n")).toContain("src/components/SearchBox.tsx");
});
