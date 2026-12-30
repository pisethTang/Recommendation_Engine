import type { Movie } from "./catalogue";

/** Makes "Amélie" and "amelie", "Lilo & Stitch" and "lilo and stitch", or "E.T." and "et" the same. */
function simplify(text: string) {
  return text
    .normalize("NFD")
    .replaceAll("&", " and ")
    // The dots in initials
    .replace(/(?<=\b\p{L})\.(?=\p{L}\b)/gu, "")
    .replace(/[\p{M}'’]/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Returns a function that finds movies by title, best match first. Pass the most popular movies first. */
export function createSearch(movies: Movie[]) {
  const entries = movies.map((movie) => {
    const title = simplify(movie.title);
    const withoutArticle = title.replace(/^(the|an?) /, "");
    return { movie, title, withoutArticle, joined: withoutArticle.replaceAll(" ", "") };
  });

  return (text: string, limit = 8): Movie[] => {
    const query = simplify(text);
    if (!query) return [];

    // Sorting keeps the order of equal matches, so the more popular one stays first.
    return entries
      .map((entry) => ({ movie: entry.movie, rank: rank(entry, query) }))
      .filter(({ rank }) => rank < Infinity)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, limit)
      .map(({ movie }) => movie);
  };
}

/** How well a title matches. Lower is better. */
function rank({ title, withoutArticle, joined }: { title: string; withoutArticle: string; joined: string }, query: string) {
  if (title === query || withoutArticle === query) return 0;
  if (title.startsWith(query) || withoutArticle.startsWith(query)) return 1;
  if (title.includes(` ${query}`)) return 2;

  const titleWords = title.split(" ");
  if (query.split(" ").every((word) => titleWords.some((titleWord) => titleWord.startsWith(word)))) return 3;
  if (title.includes(query)) return 4;
  // "spiderman" finds "Spider-Man"
  if (joined.startsWith(query.replaceAll(" ", ""))) return 5;
  return Infinity;
}
