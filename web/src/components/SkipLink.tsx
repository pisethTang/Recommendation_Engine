import styles from "./SkipLink.module.css";

/** Lets keyboard users jump past the header. Hidden until it has focus. */
export function SkipLink() {
  return (
    <a className={styles.link} href="#main">
      Skip to the main content
    </a>
  );
}
