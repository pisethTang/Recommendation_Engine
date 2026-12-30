import { expect, test } from "vitest";
import type { Movie } from "./catalogue";
import { movieFacts } from "./json-ld";

const movie: Movie = {
  slug: "heat",
  title: "Heat",
  year: 1995,
  genres: ["Crime", "Thriller"],
  directors: ["Michael Mann"],
  cast: ["Al Pacino", "Robert De Niro"],
  series: [],
  themes: [],
};

test("lists the facts under the names that schema.org uses", () => {
  expect(JSON.parse(movieFacts(movie))).toEqual({
    "@context": "https://schema.org",
    "@type": "Movie",
    name: "Heat",
    url: "https://move-recommender.vercel.app/movie/heat",
    datePublished: "1995",
    genre: ["Crime", "Thriller"],
    director: [{ "@type": "Person", name: "Michael Mann" }],
    actor: [
      { "@type": "Person", name: "Al Pacino" },
      { "@type": "Person", name: "Robert De Niro" },
    ],
  });
});

test("a title can't end the script early", () => {
  const title = "</script><script>alert(1)</script>";
  const facts = movieFacts({ ...movie, title });

  expect(facts).not.toContain("<");
  expect(JSON.parse(facts).name).toBe(title);
});
