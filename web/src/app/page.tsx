import { MovieCard } from "@/components/MovieCard";
import { movies } from "@/lib/catalogue";
import styles from "./page.module.css";

/** The file lists the most-rated movies first. */
const SHOWN = 60;

export default function HomePage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Start with a movie you love</h1>
      <p className={styles.intro}>Pick one to see what&apos;s like it, and why. Search finds the rest.</p>
      <ul className={styles.grid}>
        {movies.slice(0, SHOWN).map((movie) => (
          <li key={movie.slug}>
            <MovieCard movie={movie} />
          </li>
        ))}
      </ul>
    </div>
  );
}
