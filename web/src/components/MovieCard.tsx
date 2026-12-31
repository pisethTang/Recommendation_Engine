import { getPoster, type Movie } from "@/lib/catalogue";
import { LinkCard } from "./LinkCard";

type MovieCardProps = {
  movie: Movie;
  /** Why the movie was picked, such as "Also stars Al Pacino". */
  reason?: string;
  /** For the cards that everyone sees first: the browser gets their posters before any other. */
  first?: boolean;
};

export function MovieCard({ movie, reason, first }: MovieCardProps) {
  // Everything given to LinkCard is saved inside the page, so it only gets the facts it shows. That goes for a "false" too.
  const { slug, title, year, genres } = movie;

  return <LinkCard slug={slug} title={title} year={year} genres={genres} poster={getPoster(slug)} reason={reason} first={first || undefined} />;
}
