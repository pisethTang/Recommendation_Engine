"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "./page.module.css";

/** Next.js shows this in place of a page that breaks. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  // React only logs an error that has a page like this one. This passes it on to the monitoring too.
  useEffect(() => reportError(error), [error]);

  return (
    <div className={styles.page} role="alert">
      <h1 className={styles.heading}>Something went wrong</h1>
      <p className={styles.intro}>
        This page didn&apos;t load properly.{" "}
        <button className={styles.retry} type="button" onClick={retry}>
          Try again
        </button>{" "}
        or <Link href="/">see all the movies</Link>.
      </p>
    </div>
  );
}
