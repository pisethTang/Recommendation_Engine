"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { SearchResult } from "@/app/api/search/route";
import { GENRES } from "@/lib/genres";
import styles from "./SearchBox.module.css";

const TYPING_PAUSE = 150;

type Answer = { query: string; results: SearchResult[]; failed?: boolean };

/** Suggests movies while typing. The arrow keys choose one, Enter opens it and Escape closes the list. */
export function SearchBox() {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState<Answer>();
  // A new answer can move a movie in the list, so this remembers the movie and works out its place below.
  const [activeSlug, setActiveSlug] = useState<string>();
  const [open, setOpen] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const request = useRef<AbortController>(undefined);
  // Set when someone presses Enter before the answer to what they typed is back.
  const openFirst = useRef(false);

  function cancel() {
    clearTimeout(timer.current);
    request.current?.abort();
    openFirst.current = false;
  }
  useEffect(() => cancel, []);

  function type(value: string) {
    cancel();
    setText(value);
    setActiveSlug(undefined);

    const query = value.trim();
    setOpen(query !== "");
    if (!query) return setAnswer(undefined);
    timer.current = setTimeout(() => ask(query), TYPING_PAUSE);
  }

  async function ask(query: string) {
    const controller = new AbortController();
    request.current = controller;
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`Search answered ${response.status}`);
      const results: SearchResult[] = await response.json();
      if (controller.signal.aborted) return;

      if (openFirst.current && results.length > 0) return choose(results[0]);
      setAnswer({ query, results });
    } catch (error) {
      if (controller.signal.aborted) return;
      setAnswer({ query, results: [], failed: true });
      // The visitor sees a message, and this tells the monitoring.
      reportError(error);
    }
  }

  function choose(movie: SearchResult) {
    cancel();
    setText("");
    setAnswer(undefined);
    setOpen(false);
    setActiveSlug(undefined);
    // Closes the keyboard on phones.
    input.current?.blur();
    router.push(`/movie/${movie.slug}`);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (results[active]) return choose(results[active]);
    if (answer?.query !== text.trim()) openFirst.current = true;
    else if (results[0]) choose(results[0]);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (showList || message) setOpen(false);
      else type("");
      return;
    }

    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || results.length === 0) return;
    event.preventDefault();
    setOpen(true);
    // Before the first and after the last, nothing is chosen and the typed text is active again.
    const places = results.length + 1;
    const next = ((active + 1 + step + places) % places) - 1;
    setActiveSlug(results[next]?.slug);
    document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  const results = answer?.results ?? [];
  // -1 when no movie is chosen, or when the chosen one isn't in the list any more.
  const active = results.findIndex((movie) => movie.slug === activeSlug);
  const showList = open && results.length > 0;
  const message = !open || !answer || results.length > 0
    ? ""
    : answer.failed
      ? "Search isn't working right now. Please try again."
      : `No movies match "${answer.query}".`;

  return (
    <form role="search" className={styles.search} onSubmit={onSubmit}>
      <label className={styles.hidden} htmlFor={`${id}-input`}>
        Search movies
      </label>
      <input
        ref={input}
        id={`${id}-input`}
        className={styles.input}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={showList && active >= 0 ? `${id}-${active}` : undefined}
        placeholder="Search movies"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        maxLength={100}
        value={text}
        onChange={(event) => type(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(text.trim() !== "")}
        onBlur={() => setOpen(false)}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Movies" className={styles.list} hidden={!showList}>
        {results.map((movie, index) => (
          <li
            key={movie.slug}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            className={styles.option}
            // Keeps the focus in the text field, so the list stays open until the click.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(movie)}
          >
            <span className={styles.colour} style={{ background: GENRES[movie.genre].paper }} />
            <span className={styles.title}>{movie.title}</span> <span className={styles.year}>{movie.year}</span>
          </li>
        ))}
      </ul>
      <p role="status" className={message ? styles.message : styles.hidden}>
        {message || (showList ? `${results.length} ${results.length === 1 ? "match" : "matches"}` : "")}
      </p>
    </form>
  );
}
