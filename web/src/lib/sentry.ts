import { browserTracingIntegration, captureException, init } from "@sentry/browser";

/** Starts Sentry, which emails us about new errors and shows how fast pages are for real visitors. */
export function startSentry(dsn: string) {
  init({
    dsn,
    // The commit this version was built from, so an error can be traced to the change that caused it.
    release: process.env.NEXT_PUBLIC_RELEASE || undefined,
    integrations: [browserTracingIntegration()],
    // Robots, such as our own tests, would make the page speed of real visitors look different.
    tracesSampleRate: navigator.webdriver ? 0 : 1,
    // Nothing about who visits, or what they search for.
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
  });

  return captureException;
}
