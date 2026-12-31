import type { Metadata } from "next";
import { Rail } from "@tenfoot-stream/ui";
import { MovieCard } from "@/components/MovieCard";
import { movies } from "@/lib/catalogue";
import type { Genre } from "@/lib/genres";
import styles from "./page.module.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const PER_ROW = 14;
const GENRE_ROWS: Genre[] = ["Sci-Fi", "Comedy", "Crime", "Animation", "Horror", "War"];

// The file lists the most-rated movies first, so every row starts with its best known.
const mostRated = movies.slice(0, PER_ROW);
const rows = [
  { title: "Most rated", picks: mostRated },
  ...GENRE_ROWS.map((genre) => ({
    title: genre,
    picks: movies.filter((movie) => movie.genres[0] === genre && !mostRated.includes(movie)).slice(0, PER_ROW),
  })),
];

export default function HomePage() {
  return (
    <>
      <div className={styles.page}>
        <h1 className={styles.heading}>Start with a movie you love</h1>
        <p className={styles.intro}>Pick one to see what&apos;s like it, and why. Search finds the rest.</p>
      </div>
      <div className={styles.rows}>
        {rows.map(({ title, picks }, row) => (
          <Rail key={title} className={styles.row} title={title} scrollButtons>
            {picks.map((movie, i) => (
              <MovieCard key={movie.slug} movie={movie} first={row === 0 && i < 3} />
            ))}
          </Rail>
        ))}
      </div>
    </>
  );
}
