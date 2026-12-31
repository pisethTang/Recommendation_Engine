import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { SkipLink } from "@tenfoot-stream/ui";
import "@tenfoot-stream/ui/style.css";
import "./globals.css";
import { SearchBox } from "@/components/SearchBox";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import styles from "./layout.module.css";

// These letters load early. Rarer ones, such as the ő in a director's name, only load on pages that have them.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: "Find a movie to watch next, and see why it was picked.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={archivo.variable}>
      <body className={styles.body}>
        <SkipLink href="#main" />
        <header className={styles.header}>
          <Link className={styles.name} href="/">
            {SITE_NAME}
          </Link>
          <Link className={styles.link} href="/how-it-works">
            How it works
          </Link>
          <div className={styles.search}>
            <SearchBox />
          </div>
        </header>
        <main id="main" className={styles.main} tabIndex={-1}>
          {children}
        </main>
        <footer className={styles.footer}>
          Movie data from <a href="https://grouplens.org/datasets/movielens/">MovieLens</a> and{" "}
          <a href="https://www.wikidata.org/">Wikidata</a>, posters from <a href="https://www.themoviedb.org/">TMDB</a>
        </footer>
      </body>
    </html>
  );
}
