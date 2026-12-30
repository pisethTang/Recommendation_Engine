"use client";

import { useId, useState, type PointerEvent } from "react";
import { percent } from "@/lib/format";
import styles from "./LineChart.module.css";

type Line = {
  name: string;
  /** One share from 0 to 1 for each of the chart's `xs`. */
  values: number[];
};

type LineChartProps = {
  title: string;
  /** What to notice, in a sentence or two. */
  note: string;
  xLabel: string;
  yLabel: string;
  /** Shares from 0 to 1, evenly spaced. */
  xs: number[];
  /** Up to three. The order gives them their colours and markers. */
  lines: Line[];
  /** The dashed line to compare the others with. */
  reference: Line;
  /** Where the vertical axis starts. */
  yFrom?: number;
  /** The place in `xs` that the chart shows first. */
  start?: number;
};

const TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const LOOKS = [styles.first, styles.second, styles.third];

/**
 * Lines of percentages, with the exact values wherever you point.
 * An invisible slider covers the chart, so arrow keys and screen readers can reach the same values.
 */
export function LineChart({ title, note, xLabel, yLabel, xs, lines, reference, yFrom = 0, start = 0 }: LineChartProps) {
  const [at, setAt] = useState(start);
  const titleId = useId();
  const captionId = useId();

  const last = xs.length - 1;
  const left = (x: number) => x * 100;
  const top = (y: number) => 100 - ((y - yFrom) / (1 - yFrom)) * 100;
  const points = ({ values }: Line) => values.map((y, i) => `${left(xs[i])},${top(y)}`).join(" ");
  const all = [...lines.map((line, i) => ({ ...line, look: LOOKS[i] })), { ...reference, look: styles.reference }];

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const nearest = Math.round(((x - xs[0]) / (xs[last] - xs[0])) * last);
    setAt(Math.min(Math.max(nearest, 0), last));
  }

  return (
    <figure className={styles.chart} aria-labelledby={titleId}>
      <figcaption>
        <h3 id={titleId} className={styles.title}>
          {title}
        </h3>
        <p className={styles.note}>{note}</p>
      </figcaption>

      <p className={styles.position}>
        {xLabel}: <strong>{percent(xs[at])}</strong>
      </p>
      <ul className={styles.legend}>
        {all.map(({ name, values, look }) => (
          <li key={name} className={look}>
            <span className={styles.key} />
            {name} <strong>{percent(values[at])}</strong>
          </li>
        ))}
      </ul>

      <p className={styles.yLabel}>{yLabel}</p>
      <div className={styles.plot} onPointerMove={follow} onPointerDown={follow}>
        <div aria-hidden="true">
          {TICKS.map((tick) => {
            const y = yFrom + tick * (1 - yFrom);
            return (
              <div key={tick}>
                <span className={styles.grid} style={{ top: `${top(y)}%` }} />
                <span className={styles.yTick} style={{ top: `${top(y)}%` }}>
                  {percent(y)}
                </span>
                <span className={styles.xTick} style={{ left: `${left(tick)}%` }}>
                  {percent(tick)}
                </span>
              </div>
            );
          })}
          {/* The drawing stretches with the page. The text and markers are HTML, so they keep their size. */}
          <svg className={styles.drawing} viewBox="0 0 100 100" preserveAspectRatio="none">
            {all.toReversed().map((line) => (
              <polyline key={line.name} className={line.look} points={points(line)} />
            ))}
          </svg>
          <span className={styles.crosshair} style={{ left: `${left(xs[at])}%` }} />
          {all.toReversed().map(({ name, values, look }) => (
            <span
              key={name}
              className={`${styles.marker} ${look}`}
              style={{ left: `${left(xs[at])}%`, top: `${top(values[at])}%` }}
            />
          ))}
        </div>
        <input
          className={styles.slider}
          type="range"
          min={0}
          max={last}
          value={at}
          onChange={(event) => setAt(Number(event.target.value))}
          aria-label={`${title} ${xLabel}`}
          aria-valuetext={`${percent(xs[at])}. ${all.map(({ name, values }) => `${name}: ${percent(values[at])}`).join(", ")}`}
        />
      </div>
      <p className={styles.xLabel}>{xLabel}</p>

      <details className={styles.numbers}>
        <summary>See the numbers in a table</summary>
        {/* Focusable, so that the arrow keys can scroll it on a narrow screen. */}
        <div className={styles.scroller} role="region" aria-labelledby={captionId} tabIndex={0}>
          <table>
            <caption id={captionId}>
              {yLabel}, by {xLabel.toLowerCase()}
            </caption>
            <thead>
              <tr>
                <th scope="col">{xLabel}</th>
                {all.map(({ name }) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {xs.map((x, i) =>
                Math.round(x * 100) % 10 === 0 ? (
                  <tr key={x}>
                    <th scope="row">{percent(x)}</th>
                    {all.map(({ name, values }) => (
                      <td key={name}>{percent(values[i])}</td>
                    ))}
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
