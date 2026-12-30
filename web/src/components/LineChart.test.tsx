import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { LineChart } from "./LineChart";

const xs = [0, 0.25, 0.5, 0.75, 1];

beforeEach(() => {
  render(
    <LineChart
      title="How many does it find?"
      note="Most of them."
      xLabel="Mistakes"
      yLabel="Found"
      xs={xs}
      lines={[
        { name: "Hybrid", values: [0, 0.6, 0.8, 0.9, 1] },
        { name: "No model", values: [0, 0.4, 0.6, 0.8, 1] },
      ]}
      reference={{ name: "Guessing", values: xs }}
      start={1}
    />,
  );
});

const legend = () => screen.getAllByRole("listitem").map((item) => item.textContent);

test("opens at the starting point, with every line's value", () => {
  expect(screen.getByText(/^Mistakes:/).textContent).toBe("Mistakes: 25%");
  expect(legend()).toEqual(["Hybrid 60%", "No model 40%", "Guessing 25%"]);
});

test("the slider tells screen readers the same values", () => {
  const slider = screen.getByRole("slider", { name: "How many does it find? Mistakes" });
  expect(slider.getAttribute("aria-valuetext")).toBe("25%. Hybrid: 60%, No model: 40%, Guessing: 25%");

  fireEvent.change(slider, { target: { value: "2" } });
  expect(slider.getAttribute("aria-valuetext")).toBe("50%. Hybrid: 80%, No model: 60%, Guessing: 50%");
  expect(legend()).toEqual(["Hybrid 80%", "No model 60%", "Guessing 50%"]);
});

test("pointing at the chart shows the nearest values, and stops at the edges", () => {
  const plot = screen.getByRole("slider").parentElement!;
  vi.spyOn(plot, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 0, 400, 300));

  fireEvent.pointerMove(plot, { clientX: 390 });
  expect(legend()[0]).toBe("Hybrid 90%");
  fireEvent.pointerMove(plot, { clientX: 20 });
  expect(legend()[0]).toBe("Hybrid 0%");
  fireEvent.pointerMove(plot, { clientX: 900 });
  expect(legend()[0]).toBe("Hybrid 100%");
});

test("the table has the same numbers", async () => {
  await userEvent.click(screen.getByText("See the numbers in a table"));
  const rows = within(screen.getByRole("table", { name: "Found, by mistakes" })).getAllByRole("row");
  expect(rows.map((row) => [...row.children].map((cell) => cell.textContent))).toEqual([
    ["Mistakes", "Hybrid", "No model", "Guessing"],
    ["0%", "0%", "0%", "0%"],
    ["50%", "80%", "60%", "50%"],
    ["100%", "100%", "100%", "100%"],
  ]);
});
