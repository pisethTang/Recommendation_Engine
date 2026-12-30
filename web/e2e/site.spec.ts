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
