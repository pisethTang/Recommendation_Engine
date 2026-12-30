import { expect, test } from "vitest";
import type { Movie } from "./catalogue";
import { explain } from "./explain";

const heat: Movie = {
  slug: "heat",
  title: "Heat",
  year: 1995,
  genres: ["Crime", "Action", "Thriller"],
  directors: ["Michael Mann"],
  cast: ["Al Pacino", "Robert De Niro", "Val Kilmer"],
  series: [],
  themes: ["bank robbery", "Los Angeles"],
};
const stranger: Movie = { ...heat, genres: ["Comedy"], directors: ["Someone"], cast: ["Nobody"], themes: [] };

test("a shared director comes first", () => {
  expect(explain(heat, { ...heat, title: "Collateral" }, "similar")).toBe("Also directed by Michael Mann");
});

test("names at most two shared actors", () => {
  expect(explain(heat, { ...stranger, cast: heat.cast }, "similar")).toBe(
    "Also stars Al Pacino and Robert De Niro",
  );
});

test("names a shared series, then the shared themes", () => {
  const sequel = { ...stranger, series: ["Heat"], themes: ["Los Angeles"] };

  expect(explain({ ...heat, series: ["Heat"] }, sequel, "similar")).toBe("Same series: Heat");
  expect(explain(heat, sequel, "similar")).toBe("Same theme: Los Angeles");
  expect(explain(heat, { ...stranger, themes: heat.themes }, "similar")).toBe("Same themes: bank robbery and Los Angeles");
});

test("falls back to shared genres", () => {
  expect(explain(heat, { ...stranger, genres: ["Crime"] }, "similar")).toBe("Same genre: Crime");
  expect(explain(heat, { ...stranger, genres: ["Thriller", "Crime"] }, "both")).toBe(
    "Same genres: Crime and Thriller",
  );
});

test("picks based on ratings don't claim a shared fact as the reason", () => {
  expect(explain(heat, heat, "fans")).toBe("Liked by the same people");
  expect(explain(heat, stranger, "both")).toBe("Appeals to the same taste");
});
