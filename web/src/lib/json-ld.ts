import type { Movie } from "./catalogue";
import { SITE_URL } from "./site";

const person = (name: string) => ({ "@type": "Person", name });

/** The facts of a movie as JSON-LD, a format that search engines read. See https://schema.org/Movie */
export function movieFacts(movie: Movie) {
  const facts = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    url: `${SITE_URL}/movie/${movie.slug}`,
    datePublished: String(movie.year),
    genre: movie.genres,
    director: movie.directors.map(person),
    actor: movie.cast.map(person),
  };
  // Without this, a title that contains "</script>" could end the script and add its own code to the page.
  return JSON.stringify(facts).replaceAll("<", "\\u003c");
}
