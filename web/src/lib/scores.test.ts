import { expect, test } from "vitest";
import { contentShare, models } from "./scores";

// "How it works" says these in words, so new scores that change them must fail here.
const { none, content, item, svd, hybrid } = models;

test("the hybrid predicts best", () => {
  for (const other of [none, content, item, svd]) {
    expect(hybrid.rmse).toBeLessThan(other.rmse);
    expect(hybrid.rocArea).toBeGreaterThan(other.rocArea);
  }
});

test("item-based finds a favourite most often of the four models", () => {
  for (const other of [content, svd, hybrid]) {
    expect(item.hitRate).toBeGreaterThan(other.hitRate);
  }
});

test("using no model finds a favourite most often of all, with about ten movies", () => {
  expect(none.hitRate).toBeGreaterThan(item.hitRate);
  expect(none.moviesPicked).toBeLessThan(15);
});

test("SVD and item-based almost cover the hybrid in both charts", () => {
  for (const curve of ["roc", "precisionRecall"] as const) {
    for (const other of [item, svd]) {
      const gaps = hybrid[curve].map((height, i) => Math.abs(height - other[curve][i]));
      expect(Math.max(...gaps)).toBeLessThan(0.02);
    }
  }
});

test("the hybrid is the blend with the closest predictions", () => {
  expect(contentShare).toBe(0.3);
});
