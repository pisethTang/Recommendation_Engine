import { expect, test } from "vitest";
import { movies } from "@/lib/catalogue";
import sitemap from "./sitemap";

test("lists every page once", () => {
  const urls = sitemap().map(({ url }) => url);

  expect(urls).toHaveLength(movies.length + 2);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls).toContain("https://move-recommender.vercel.app/how-it-works");
  expect(urls).toContain("https://move-recommender.vercel.app/movie/the-godfather");
});
