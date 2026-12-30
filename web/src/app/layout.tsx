import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import "@tenfoot-stream/ui/style.css";
import "./globals.css";
import { SearchBox } from "@/components/SearchBox";
import { SkipLink } from "@/components/tenfoot";
import { SITE_NAME } from "@/lib/site";
import styles from "./layout.module.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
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
          <div className={styles.search}>
            <SearchBox />
          </div>
        </header>
        <main id="main" className={styles.main} tabIndex={-1}>
          {children}
        </main>
        <footer className={styles.footer}>
          Movie data from <a href="https://grouplens.org/datasets/movielens/">MovieLens</a> and{" "}
          <a href="https://www.wikidata.org/">Wikidata</a>
        </footer>
      </body>
    </html>
  );
}
