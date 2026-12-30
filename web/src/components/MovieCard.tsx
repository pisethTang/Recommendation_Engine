import type { Movie } from "@/lib/catalogue";
import { LinkCard } from "./LinkCard";

type MovieCardProps = {
  movie: Movie;
  /** Why the movie was picked, such as "Also stars Al Pacino". */
  reason?: string;
};

export function MovieCard({ movie, reason }: MovieCardProps) {
  // Everything given to LinkCard is saved inside the page, so it only gets the facts it shows.
  const { slug, title, year, genres } = movie;

  return <LinkCard slug={slug} title={title} year={year} genres={genres} reason={reason} />;
}
