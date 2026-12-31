"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Cover.module.css";

/** Without this, Chrome draws the icon of a broken picture over the cover. */
function hideIfBroken(poster: HTMLImageElement | null) {
  if (poster?.complete && poster.naturalWidth === 0) poster.hidden = true;
}

/**
 * A poster from TMDB, on top of the drawn cover.
 * Left to itself, Chrome loads 77 of them on a phone that shows three, and those three have to wait.
 * So the first ones load straight away. The rest wait until the page has loaded and their card is about to come into view.
 */
export function Poster({ path, first = false }: { path: string; first?: boolean }) {
  const [wanted, setWanted] = useState(first);
  const place = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const card = place.current;
    if (!card) return;
    // The first margin is for scrolling the page, and the second for scrolling a row.
    const margins = { rootMargin: "300px", scrollMargin: "300px" };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setWanted(true);
    }, margins);
    const start = () => observer.observe(card);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      observer.disconnect();
    };
  }, [wanted]);

  if (!wanted) return <span ref={place} className={`${styles.poster} ${styles.waiting}`} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- TMDB already has it in this size, and Vercel's free plan limits how many pictures it resizes.
    <img
      className={styles.poster}
      src={`https://image.tmdb.org/t/p/w342${path}`}
      alt=""
      decoding="async"
      fetchPriority={first ? "high" : undefined}
      // A picture can fail before React starts, and onError misses that.
      ref={hideIfBroken}
      onError={(event) => hideIfBroken(event.currentTarget)}
    />
  );
}
