import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a page that breaks says so, and works again after Try again", async ({ page }) => {
  // Gives the movie page a genre that doesn't exist, which breaks its covers.
  await page.route("**/movie/**", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replaceAll('"genres":["', '"genres":["Not ') });
  });
  await page.goto("/");
  await page.getByRole("link", { name: /^The Shawshank Redemption/ }).click();

  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.unrouteAll();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "The Shawshank Redemption" })).toBeVisible();
});
