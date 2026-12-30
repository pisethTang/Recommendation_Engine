"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Tabs.module.css";

type Tab = { id: string; label: string; content: ReactNode };

type TabsProps = {
  /** Names the group of tabs for screen readers. */
  label: string;
  tabs: Tab[];
};

/** Shows one panel at a time. The arrow keys, Home and End move between tabs. */
export function Tabs({ label, tabs }: TabsProps) {
  const prefix = useId();
  const [selected, setSelected] = useState(tabs[0]?.id);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  function onKeyDown(event: KeyboardEvent) {
    const last = tabs.length - 1;
    const index = tabs.findIndex((tab) => tab.id === selected);
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    setSelected(tabs[next].id);
    buttons.current.get(tabs[next].id)?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={label} className={styles.list} onKeyDown={onKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={(element) => {
              if (element) buttons.current.set(tab.id, element);
              else buttons.current.delete(tab.id);
            }}
            type="button"
            role="tab"
            id={`${prefix}-tab-${tab.id}`}
            aria-controls={`${prefix}-panel-${tab.id}`}
            aria-selected={tab.id === selected}
            // Tab reaches the selected tab, then goes on to the panel.
            tabIndex={tab.id === selected ? 0 : -1}
            className={styles.tab}
            onClick={() => setSelected(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styles.panels}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`${prefix}-panel-${tab.id}`}
            aria-labelledby={`${prefix}-tab-${tab.id}`}
            hidden={tab.id !== selected}
            className={styles.panel}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </>
  );
}
