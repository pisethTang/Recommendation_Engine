import { expect, test } from "@playwright/test";

// One movie for each drawing that runs off the sides of the banner.
const WIDE_DRAWINGS = {
  Adventure: "/movie/spirited-away",
  Crime: "/movie/out-of-sight",
  Horror: "/movie/hannibal",
  Western: "/movie/young-guns",
};

for (const [genre, path] of Object.entries(WIDE_DRAWINGS)) {
  test(`the ${genre} drawing fills the banner on a 4K screen`, async ({ page }) => {
    await page.setViewportSize({ width: 3840, height: 2000 });
    await page.goto(path);

    // The last path is the part that runs off both sides.
    const box = await page.locator("main svg").first().locator("path").last().boundingBox();
    expect(box!.x).toBeLessThanOrEqual(0);
    expect(box!.x + box!.width).toBeGreaterThanOrEqual(3840);
  });
}

test("the tabs stay in place when they change", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 945 });
  // Some tabs have longer reasons under their cards than others.
  await page.goto("/movie/spirited-away");
  const tabs = page.getByRole("tablist");
  const before = await tabs.boundingBox();

  for (const name of ["Fans also liked", "Best of both"]) {
    await page.getByRole("tab", { name }).click();
    await expect(page.getByRole("tabpanel", { name })).toBeVisible();
    expect(await tabs.boundingBox()).toEqual(before);
  }
});

test("the recommendations and their reasons show without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 945 });
  await page.goto("/movie/spirited-away");

  await expect(page.getByRole("tabpanel").getByText("Same series: Studio Ghibli Feature Films").first()).toBeInViewport({ ratio: 1 });
});

for (const path of ["/", "/movie/dont-be-a-menace-to-south-central-while-drinking-your-juice-in-the-hood", "/movie/not-a-movie"]) {
  test(`nothing sticks out on the smallest phones: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);

    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(content).toBeLessThanOrEqual(screen);
  });
}
