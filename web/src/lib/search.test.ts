import { expect, test } from "vitest";
import type { Movie } from "./catalogue";
import { createSearch } from "./search";

function find(titles: string[], query: string, limit?: number) {
  const movies = titles.map((title): Movie => ({ slug: title, title, year: 2000, genres: ["Drama"], directors: [], cast: [], series: [], themes: [] }));
  return createSearch(movies)(query, limit).map((movie) => movie.title);
}

test("ignores accents, capitals and punctuation", () => {
  expect(find(["Amélie"], "AMELIE")).toEqual(["Amélie"]);
  expect(find(["Mad Max: Fury Road"], "max fury")).toEqual(["Mad Max: Fury Road"]);
  expect(find(["Schindler's List"], "schindlers")).toEqual(["Schindler's List"]);
});

test("puts the closest match first", () => {
  const titles = ["Cheat", "In the Heat of the Night", "Heathers", "Heat"];

  expect(find(titles, "heat")).toEqual(["Heat", "Heathers", "In the Heat of the Night", "Cheat"]);
});

test("keeps the more popular movie first when two match equally well", () => {
  expect(find(["The Dark Knight", "Dark City", "Darkman"], "dark")).toEqual(["The Dark Knight", "Dark City", "Darkman"]);
});

test("ignores a leading The", () => {
  expect(find(["Enter the Matrix", "The Matrix"], "matrix")).toEqual(["The Matrix", "Enter the Matrix"]);
});

test("finds words in any order, but needs all of them", () => {
  expect(find(["The Godfather Part II", "The Godfather"], "ii godfather")).toEqual(["The Godfather Part II"]);
});

test("returns at most the limit", () => {
  expect(find(["Alien", "Aliens", "Alien 3"], "alien", 2)).toEqual(["Alien", "Aliens"]);
});

test("finds nothing for text without letters or numbers", () => {
  expect(find(["Alien"], " ?! ")).toEqual([]);
});

test("finds a title however it is spelled", () => {
  expect(find(["Lilo & Stitch"], "lilo and stitch")).toEqual(["Lilo & Stitch"]);
  expect(find(["Lilo & Stitch"], "lilo & s")).toEqual(["Lilo & Stitch"]);
  expect(find(["Spider-Man"], "spiderman")).toEqual(["Spider-Man"]);
  expect(find(["Spider-Man"], "spider man")).toEqual(["Spider-Man"]);
  expect(find(["WALL-E"], "walle")).toEqual(["WALL-E"]);
  expect(find(["E.T. the Extra-Terrestrial"], "et")).toEqual(["E.T. the Extra-Terrestrial"]);
  expect(find(["E.T. the Extra-Terrestrial"], "e.t.")).toEqual(["E.T. the Extra-Terrestrial"]);
  expect(find(["The Man from U.N.C.L.E."], "uncle")).toEqual(["The Man from U.N.C.L.E."]);
});

test("a match across words comes last, and ignores a leading The", () => {
  expect(find(["In Secret", "Inside Out", "Cousins"], "ins")).toEqual(["Inside Out", "Cousins", "In Secret"]);
  expect(find(["The Reader"], "there")).toEqual([]);
});
