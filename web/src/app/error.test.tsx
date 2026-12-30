import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import ErrorPage from "./error";

afterEach(() => vi.unstubAllGlobals());

test("reports the error once, and offers two ways on", async () => {
  const report = vi.fn();
  vi.stubGlobal("reportError", report);
  const error = new Error("broken page");
  const retry = vi.fn();

  const { rerender } = render(<ErrorPage error={error} retry={retry} />);
  rerender(<ErrorPage error={error} retry={retry} />);
  expect(report.mock.calls).toEqual([[error]]);

  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledOnce();
  expect(screen.getByRole("link", { name: "see all the movies" }).getAttribute("href")).toBe("/");
});
