"use client";

import { cx } from "@/lib/minnn/cx";
import styles from "./save-status.module.css";

export type SaveStatusProps = {
  state: "saved" | "saving" | "edited" | "failed";
  /** When it was saved, such as "just now". */
  when?: string;
  /** Tries again after it failed. */
  onRetry?: () => void;
  className?: string;
};

/** Whether your work is safe, in a few quiet words. */
export function SaveStatus({ state, when, onRetry, className }: SaveStatusProps) {
  const words = { saved: `Saved${when ? ` ${when}` : ""}`, saving: "Saving", edited: "Not saved yet", failed: "Could not save" }[state];
  return (
    <span className={cx(styles.root, className)} data-state={state}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path className={styles.sheet} d="M9.250 2.500H5A1.500 1.500 0 0 0 3.500 4v8A1.500 1.500 0 0 0 5 13.500h6a1.500 1.500 0 0 0 1.500-1.500V5.750z" />
        <path className={styles.tick} pathLength={1} d="m6 9 1.500 1.500L10.250 7.500" />
        <path className={styles.write} pathLength={1} d="M5.750 7.750h4.500M5.750 10.250h2.750" />
        <path className={styles.bad} pathLength={1} d="M8 6.500v2.250M8 10.750v.01" />
      </svg>
      <span role="status"><span key={words} className={styles.words}>{words}</span></span>
      {state === "failed" && onRetry && <button type="button" className={styles.retry} onClick={onRetry}>Try again</button>}
    </span>
  );
}
