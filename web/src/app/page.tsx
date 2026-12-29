import { MovieCard } from "@/components/MovieCard";
import { movies } from "@/lib/catalogue";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Start with a movie you love</h1>
      <p className={styles.intro}>Pick one to see three ways of choosing what to watch next.</p>
      <ul className={styles.grid}>
        {movies.map((movie) => (
          <li key={movie.slug}>
            <MovieCard movie={movie} />
          </li>
        ))}
      </ul>
    </div>
  );
}
