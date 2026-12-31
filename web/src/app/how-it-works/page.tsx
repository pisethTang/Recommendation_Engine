import type { Metadata } from "next";
import Link from "next/link";
import { LineChart } from "@/components/LineChart";
import { MovieCard } from "@/components/MovieCard";
import { getMovie, getPicks, movies, type PickKind } from "@/lib/catalogue";
import { explain } from "@/lib/explain";
import { count, percent, percentWithDecimal } from "@/lib/format";
import { contentShare, models, people, ratings } from "@/lib/scores";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "How it works",
  description: "How each list of recommendations is made, and how the models behind them score on real ratings.",
  alternates: { canonical: "/how-it-works" },
};

/** Its three lists have little in common, which shows what each model looks for. */
const EXAMPLE = getMovie("e-t-the-extra-terrestrial")!;

const LISTS: { kind: PickKind; title: string; model: string; text: string }[] = [
  {
    kind: "similar",
    title: "Similar movies",
    model: "Content-based",
    text: "This model compares facts: directors, actors, series, themes and genres. Sharing something rare, such as a director, counts for more than sharing something common, such as a genre. It works even for a movie that nobody has rated.",
  },
  {
    kind: "fans",
    title: "Fans also liked",
    model: "Item-based collaborative filtering",
    text: "This model compares ratings. Two movies match when the same people rated both of them above their own average. It knows nothing else about a movie, so it can link two that share no facts at all.",
  },
  {
    kind: "both",
    title: "Best of both",
    model: "Hybrid",
    text: `This model is a mix: ${percent(contentShare)} comes from the facts above, and ${percent(1 - contentShare)} from a fourth model called SVD (singular value decomposition). SVD reduces millions of ratings to 50 patterns of taste, and matches movies with similar patterns.`,
  },
];

const ROWS = [
  { name: "Hybrid", use: "Best of both", scores: models.hybrid },
  { name: "SVD", use: "Part of the hybrid", scores: models.svd },
  { name: "Item-based", use: "Fans also liked", scores: models.item },
  { name: "Content-based", use: "Similar movies", scores: models.content },
  { name: "No model", use: "The same movies on every page", scores: models.none },
];

const COLUMNS = [
  {
    name: "Typical error",
    meaning: "How many stars its predictions are off by (RMSE). Lower is better.",
    value: ({ rmse }: Scores) => rmse,
    show: (value: number) => value.toFixed(3),
    best: Math.min,
  },
  {
    name: "Right order",
    meaning: "Of one liked and one disliked movie, how often it puts the liked one first (ROC area). Guessing gets 50%.",
    value: ({ rocArea }: Scores) => rocArea,
    show: percentWithDecimal,
    best: Math.max,
  },
  {
    name: "Finds a favourite",
    meaning: "How often one hidden favourite is among its first ten movies (hit rate).",
    value: ({ hitRate }: Scores) => hitRate,
    show: percentWithDecimal,
    best: Math.max,
  },
  {
    name: "Movies shown",
    meaning: `How many of the ${count(movies.length)} movies it recommended in this test.`,
    value: ({ moviesPicked }: Scores) => moviesPicked,
    show: count,
    best: Math.max,
  },
];

type Scores = (typeof models)["hybrid"];
type Curve = "roc" | "precisionRecall";

/** The curves have a point at every 2%. */
const STEPS = models.hybrid.roc.map((_, i) => i / 50);
/** The charts open at 20%, and their notes describe that point. */
const START = STEPS.indexOf(0.2);

const curves = (curve: Curve, from = 0) => [
  { name: "Hybrid", values: models.hybrid[curve].slice(from) },
  { name: "Content-based", values: models.content[curve].slice(from) },
  { name: "No model", values: models.none[curve].slice(from) },
];

/** The share of the hidden ratings that were liked, which is what random picks get. */
const guess = models.none.precisionRecall.at(-1)!;

export default function HowItWorksPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>How it works</h1>
      <p className={styles.intro}>
        Each movie page has three lists, and a different model makes each one. A model is a set of rules for deciding which movies
        belong together. Here is what each one looks for, and how well it does.
      </p>

      <section className={styles.section} aria-labelledby="lists">
        <h2 id="lists">Three lists for one movie</h2>
        <p>
          These are the first three movies in each list for{" "}
          <Link href={`/movie/${EXAMPLE.slug}`}>{EXAMPLE.title}</Link> ({EXAMPLE.year}).
        </p>
        {LISTS.map(({ kind, title, model, text }) => (
          <div key={kind} className={styles.list}>
            <div>
              <h3>{title}</h3>
              <p className={styles.model}>{model}</p>
              <p>{text}</p>
            </div>
            <ul className={styles.picks}>
              {getPicks(EXAMPLE.slug, kind)
                .slice(0, 3)
                .map((pick) => (
                  <li key={pick.slug}>
                    <MovieCard movie={pick} reason={explain(EXAMPLE, pick, kind)} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>

      <section className={styles.section} aria-labelledby="scores">
        <h2 id="scores">Which model is best?</h2>
        <p>
          It depends on the job. The hybrid is the best at predicting how much someone will like a movie. Item-based is the best of the
          four at putting a favourite in a list of ten.
        </p>
        <p id="scores-caption" className={styles.caption}>
          Scores on {count(ratings)} real ratings that the models never saw. The best in each column is in bold.
        </p>
        {/* Focusable, so that the arrow keys can scroll it on a narrow screen. */}
        <div className={styles.scroller} role="region" aria-labelledby="scores-caption" tabIndex={0}>
          <table className={styles.scores} aria-labelledby="scores-caption">
            <thead>
              <tr>
                <th scope="col">Model</th>
                {COLUMNS.map(({ name, meaning }) => (
                  <th key={name} scope="col">
                    {name}
                    <span className={styles.meaning}>{meaning}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ name, use, scores }) => (
                <tr key={name}>
                  <th scope="row">
                    <span className={styles.name}>{name}</span>
                    <span className={styles.meaning}>{use}</span>
                  </th>
                  {COLUMNS.map(({ name: column, value, show, best }) => {
                    const isBest = value(scores) === best(...ROWS.map((row) => value(row.scores)));
                    return (
                      <td key={column}>
                        {isBest ? (
                          <strong>
                            {show(value(scores))}
                            <span className={styles.hidden}> (best)</span>
                          </strong>
                        ) : (
                          show(value(scores))
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Using no model finds a favourite most often, because it shows nearly the same ten famous movies on every page, and most people
          have rated famous movies. Item-based comes close to that with {count(models.item.moviesPicked)} different movies.
        </p>

        <div className={styles.charts}>
          <LineChart
            title="How many of its picks are right?"
            note={`When the hybrid has found ${percent(STEPS[START])} of the movies people liked, ${percent(models.hybrid.precisionRecall[START])} of its picks are right. Without a model, it's ${percent(models.none.precisionRecall[START])}.`}
            xLabel="Liked movies found"
            yLabel="Picks that were liked"
            // At 0% there are no picks to be right about, so this one starts at 2%.
            xs={STEPS.slice(1)}
            lines={curves("precisionRecall", 1)}
            reference={{ name: "Guessing", values: STEPS.slice(1).map(() => guess) }}
            yFrom={0.5}
            start={START - 1}
          />
          <LineChart
            title="How many liked movies does it find?"
            note={`When ${percent(STEPS[START])} of the disliked movies have slipped in, the hybrid has found ${percent(models.hybrid.roc[START])} of the liked ones. Without a model, it's ${percent(models.none.roc[START])}.`}
            xLabel="Disliked movies picked by mistake"
            yLabel="Liked movies found"
            xs={STEPS}
            lines={curves("roc")}
            reference={{ name: "Guessing", values: STEPS }}
            start={START}
          />
        </div>
        <p className={styles.small}>
          These are the precision-recall curve and the ROC curve. SVD and item-based are left out, because their lines almost cover the
          hybrid&apos;s.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="test">
        <h2 id="test">How they were tested</h2>
        <ol>
          <li>About a fifth of the ratings of {count(people)} people were hidden before the models were built.</li>
          <li>
            Each model predicted the hidden ratings. A person &quot;liked&quot; a movie if they rated it above their own average, and a
            hidden favourite is one of those.
          </li>
          <li>
            Half of the hidden ratings were for choices: how much of each model goes into the hybrid, and which model makes
            &quot;Fans also liked&quot;. The other half gave the scores above, so no choice was scored on the ratings that led to it.
          </li>
        </ol>
        <h3>What the scores can&apos;t tell you</h3>
        <ul>
          <li>The ratings come from people who chose to rate many movies. Your taste may differ from theirs.</li>
          <li>They show what people liked. They don&apos;t show if a recommendation would have led someone to watch it.</li>
          <li>Only the most-rated movies are included, so the scores say little about rare ones.</li>
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="data">
        <h2 id="data">Where the data comes from</h2>
        <ul>
          <li>
            <a href="https://grouplens.org/datasets/movielens/32m/">MovieLens 32M</a>, by the GroupLens research group at the University
            of Minnesota: the ratings, genres and years. It is described in{" "}
            <a href="https://doi.org/10.1145/2827872">The MovieLens Datasets: History and Context</a> (Harper and Konstan, 2015).
          </li>
          <li>
            <a href="https://www.wikidata.org/">Wikidata</a>, a free public database: the titles, directors, actors, series and themes.
          </li>
          <li>
            <a href="https://www.themoviedb.org/">TMDB</a>: the posters. The models don&apos;t use them, or anything else from TMDB.
          </li>
        </ul>
        <p className={styles.credit}>
          {/* eslint-disable-next-line @next/next/no-img-element -- A small SVG has nothing to resize. */}
          <img src="/tmdb.svg" alt="TMDB" width={92} height={12} loading="lazy" />
          This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
        </p>
        <p>
          The code for the models, the test and this site is <a href="https://github.com/pisethTang/Recommendation_Engine">on GitHub</a>.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="visitors">
        <h2 id="visitors">What this site collects about you</h2>
        <p>
          This site uses <a href="https://sentry.io/">Sentry</a>, a service that finds problems on websites. Your browser tells it which
          pages you open, how fast they load, and what went wrong if something breaks. Sentry also records your IP address, which shows
          roughly where you are, and the browser you use. It stores all of this in the United States.
        </p>
        <p>
          What you type in the search box isn&apos;t sent to Sentry. The posters load from TMDB&apos;s servers, so TMDB gets your IP address too.
        </p>
      </section>
    </div>
  );
}
