import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { Rail } from "./Rail";

// jsdom has no layout, so it has no ResizeObserver. Scrolling is tested in a real browser.
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
});

const links = ["Alien", "Heat", "Fargo"].map((name) => <a key={name} href={`#${name}`}>{name}</a>);
const focused = () => document.activeElement?.textContent;

test("puts each child in a labelled list", () => {
  render(<Rail label="Similar movies">{links}</Rail>);

  expect(screen.getByRole("list", { name: "Similar movies" }).children).toHaveLength(3);
});

test("the arrow keys move between items and stop at both ends", async () => {
  render(<Rail label="Similar movies">{links}</Rail>);
  await userEvent.tab();

  await userEvent.keyboard("{ArrowLeft}");
  expect(focused()).toBe("Alien");

  await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
  expect(focused()).toBe("Fargo");
});

test("the arrow keys can be switched off", async () => {
  render(<Rail label="Similar movies" arrowKeys={false}>{links}</Rail>);
  await userEvent.tab();

  await userEvent.keyboard("{ArrowRight}");

  expect(focused()).toBe("Alien");
});
