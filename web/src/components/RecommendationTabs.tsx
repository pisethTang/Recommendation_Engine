import { Rail, Tabs } from "@tenfoot-stream/ui";
import { getPicks, type Movie, type PickKind } from "@/lib/catalogue";
import { explain } from "@/lib/explain";
import { MovieCard } from "./MovieCard";
import styles from "./RecommendationTabs.module.css";

const KINDS: { kind: PickKind; title: string; intro: string }[] = [
  { kind: "similar", title: "Similar movies", intro: "They share people, themes or genres." },
  { kind: "fans", title: "Fans also liked", intro: "People who rated this highly also rated these highly." },
  { kind: "both", title: "Best of both", intro: "A mix of what they share and what fans like." },
];

/** One tab for each kind of recommendation that has data. */
export function RecommendationTabs({ movie }: { movie: Movie }) {
  const tabs = KINDS.flatMap(({ kind, title, intro }) => {
    const picks = getPicks(movie.slug, kind);
    if (picks.length === 0) return [];

    return {
      id: kind,
      title,
      content: (
        <Rail className={styles.rail} title={title} hideTitle description={intro} scrollButtons>
          {picks.map((pick) => (
            <MovieCard key={pick.slug} movie={pick} reason={explain(movie, pick, kind)} />
          ))}
        </Rail>
      ),
    };
  });
  if (tabs.length === 0) return null;

  return (
    <section className={styles.section} aria-label="Recommendations">
      <Tabs className={styles.tabs} label="Kinds of recommendations" tabs={tabs} />
    </section>
  );
}
