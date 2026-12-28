import type { Movie } from "./catalogue";

/** Makes "Amélie" and "amelie", or "Mad Max: Fury" and "mad max fury", the same. */
function simplify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\p{M}'’]/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Returns a function that finds movies by title, best match first. */
export function createSearch(movies: Movie[]) {
  const entries = movies.map((movie) => {
    const title = simplify(movie.title);
    return { movie, title, withoutArticle: title.replace(/^(the|an?) /, "") };
  });

  return (text: string, limit = 8): Movie[] => {
    const query = simplify(text);
    if (!query) return [];

    // When two match equally well, the shorter title wins: "godf" finds The Godfather before Part II.
    return entries
      .map((entry) => ({ movie: entry.movie, rank: rank(entry, query) }))
      .filter(({ rank }) => rank < Infinity)
      .sort((a, b) => a.rank - b.rank || a.movie.title.length - b.movie.title.length)
      .slice(0, limit)
      .map(({ movie }) => movie);
  };
}

/** How well a title matches. Lower is better. */
function rank({ title, withoutArticle }: { title: string; withoutArticle: string }, query: string) {
  if (title === query || withoutArticle === query) return 0;
  if (title.startsWith(query) || withoutArticle.startsWith(query)) return 1;
  if (title.includes(` ${query}`)) return 2;

  const titleWords = title.split(" ");
  if (query.split(" ").every((word) => titleWords.some((titleWord) => titleWord.startsWith(word)))) return 3;
  if (title.includes(query)) return 4;
  return Infinity;
}
