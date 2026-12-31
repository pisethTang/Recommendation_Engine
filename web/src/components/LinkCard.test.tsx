import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { LinkCard } from "./LinkCard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const heat = { slug: "heat", title: "Heat", year: 1995, genres: ["Crime" as const], reason: "Also stars Al Pacino" };

test("shows the poster, with the title under it", () => {
  const { container } = render(<LinkCard {...heat} poster="/heat.jpg" first />);

  expect(container.querySelector("img")?.src).toBe("https://image.tmdb.org/t/p/w342/heat.jpg");
  expect(container.querySelector(".tenfoot-card-title")?.textContent).toBe("Heat 1995");
  expect(screen.getByRole("link", { name: /^Heat 1995/ })).toBeTruthy();
});

test("shows only the drawn cover when there is no poster", () => {
  const { container } = render(<LinkCard {...heat} />);

  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector(".tenfoot-card-title")).toBeNull();
  expect(screen.getByRole("link", { name: /^Heat 1995/ })).toBeTruthy();
});

test("waits with the poster until the card is about to come into view", () => {
  // jsdom has no layout, so the test says when the card is near.
  let move: (near: boolean) => void = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        move = (near) => report([{ isIntersecting: near }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  const { container } = render(<LinkCard {...heat} poster="/heat.jpg" />);

  act(() => move(false));
  expect(container.querySelector("img")).toBeNull();

  act(() => move(true));
  expect(container.querySelector("img")?.src).toBe("https://image.tmdb.org/t/p/w342/heat.jpg");
});
