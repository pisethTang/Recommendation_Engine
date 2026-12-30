import { afterEach, expect, test, vi } from "vitest";
import { startMonitoring } from "./monitoring";

const send = vi.hoisted(() => vi.fn());
const startSentry = vi.hoisted(() => vi.fn(() => send));
vi.mock("./sentry", () => ({ startSentry }));

const DSN = "https://key@sentry.example/1";
const pageIs = (state: DocumentReadyState) => vi.spyOn(document, "readyState", "get").mockReturnValue(state);

/** What the browser does with an error that nothing caught. */
function breakWith(error: Error) {
  window.dispatchEvent(new ErrorEvent("error", { error, cancelable: true }));
}

afterEach(() => {
  vi.restoreAllMocks();
  send.mockClear();
  startSentry.mockClear();
});

test("waits for the page to finish, then sends the errors from before that", async () => {
  pageIs("loading");
  const error = new Error("broke while loading");

  startMonitoring(DSN);
  breakWith(error);
  expect(startSentry).not.toHaveBeenCalled();

  window.dispatchEvent(new Event("load"));
  await vi.waitFor(() => expect(startSentry).toHaveBeenCalledWith(DSN));
  expect(send.mock.calls).toEqual([[error]]);
});

test("leaves later errors to Sentry, so that none is sent twice", async () => {
  pageIs("complete");
  const stopped = vi.spyOn(window, "removeEventListener");

  startMonitoring(DSN);
  await vi.waitFor(() => expect(stopped).toHaveBeenCalledWith("unhandledrejection", expect.any(Function)));
  // Vitest fails a test when nothing listens for an error.
  window.addEventListener("error", (event) => event.preventDefault(), { once: true });
  breakWith(new Error("broke later"));

  expect(send).not.toHaveBeenCalled();
});

test("sends nothing without a DSN", async () => {
  pageIs("complete");
  const listened = vi.spyOn(window, "addEventListener");

  startMonitoring(undefined);
  await Promise.resolve();

  expect(listened).not.toHaveBeenCalled();
  expect(startSentry).not.toHaveBeenCalled();
});

test("the site carries on when Sentry can't start", async () => {
  pageIs("complete");
  startSentry.mockImplementationOnce(() => {
    throw new Error("blocked");
  });
  const stopped = vi.spyOn(window, "removeEventListener");

  startMonitoring(DSN);

  await vi.waitFor(() => expect(stopped).toHaveBeenCalledTimes(2));
});
