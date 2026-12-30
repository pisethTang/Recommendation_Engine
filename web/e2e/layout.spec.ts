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

for (const path of ["/", "/how-it-works", "/movie/dont-be-a-menace-to-south-central-while-drinking-your-juice-in-the-hood", "/movie/not-a-movie"]) {
  test(`nothing sticks out on the smallest phones: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    for (const summary of await page.locator("summary").all()) await summary.click();
    await page.getByRole("combobox").fill("a".repeat(100));
    await expect(page.getByText(/^No movies match/)).toBeVisible();

    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(content).toBeLessThanOrEqual(screen);
  });
}

// Two long words, a long title, and a page with a lot of names.
const LONG_TEXT = ["blackkklansman", "the-ten-commandments", "dont-be-a-menace-to-south-central-while-drinking-your-juice-in-the-hood", "the-godfather"];

for (const { width, size } of [
  { width: 320, size: "100%" },
  { width: 390, size: "200%" },
  { width: 1280, size: "200%" },
]) {
  test(`no text on a movie page is cut off, with a ${width}px screen and text at ${size}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const slug of LONG_TEXT) {
      await page.goto(`/movie/${slug}`);
      await page.addStyleTag({ content: `html { font-size: ${size} }` });

      const heading = page.getByRole("heading", { level: 1 });
      const [banner, text, words] = await heading.evaluate((element) => {
        const facts = element.parentElement!;
        const range = document.createRange();
        range.selectNodeContents(facts);
        return [facts.parentElement!, facts, range].map((part) => part.getBoundingClientRect().toJSON());
      });
      expect(text.top, slug).toBeGreaterThanOrEqual(banner.top);
      expect(text.bottom, slug).toBeLessThanOrEqual(banner.bottom);
      expect(words.right, slug).toBeLessThanOrEqual(banner.right);
    }
  });
}

test("the header fits at every width, and with enlarged text", async ({ page }) => {
  await page.goto("/how-it-works");
  const link = page.getByRole("banner").getByRole("link", { name: "How it works" });

  for (const size of ["100%", "200%"]) {
    await page.addStyleTag({ content: `html { font-size: ${size} !important }` });
    for (const width of [320, 390, 700, 720, 768, 860, 880, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const box = (await link.boundingBox())!;
      expect(box.x + box.width, `${width}px at ${size}`).toBeLessThanOrEqual(width);
      // One line of text
      expect(box.height, `${width}px at ${size}`).toBeLessThan(size === "100%" ? 30 : 60);
    }
  }
});
