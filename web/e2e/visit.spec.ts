import { expect, test } from "@playwright/test";

test("search for a movie, switch tabs, and open a recommendation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Search movies" }).fill("godf");
  await page.getByRole("option", { name: "The Godfather 1972" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Godfather");

  await page.getByRole("tab", { name: "Fans also liked" }).click();
  const panel = page.getByRole("tabpanel", { name: "Fans also liked" });
  await expect(panel.getByRole("listitem")).toHaveCount(12);
  await expect(page.getByRole("tabpanel", { name: "Similar movies" })).toBeHidden();

  await panel.getByRole("link", { name: "The Godfather Part II 1974" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Godfather Part II");
  await expect(page).toHaveTitle(/^Movies like The Godfather Part II \(1974\)/);
});

test("the same visit with only the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones have no Tab key");

  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to the main content" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox")).toBeFocused();

  await page.keyboard.type("godf");
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toHaveText("The Godfather Part II 1974");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Godfather Part II");

  await page.getByRole("tab", { name: "Similar movies" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Fans also liked" })).toBeFocused();

  const cards = page.getByRole("tabpanel").getByRole("link");
  await cards.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(cards.nth(1)).toBeFocused();
  const title = await cards.nth(1).innerText();
  await page.keyboard.press("Enter");
  await expect(page).not.toHaveURL(/the-godfather-part-ii$/);
  expect(title).toContain(await page.getByRole("heading", { level: 1 }).innerText());
});

test("a wrong address says so, and leads back to the movies", async ({ page }) => {
  const response = await page.goto("/movie/not-a-movie");

  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "See all the movies" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Start with a movie you love");
});
