import { z } from "zod";
import moviesJson from "../../data/movies.json";
import postersJson from "../../data/posters.json";
import recommendationsJson from "../../data/recommendations.json";
import { GENRE_NAMES } from "./genres";

const movieSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string().min(1),
  year: z.number().int().min(1870),
  /** Most important first: the first one picks the card's colour. */
  genres: z.array(z.enum(GENRE_NAMES)).min(1),
  directors: z.array(z.string().min(1)),
  cast: z.array(z.string().min(1)),
  /** Such as "The Godfather" */
  series: z.array(z.string().min(1)),
  /** What it's about, such as "organized crime" */
  themes: z.array(z.string().min(1)),
});

/** The last part of each poster's address on TMDB, by slug. A movie without one gets a drawn cover. */
const postersSchema = z.record(z.string(), z.string().regex(/^\/\w+\.jpg$/));

/** A model that isn't built yet has no picks. */
const slugs = z.array(z.string()).default([]);

const picksSchema = z.object({
  /** Content-based */
  similar: slugs,
  /** Item-based or SVD, whichever scores better */
  fans: slugs,
  /** Hybrid */
  both: slugs,
});

export type Movie = z.infer<typeof movieSchema>;
export type PickKind = keyof z.infer<typeof picksSchema>;

/** Checks the data files, so a mistake in them stops the build. */
export function parseCatalogue(moviesData: unknown, recommendationsData: unknown, postersData: unknown = {}) {
  const movies = z.array(movieSchema).parse(moviesData);
  const recommendations = z.record(z.string(), picksSchema).parse(recommendationsData);
  const posters = postersSchema.parse(postersData);

  const bySlug = new Map(movies.map((movie) => [movie.slug, movie]));
  if (bySlug.size !== movies.length) {
    throw new Error("Two movies have the same slug");
  }

  for (const [slug, picks] of Object.entries(recommendations)) {
    for (const pick of [slug, ...Object.values(picks).flat()]) {
      if (!bySlug.has(pick)) {
        throw new Error(`The recommendations for "${slug}" mention "${pick}", which isn't in the movies`);
      }
    }
    if (Object.values(picks).flat().includes(slug)) {
      throw new Error(`"${slug}" recommends itself`);
    }
  }

  return {
    movies,
    getMovie: (slug: string) => bySlug.get(slug),
    getPoster: (slug: string): string | undefined => posters[slug],
    getPicks: (slug: string, kind: PickKind) =>
      (recommendations[slug]?.[kind] ?? []).map((pick) => bySlug.get(pick)!),
  };
}

export const { movies, getMovie, getPoster, getPicks } = parseCatalogue(moviesJson, recommendationsJson, postersJson);
