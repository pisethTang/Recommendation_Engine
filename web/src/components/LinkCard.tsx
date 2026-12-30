"use client";

import { Card } from "@tenfoot-stream/ui";
import Link from "next/link";
import { Cover, type CoverFacts } from "./Cover";
import styles from "./MovieCard.module.css";

type LinkCardProps = CoverFacts & { reason?: string };

/**
 * The library's Card, with the link of Next.js. The cover already shows the title, so only screen readers get it.
 * It has a file of its own because Next.js can't send Link from the server to a component in the browser.
 * It draws the cover too: a finished drawing takes four times as much space in the page as the facts it's drawn from.
 */
export function LinkCard({ reason, ...movie }: LinkCardProps) {
  return (
    <Card
      linkAs={Link}
      hideTitle
      className={styles.card}
      href={`/movie/${movie.slug}`}
      title={`${movie.title} ${movie.year}`}
      cover={<Cover movie={movie} />}
      detail={reason}
    />
  );
}
