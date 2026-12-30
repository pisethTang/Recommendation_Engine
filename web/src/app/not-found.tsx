import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>That page isn&apos;t here</h1>
      <p className={styles.intro}>
        The address may have a typo. <Link href="/">See all the movies</Link>
      </p>
    </div>
  );
}
