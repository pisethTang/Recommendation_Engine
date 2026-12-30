import type { Movie } from "@/lib/catalogue";
import { Cover } from "./Cover";
import { LinkCard } from "./LinkCard";
import styles from "./MovieCard.module.css";

type MovieCardProps = {
  movie: Movie;
  /** Why the movie was picked, such as "Also stars Al Pacino". */
  reason?: string;
};

export function MovieCard({ movie, reason }: MovieCardProps) {
  return (
    <LinkCard
      className={styles.card}
      href={`/movie/${movie.slug}`}
      title={`${movie.title} ${movie.year}`}
      cover={<Cover movie={movie} />}
      detail={reason}
    />
  );
}
