import type { Movie, PickKind } from "./catalogue";

const list = new Intl.ListFormat("en-AU");

/** Says why a movie was picked, in a few words. */
export function explain(movie: Movie, pick: Movie, kind: PickKind): string {
  if (kind === "fans") return "Liked by the same people";

  return sharedFact(movie, pick) ?? (kind === "both" ? "Appeals to the same taste" : "Similar overall");
}

function sharedFact(movie: Movie, pick: Movie) {
  const directors = shared(movie.directors, pick.directors);
  if (directors.length > 0) return `Also directed by ${list.format(directors)}`;

  const series = shared(movie.series, pick.series);
  if (series.length > 0) return `Same series: ${series[0]}`;

  const actors = shared(movie.cast, pick.cast).slice(0, 2);
  if (actors.length > 0) return `Also stars ${list.format(actors)}`;

  const themes = shared(movie.themes, pick.themes).slice(0, 2);
  if (themes.length > 0) return `Same ${themes.length === 1 ? "theme" : "themes"}: ${list.format(themes)}`;

  const genres = shared(movie.genres, pick.genres);
  if (genres.length > 0) return `Same ${genres.length === 1 ? "genre" : "genres"}: ${list.format(genres)}`;
}

function shared<Item>(first: Item[], second: Item[]) {
  return first.filter((item) => second.includes(item));
}
