import { getPicks, type Movie, type PickKind } from "@/lib/catalogue";
import { explain } from "@/lib/explain";
import { MovieCard } from "./MovieCard";
import { Rail } from "./Rail";
import styles from "./RecommendationTabs.module.css";
import { Tabs } from "./tenfoot";

const KINDS: { kind: PickKind; title: string; intro: string }[] = [
  { kind: "similar", title: "Similar movies", intro: "They share people, themes or genres." },
  { kind: "fans", title: "Fans also liked", intro: "People who rated this highly also rated these highly." },
  { kind: "both", title: "Best of both", intro: "A mix of what they share and what fans like." },
];

/** One tab for each kind of recommendation that has data. A single kind gets a heading in place of a tab. */
export function RecommendationTabs({ movie }: { movie: Movie }) {
  const tabs = KINDS.flatMap(({ kind, title, intro }) => {
    const picks = getPicks(movie.slug, kind);
    if (picks.length === 0) return [];

    return {
      id: kind,
      title,
      content: (
        <Rail label={title} intro={<p className={styles.intro}>{intro}</p>}>
          {picks.map((pick) => (
            <MovieCard key={pick.slug} movie={pick} reason={explain(movie, pick, kind)} />
          ))}
        </Rail>
      ),
    };
  });
  if (tabs.length === 0) return null;

  if (tabs.length === 1) {
    return (
      <section className={`${styles.section} ${styles.single}`}>
        <h2 className={styles.heading}>{tabs[0].title}</h2>
        {tabs[0].content}
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Recommendations">
      <Tabs className={styles.tabs} label="Kinds of recommendations" tabs={tabs} />
    </section>
  );
}
