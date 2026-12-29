import { z } from "zod";
import moviesJson from "../../data/movies.json";
import recommendationsJson from "../../data/recommendations.json";
import { GENRE_NAMES } from "./genres";

/** True until the files in data/ come from the real models. */
export const IS_SAMPLE_DATA = true;

const movieSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string().min(1),
  year: z.number().int().min(1870),
  /** Most important first: the first one picks the card's colour. */
  genres: z.array(z.enum(GENRE_NAMES)).min(1),
  directors: z.array(z.string().min(1)),
  cast: z.array(z.string().min(1)),
});

const picksSchema = z.object({
  /** Content-based */
  similar: z.array(z.string()),
  /** Item-based or SVD, whichever scores better */
  fans: z.array(z.string()),
  /** Hybrid */
  both: z.array(z.string()),
});

export type Movie = z.infer<typeof movieSchema>;
export type PickKind = keyof z.infer<typeof picksSchema>;

/** Checks the data files, so a mistake in them stops the build. */
export function parseCatalogue(moviesData: unknown, recommendationsData: unknown) {
  const movies = z.array(movieSchema).parse(moviesData);
  const recommendations = z.record(z.string(), picksSchema).parse(recommendationsData);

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
    getPicks: (slug: string, kind: PickKind) =>
      (recommendations[slug]?.[kind] ?? []).map((pick) => bySlug.get(pick)!),
  };
}

export const { movies, getMovie, getPicks } = parseCatalogue(moviesJson, recommendationsJson);
