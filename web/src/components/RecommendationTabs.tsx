import { getPicks, type Movie, type PickKind } from "@/lib/catalogue";
import { explain } from "@/lib/explain";
import { MovieCard } from "./MovieCard";
import { Rail } from "./Rail";
import styles from "./RecommendationTabs.module.css";
import { Tabs } from "./Tabs";

const KINDS: { kind: PickKind; label: string; intro: string }[] = [
  { kind: "similar", label: "Similar movies", intro: "They share a director, cast or genre." },
  { kind: "fans", label: "Fans also liked", intro: "People who rated this highly also rated these highly." },
  { kind: "both", label: "Best of both", intro: "A mix of what they share and what fans like." },
];

/** One tab for each kind of recommendation. A kind without data has no tab. */
export function RecommendationTabs({ movie }: { movie: Movie }) {
  const tabs = KINDS.flatMap(({ kind, label, intro }) => {
    const picks = getPicks(movie.slug, kind);
    if (picks.length === 0) return [];

    return {
      id: kind,
      label,
      content: (
        <Rail label={label} intro={<p className={styles.intro}>{intro}</p>}>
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
      <Tabs label="Kinds of recommendations" tabs={tabs} />
    </section>
  );
}
