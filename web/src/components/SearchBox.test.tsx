import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { SearchBox } from "./SearchBox";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const godfathers = [
  { slug: "the-godfather", title: "The Godfather", year: 1972, genre: "Crime" },
  { slug: "the-godfather-part-ii", title: "The Godfather Part II", year: 1974, genre: "Crime" },
];
const fetchMock = vi.fn();
const input = () => screen.getByRole("combobox", { name: "Search movies" });
const activeOption = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "")?.textContent;

beforeEach(() => {
  push.mockReset();
  fetchMock.mockReset().mockImplementation(async () => Response.json(godfathers));
  vi.stubGlobal("fetch", fetchMock);
  Element.prototype.scrollIntoView = vi.fn();
  render(<SearchBox />);
});

test("suggests movies, and asks once for a word typed quickly", async () => {
  await userEvent.type(input(), "godf");

  expect(await screen.findAllByRole("option")).toHaveLength(2);
  expect(input().getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("2 matches");
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(["/api/search?q=godf"]);
});

test("the arrow keys choose a movie and Enter opens it", async () => {
  await userEvent.type(input(), "godf");
  await screen.findAllByRole("option");

  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(activeOption()).toBe("The Godfather Part II 1974");
  await userEvent.keyboard("{Enter}");

  expect(push).toHaveBeenCalledExactlyOnceWith("/movie/the-godfather-part-ii");
  expect(screen.queryByRole("option")).toBeNull();
});

test("the arrow keys go back to the typed text after the last movie", async () => {
  await userEvent.type(input(), "godf");
  await screen.findAllByRole("option");

  await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect(activeOption()).toBeUndefined();
  await userEvent.keyboard("{ArrowUp}");
  expect(activeOption()).toBe("The Godfather Part II 1974");
});

test("Enter opens the best match, even before the answer is back", async () => {
  await userEvent.type(input(), "godf{Enter}");
  expect(push).not.toHaveBeenCalled();

  await vi.waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith("/movie/the-godfather"));
});

test("a click opens a movie", async () => {
  await userEvent.type(input(), "godf");
  await userEvent.click(await screen.findByRole("option", { name: /Part II/ }));

  expect(push).toHaveBeenCalledExactlyOnceWith("/movie/the-godfather-part-ii");
});

test("Escape closes the list, then clears the text", async () => {
  await userEvent.type(input(), "godf");
  await screen.findAllByRole("option");

  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("option")).toBeNull();
  expect(input()).toHaveProperty("value", "godf");

  await userEvent.keyboard("{Escape}");
  expect(input()).toHaveProperty("value", "");
});

test("says when nothing matches", async () => {
  fetchMock.mockImplementation(async () => Response.json([]));
  await userEvent.type(input(), "zzzz");

  expect(await screen.findByText('No movies match "zzzz".')).toBeTruthy();
});

test("says when search fails, and tells the monitoring", async () => {
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  fetchMock.mockImplementation(async () => new Response("", { status: 500 }));
  await userEvent.type(input(), "godf");

  expect(await screen.findByText(/isn't working right now/)).toBeTruthy();
  expect(report.mock.calls).toEqual([[new Error("Search answered 500")]]);
});

test("ignores a slow answer to an older search", async () => {
  vi.useFakeTimers();
  let answerSlowly!: (response: Response) => void;
  fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answerSlowly = resolve)));

  fireEvent.change(input(), { target: { value: "h" } });
  await act(() => vi.advanceTimersByTimeAsync(200));
  fireEvent.change(input(), { target: { value: "godf" } });
  await act(() => vi.advanceTimersByTimeAsync(200));
  await act(async () => answerSlowly(Response.json([{ slug: "heat", title: "Heat", year: 1995, genre: "Crime" }])));
  vi.useRealTimers();

  expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
    "The Godfather 1972",
    "The Godfather Part II 1974",
  ]);
});

test("keeps the chosen movie when a slow answer changes the list", async () => {
  vi.useFakeTimers();
  fireEvent.change(input(), { target: { value: "god" } });
  await act(() => vi.advanceTimersByTimeAsync(200));

  let answerSlowly!: (response: Response) => void;
  fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answerSlowly = resolve)));
  fireEvent.change(input(), { target: { value: "godf" } });
  await act(() => vi.advanceTimersByTimeAsync(200));
  fireEvent.keyDown(input(), { key: "ArrowDown" });
  fireEvent.keyDown(input(), { key: "ArrowDown" });
  await act(async () => answerSlowly(Response.json(godfathers.toReversed())));
  vi.useRealTimers();

  expect(activeOption()).toBe("The Godfather Part II 1974");
  await userEvent.type(input(), "{Enter}");
  expect(push).toHaveBeenCalledExactlyOnceWith("/movie/the-godfather-part-ii");
});
