import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import { Tabs } from "./Tabs";

beforeEach(() => {
  render(
    <Tabs
      label="Letters"
      tabs={["A", "B", "C"].map((label) => ({ id: label, label, content: `Panel ${label}` }))}
    />,
  );
});

const tab = (name: string) => screen.getByRole("tab", { name, selected: true });

test("starts on the first tab and shows only its panel", () => {
  expect(tab("A")).toBeTruthy();
  expect(screen.getAllByRole("tabpanel").map((panel) => panel.textContent)).toEqual(["Panel A"]);
});

test("a click opens that tab's panel", async () => {
  await userEvent.click(screen.getByRole("tab", { name: "B" }));

  expect(screen.getByRole("tabpanel", { name: "B" }).textContent).toBe("Panel B");
});

test("the arrow keys, Home and End move between tabs and wrap around", async () => {
  await userEvent.tab();
  for (const [key, name] of [["ArrowRight", "B"], ["End", "C"], ["ArrowRight", "A"], ["ArrowLeft", "C"], ["Home", "A"]]) {
    await userEvent.keyboard(`{${key}}`);
    expect(document.activeElement).toBe(tab(name));
  }
});

test("Tab stops only at the selected tab", async () => {
  await userEvent.tab();
  expect(document.activeElement).toBe(tab("A"));

  await userEvent.tab();
  expect(document.activeElement).toBe(document.body);
});
