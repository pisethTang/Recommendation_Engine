import { expect, test } from "@playwright/test";

const PAGES = ["/", "/how-it-works", "/movie/the-godfather", "/movie/not-a-movie"];

for (const path of PAGES) {
  test(`the browser blocks nothing and reports no errors: ${path}`, async ({ page }) => {
    // A rule in the CSP that is too strict shows up here.
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    // Stands in for TMDB, so a slow day there can't fail this. The CSP still has to allow the address.
    await page.route("https://image.tmdb.org/**", (route) => route.fulfill({ contentType: "image/svg+xml", body: "<svg xmlns='http://www.w3.org/2000/svg'/>" }));

    await page.goto(path);
    await page.getByRole("combobox", { name: "Search movies" }).fill("star");
    await expect(page.getByRole("option").first()).toBeVisible();

    // The browser always mentions a 404, and that page has to be one.
    expect(problems.filter((problem) => !problem.includes("404"))).toEqual([]);
  });
}

test("every answer has the security headers", async ({ request }) => {
  for (const path of [...PAGES, "/api/search?q=star", "/sitemap.xml"]) {
    const headers = (await request.get(path)).headers();

    expect(headers["content-security-policy"], path).toContain("default-src 'self'");
    expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"], path).not.toContain("unsafe-eval");
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(headers["x-powered-by"], path).toBeUndefined();
  }
});

test("a poster that doesn't load leaves the drawn cover", async ({ page }) => {
  await page.route("https://image.tmdb.org/**", (route) => route.abort());
  await page.goto("/movie/the-godfather");

  const poster = page.locator("img[src*='tmdb.org']").first();
  test.skip((await poster.count()) === 0, "posters.json is empty, so posters are switched off");
  await expect(poster).toBeHidden();
  await expect(page.getByRole("link", { name: /^The Godfather Part II 1974/ }).first()).toBeVisible();
});

test("posters wait until their card is about to come into view", async ({ page }) => {
  const asked = new Set<string>();
  await page.route("https://image.tmdb.org/**", (route) => {
    asked.add(route.request().url());
    return route.fulfill({ contentType: "image/svg+xml", body: "<svg xmlns='http://www.w3.org/2000/svg'/>" });
  });
  await page.goto("/movie/the-godfather");
  test.skip((await page.locator("img[src*='tmdb.org']").count()) === 0, "posters.json is empty, so posters are switched off");
  const open = page.getByRole("tabpanel");

  // The last card of the row is off the screen, and the other two tabs are closed.
  await expect(open.locator("img").nth(3)).toBeAttached();
  await expect(open.getByRole("link").last().locator("img")).toHaveCount(0);
  await expect(page.locator("[role=tabpanel][hidden] img")).toHaveCount(0);
  const atFirst = asked.size;
  expect(atFirst).toBeLessThan(12);

  await open.getByRole("link").last().scrollIntoViewIfNeeded();
  await expect(open.getByRole("link").last().locator("img")).toBeAttached();

  await page.getByRole("tab", { name: "Fans also liked" }).click();
  await expect(open.locator("img").first()).toBeAttached();
  await expect.poll(() => asked.size).toBeGreaterThan(atFirst);
});

test("a script from another site doesn't run", async ({ page }) => {
  await page.route("https://example.com/**", (route) => route.fulfill({ contentType: "text/javascript", body: "window.wasHere = true" }));
  await page.goto("/");

  const result = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://example.com/bad.js";
        script.onload = () => resolve("ran");
        script.onerror = () => resolve("blocked");
        document.head.append(script);
      }),
  );
  expect(result).toBe("blocked");
});

test("search engines find every page, and the facts of a movie", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://move-recommender.vercel.app/sitemap.xml");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  expect(urls.length).toBeGreaterThan(4000);
  // Every 500th, because opening them all takes too long.
  for (const path of urls.filter((_, i) => i % 500 === 0)) {
    expect((await request.get(path)).status(), path).toBe(200);
  }

  await page.goto("/movie/the-godfather");
  const facts = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(facts).toMatchObject({ "@type": "Movie", name: "The Godfather", datePublished: "1972" });
});

test("a movie page stays small", async ({ request }) => {
  // There are 4,985 of these pages in every release, so 10 KB more on each one adds 50 MB.
  const page = await (await request.get("/movie/the-godfather")).body();

  expect(page.length).toBeLessThan(65_000);
});

test("each page has its own title, description and address", async ({ page }) => {
  const seen = { titles: new Set(), descriptions: new Set() };
  for (const path of ["/", "/how-it-works", "/movie/the-godfather"]) {
    await page.goto(path);
    seen.titles.add(await page.title());
    seen.descriptions.add(await page.locator('meta[name="description"]').getAttribute("content"));

    const address = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(address!).href).toBe(new URL(path, "https://move-recommender.vercel.app").href);
  }
  expect(seen.titles.size).toBe(3);
  expect(seen.descriptions.size).toBe(3);
});
