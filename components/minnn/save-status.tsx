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
        <circle className={styles.ring} cx="8" cy="8" r="6" pathLength={1} />
        <path className={styles.tick} pathLength={1} d="m5.500 8.250 1.750 1.750 3.250-3.500" />
        <path className={styles.bad} pathLength={1} d="M8 5.250v3.250M8 10.750v.01" />
      </svg>
      <span role="status" className={styles.says} data-widest={when ? undefined : "Saving"}><span key={words} className={styles.words}>{words}</span></span>
      {state === "failed" && onRetry && <button type="button" className={styles.retry} onClick={onRetry}>Try again</button>}
    </span>
  );
}
