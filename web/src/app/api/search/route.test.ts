import { expect, test } from "vitest";
import { GET } from "./route";

const get = (query: string) => GET(new Request(`http://localhost/api/search${query}`));

test("returns the matching movies, with only what the search box shows", async () => {
  const response = get("?q=blade%20runner%202049");

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual([
    { slug: "blade-runner-2049", title: "Blade Runner 2049", year: 2017, genre: "Sci-Fi" },
  ]);
});

test("returns at most 8 movies", async () => {
  expect(await get("?q=e").json()).toHaveLength(8);
});

test("returns an empty list when nothing matches", async () => {
  expect(await get("?q=zzzz").json()).toEqual([]);
});

test.each(["", "?q=", "?q=%20%20", `?q=${"a".repeat(101)}`])("rejects a bad query: %s", (query) => {
  expect(get(query).status).toBe(400);
});
