/**
 * Loads Sentry after the page has finished, so that it doesn't slow the page down.
 * Errors from before that wait here, and are sent once Sentry has started.
 */
export function startMonitoring(dsn: string | undefined) {
  // Only the live site has a DSN, the address that Sentry gives a project. Everywhere else, nothing is sent.
  if (!dsn) return;

  const early: unknown[] = [];
  const keepError = (event: ErrorEvent) => early.push(event.error ?? event.message);
  const keepRejection = (event: PromiseRejectionEvent) => early.push(event.reason);
  window.addEventListener("error", keepError);
  window.addEventListener("unhandledrejection", keepRejection);

  async function load(address: string) {
    try {
      const { startSentry } = await import("./sentry");
      const send = startSentry(address);
      early.forEach((error) => send(error));
    } catch {
      // Some ad blockers stop Sentry from loading. The site works without it.
    } finally {
      // Sentry listens for errors itself from here.
      window.removeEventListener("error", keepError);
      window.removeEventListener("unhandledrejection", keepRejection);
    }
  }

  if (document.readyState === "complete") void load(dsn);
  else window.addEventListener("load", () => void load(dsn), { once: true });
}
