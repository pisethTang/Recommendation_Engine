import { expect, test } from "vitest";
import { GENRES, GENRE_NAMES } from "./genres";

/** Contrast between two colours, worked out the way WCAG defines it. */
function contrast(first: string, second: string) {
  const [light, dark] = [first, second].map(luminance).sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function luminance(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

test("contrast is 21 for black on white", () => {
  expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
});

// 4.5 is the WCAG AA minimum. A title can overlap the shape, so both count.
test.each(GENRE_NAMES)("text is readable on %s cards", (genre) => {
  const { paper, ink, shape } = GENRES[genre];

  expect(contrast(ink, paper)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(ink, shape)).toBeGreaterThanOrEqual(4.5);
});
