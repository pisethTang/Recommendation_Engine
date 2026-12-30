import { chromium, expect, test } from "@playwright/test";
import lighthouse, { type Result } from "lighthouse";

const PORT = 9333;
const RUNS = 3;

// Lighthouse opens each page like a mid-range phone on a slow connection.
// The limits are the targets in docs/requirements.md.
for (const path of ["/", "/movie/the-godfather", "/how-it-works"]) {
  test(`Lighthouse scores for ${path}`, async ({ baseURL }) => {
    const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
    const reports: Result[] = [];
    for (let run = 0; run < RUNS; run++) {
      const result = await lighthouse(baseURL + path, {
        port: PORT,
        logLevel: "error",
        onlyCategories: ["performance", "accessibility", "seo"],
      });
      reports.push(result!.lhr);
    }
    await browser.close();

    // Speed changes a little from run to run, so the middle one counts.
    const middle = (numbers: number[]) => numbers.sort((a, b) => a - b)[Math.floor(RUNS / 2)];
    const score = (category: string) => middle(reports.map(({ categories }) => categories[category].score! * 100));
    const scores = {
      performance: score("performance"),
      accessibility: score("accessibility"),
      seo: score("seo"),
      largestContentfulPaint: Math.round(middle(reports.map(({ audits }) => audits["largest-contentful-paint"].numericValue!))),
    };
    console.log(path, scores);

    expect.soft(scores.performance).toBeGreaterThanOrEqual(90);
    expect.soft(scores.accessibility).toBe(100);
    expect.soft(scores.seo).toBe(100);
    expect.soft(scores.largestContentfulPaint, "milliseconds until the main content shows").toBeLessThan(2500);
  });
}
