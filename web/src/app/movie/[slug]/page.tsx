import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoverShape, coverColours } from "@/components/Cover";
import { RecommendationTabs } from "@/components/RecommendationTabs";
import { getMovie, movies } from "@/lib/catalogue";
import { movieFacts } from "@/lib/json-ld";
import styles from "./page.module.css";

// Every page is built beforehand, so any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return movies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/movie/[slug]">): Promise<Metadata> {
  const movie = getMovie((await params).slug);
  if (!movie) return {};

  return {
    title: `Movies like ${movie.title} (${movie.year})`,
    description: `What to watch after ${movie.title} (${movie.year}), and why each movie was picked.`,
    alternates: { canonical: `/movie/${movie.slug}` },
  };
}

export default async function MoviePage({ params }: PageProps<"/movie/[slug]">) {
  const movie = getMovie((await params).slug);
  if (!movie) notFound();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: movieFacts(movie) }} />
      <div className={styles.hero} style={coverColours(movie)}>
        <CoverShape movie={movie} className={styles.shape} />
        <div className={styles.facts}>
          <h1 className={movie.title.length > 24 ? styles.longTitle : styles.title}>{movie.title}</h1>
          <p className={styles.line}>
            {movie.year} · {movie.genres.join(", ")}
          </p>
          <dl className={styles.people}>
            <div>
              <dt>Directed by</dt>
              <dd>{movie.directors.join(", ")}</dd>
            </div>
            {movie.cast.length > 0 && (
              <div>
                <dt>Starring</dt>
                <dd>{movie.cast.join(", ")}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
      <RecommendationTabs movie={movie} />
    </>
  );
}
