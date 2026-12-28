import Link from "next/link";
import type { Movie } from "@/lib/catalogue";
import { Cover } from "./Cover";
import styles from "./MovieCard.module.css";

type MovieCardProps = {
  movie: Movie;
  /** Why the movie was picked, such as "Also stars Al Pacino". */
  reason?: string;
};

export function MovieCard({ movie, reason }: MovieCardProps) {
  return (
    <>
      <Link className={styles.link} href={`/movie/${movie.slug}`}>
        <Cover movie={movie} />
      </Link>
      {reason && <p className={styles.reason}>{reason}</p>}
    </>
  );
}
