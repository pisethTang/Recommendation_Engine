"use client";

import { Children, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Rail.module.css";
import { Button } from "./tenfoot";

type RailProps = {
  /** Names the row for screen readers. */
  label: string;
  /** Shown above the row, next to the buttons. */
  intro?: ReactNode;
  /** Switch off when something else handles the arrow keys, such as a TV app. */
  arrowKeys?: boolean;
  children: ReactNode;
};

/** A row that scrolls sideways, by touch, with its buttons, or with the arrow keys. */
export function Rail({ label, intro, arrowKeys = true, children }: RailProps) {
  const list = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  useEffect(() => {
    const element = list.current!;
    const update = () => {
      const left = element.scrollLeft;
      const furthest = element.scrollWidth - element.clientWidth;
      setEnds({ start: left <= 1, end: left >= furthest - 1 });
    };

    // Also runs when a hidden tab with this row in it is shown.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  function scroll(direction: 1 | -1) {
    const element = list.current!;
    element.scrollBy({ left: direction * element.clientWidth * 0.8 });
  }

  function moveFocus(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!arrowKeys || !step) return;

    const items = [...list.current!.querySelectorAll<HTMLElement>("a, button")];
    const next = items[items.indexOf(document.activeElement as HTMLElement) + step];
    event.preventDefault();
    next?.focus();
  }

  const everythingFits = ends.start && ends.end;

  return (
    <div>
      <div className={styles.top}>
        <div>{intro}</div>
        {!everythingFits && (
          <div className={styles.buttons}>
            <Button className={styles.button} aria-label={`${label}: scroll back`} aria-disabled={ends.start} onClick={() => scroll(-1)}>
              <Arrow direction="left" />
            </Button>
            <Button className={styles.button} aria-label={`${label}: scroll forward`} aria-disabled={ends.end} onClick={() => scroll(1)}>
              <Arrow direction="right" />
            </Button>
          </div>
        )}
      </div>
      <ul ref={list} className={styles.list} aria-label={label} onKeyDown={moveFocus}>
        {Children.map(children, (child) => (
          <li className={styles.item}>{child}</li>
        ))}
      </ul>
    </div>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={direction === "left" ? "M11.5 3 5.5 9l6 6" : "M6.5 3l6 6-6 6"} />
    </svg>
  );
}
