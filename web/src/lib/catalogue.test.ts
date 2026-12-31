import { expect, test } from "vitest";
import { getMovie, getPicks, movies, parseCatalogue } from "./catalogue";

const alien = {
  slug: "alien",
  title: "Alien",
  year: 1979,
  genres: ["Horror", "Sci-Fi"],
  directors: ["Ridley Scott"],
  cast: ["Sigourney Weaver"],
  series: [],
  themes: [],
};
const heat = { ...alien, slug: "heat", title: "Heat" };
const none = { similar: [], fans: [], both: [] };

test("the data files pass every check", () => {
  expect(movies.length).toBeGreaterThan(0);
  expect(getMovie("the-godfather")?.year).toBe(1972);
  expect(getPicks("the-godfather", "similar")[0].title).toBe("The Godfather Part II");
});

test("keeps picks in the order of the file", () => {
  const { getPicks } = parseCatalogue([alien, heat, { ...alien, slug: "fargo" }], {
    alien: { ...none, similar: ["heat", "fargo"] },
  });

  expect(getPicks("alien", "similar").map((movie) => movie.slug)).toEqual(["heat", "fargo"]);
});

test("a movie without recommendations gets an empty list", () => {
  expect(parseCatalogue([alien], {}).getPicks("alien", "both")).toEqual([]);
});

test("a model that isn't built yet has no picks", () => {
  expect(parseCatalogue([alien, heat], { alien: { similar: ["heat"] } }).getPicks("alien", "fans")).toEqual([]);
});

test("rejects a genre the cards have no colour for", () => {
  expect(() => parseCatalogue([{ ...alien, genres: ["Sitcom"] }], {})).toThrow();
});

test("rejects two movies with the same slug", () => {
  expect(() => parseCatalogue([alien, alien], {})).toThrow("same slug");
});

test("rejects a recommendation for a movie that doesn't exist", () => {
  const data = { alien: { ...none, fans: ["jaws"] } };

  expect(() => parseCatalogue([alien], data)).toThrow('mention "jaws"');
});

test("rejects a movie that recommends itself", () => {
  const data = { alien: { ...none, both: ["alien"] } };

  expect(() => parseCatalogue([alien], data)).toThrow("recommends itself");
});

test("gives the poster of a movie that has one", () => {
  const { getPoster } = parseCatalogue([alien, heat], {}, { heat: "/umSVjVdbVwtx5ryCA2QXL44Durm.jpg" });

  expect(getPoster("heat")).toBe("/umSVjVdbVwtx5ryCA2QXL44Durm.jpg");
  expect(getPoster("alien")).toBeUndefined();
});

test("stops at a poster address that leads somewhere else", () => {
  expect(() => parseCatalogue([heat], {}, { heat: "https://example.com/heat.jpg" })).toThrow();
});
