import type { CSSProperties, ReactNode } from "react";
import type { Movie } from "@/lib/catalogue";
import { GENRES, type Genre } from "@/lib/genres";
import styles from "./Cover.module.css";
import { Poster } from "./Poster";

/** What a cover is drawn from. */
export type CoverFacts = Pick<Movie, "slug" | "title" | "year" | "genres">;

// Drawings that run off the sides go from -1300 to 1500, so that they still fill a movie page on a 4K screen.
const wave = (y: number) => `M-1300 ${y}q50-60 100 0${"t100 0".repeat(27)}v30q-50 60-100 0${"t-100 0".repeat(27)}z`;
const stripe = (y: number) => `M-1300 ${y + 250} 1500 ${y - 450}v22L-1300 ${y + 272}z`;

/** One drawing per genre, on a 200 by 300 canvas. */
const SHAPES: Record<Genre, ReactNode> = {
  Action: <path d="M100 240 0 60v80zM100 240 60 20h50zM100 240 160 30l40 40zM100 240 200 130v60zM100 240 0 200v60zM100 240 200 250v50z" />,
  Adventure: <path d={wave(170) + wave(240)} />,
  Animation: <><circle cx="30" cy="262" r="22" /><circle cx="86" cy="226" r="34" /><circle cx="160" cy="160" r="52" /></>,
  Children: <path d="M20 220h60v60H20zM80 220h60v60H80zM50 160h60v60H50zM140 250l30-60 30 60z" />,
  Comedy: <><path d="M20 190a80 80 0 0 0 160 0z" /><circle cx="62" cy="150" r="14" /><circle cx="138" cy="150" r="14" /></>,
  Crime: <path d={[240, 282, 324, 366].map(stripe).join("")} />,
  Documentary: <path d="M20 150h74v56H20zM106 150h74v56h-74zM20 218h74v56H20zM106 218h74v56h-74z" />,
  Drama: <path d="M96 116a76 76 0 0 0 0 152zM104 142a76 76 0 0 1 0 152z" />,
  Fantasy: <path d="M-30 300 60 130l90 170zM80 300l70-120 80 120zM150 128a18 18 0 1 0 36 0 18 18 0 0 0-36 0z" />,
  "Film-Noir": <path d="M200 90 0 210v90h120z" />,
  Horror: <path d={`M-1300 300V240${"l25-60 25 60 25-90 25 90 25-70 25 70 25-110 25 110".repeat(14)}v60z`} />,
  Musical: <path d="M12 300V210h28v90zM50 300V150h28v150zM88 300V190h28v110zM126 300V130h28v170zM164 300V230h28v70z" />,
  Mystery: <path d="M100 130a40 40 0 0 1 22 73l22 77H56l22-77a40 40 0 0 1 22-73z" />,
  Romance: <path fillRule="evenodd" d="M10 205a58 58 0 1 0 116 0 58 58 0 1 0-116 0zM74 205a58 58 0 1 0 116 0 58 58 0 1 0-116 0z" />,
  "Sci-Fi": <path fillRule="evenodd" d="M10 210a90 90 0 1 0 180 0 90 90 0 1 0-180 0zm14 0a76 76 0 1 0 152 0 76 76 0 1 0-152 0zm22 0a54 54 0 1 0 108 0 54 54 0 1 0-108 0zm14 0a40 40 0 1 0 80 0 40 40 0 1 0-80 0zm22 0a18 18 0 1 0 36 0 18 18 0 1 0-36 0z" />,
  Thriller: <path fillRule="evenodd" d="M100 110 190 200 100 290 10 200zm0 24L34 200l66 66 66-66zm0 26 40 40-40 40-40-40z" />,
  War: <path d="M0 200 100 140l100 60v28L100 168 0 228zM0 246 100 186l100 60v28L100 214 0 274z" />,
  Western: <><circle cx="130" cy="170" r="46" /><path d="M-1300 300v-52H30v-26h50v26h40v-14h80v14h1300v52z" /></>,
};

/** The colours of a movie, as CSS variables. */
export function coverColours(movie: CoverFacts) {
  const { paper, ink, shape } = GENRES[movie.genres[0]];
  return { "--paper": paper, "--ink": ink, "--shape": shape } as CSSProperties;
}

/** The drawing alone. It's decoration, so screen readers skip it. */
export function CoverShape({ movie, className }: { movie: CoverFacts; className?: string }) {
  // The colour is always the main genre. The drawing is any of the genres, and its position
  // and size vary too, so that a row of crime movies doesn't show the same cover six times.
  const seed = [...movie.slug].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);
  const x = (seed % 7) * 8 - 24;
  const scale = 1 + (seed % 5) * 0.12;
  const flip = seed % 2 === 0 ? 1 : -1;
  const genre = movie.genres[seed % movie.genres.length];

  return (
    <svg className={className} viewBox="0 0 200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="var(--shape)" transform={`translate(${100 + x} 300) scale(${flip * scale} ${scale}) translate(-100 -300)`}>
        {SHAPES[genre]}
      </g>
    </svg>
  );
}

/** A designed cover. A poster goes on top, so the drawing shows while it loads, or if it never does. */
export function Cover({ movie, poster, first }: { movie: CoverFacts; poster?: string; first?: boolean }) {
  const size = movie.title.length > 32 ? "small" : movie.title.length > 16 ? "medium" : "large";
  const longestWord = Math.max(...movie.title.split(/\s/).map((word) => word.length));

  return (
    <span className={styles.cover} style={{ ...coverColours(movie), "--longest-word": longestWord } as CSSProperties}>
      <CoverShape movie={movie} className={styles.shape} />
      <span className={`${styles.title} ${styles[size]}`}>{movie.title}</span>{" "}
      <span className={styles.year}>{movie.year}</span>
      {poster && <Poster path={poster} first={first} />}
    </span>
  );
}
