import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** axe finds mistakes such as missing labels and text that is too pale. It can't tell if a page makes sense. */
async function expectNoMistakes(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  // Shows what is wrong and where, when it fails.
  expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.html) }))).toEqual([]);
}

test("home page", async ({ page }) => {
  await page.goto("/");
  await expectNoMistakes(page);
});

test("search, with matches and without", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Search movies" });

  await search.fill("star");
  await expect(page.getByRole("option")).toHaveCount(8);
  await search.press("ArrowDown");
  await expectNoMistakes(page);

  await search.fill("zzzz");
  await expect(page.getByText('No movies match "zzzz".')).toBeVisible();
  await expectNoMistakes(page);
});

test("movie page, in every tab", async ({ page }) => {
  await page.goto("/movie/spirited-away");
  for (const name of ["Similar movies", "Fans also liked", "Best of both"]) {
    await page.getByRole("tab", { name }).click();
    await expect(page.getByRole("tabpanel", { name })).toBeVisible();
    await expectNoMistakes(page);
  }
});

test("page not found", async ({ page }) => {
  await page.goto("/movie/not-a-movie");
  await expectNoMistakes(page);
});
