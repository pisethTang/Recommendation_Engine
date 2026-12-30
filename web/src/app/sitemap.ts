import type { MetadataRoute } from "next";
import { movies } from "@/lib/catalogue";
import { SITE_URL } from "@/lib/site";

/** Lists every page for search engines, at /sitemap.xml. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/how-it-works", ...movies.map(({ slug }) => `/movie/${slug}`)].map((path) => ({ url: SITE_URL + path }));
}
