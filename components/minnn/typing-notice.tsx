"use client";

import { useState } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./typing-notice.module.css";

export type TypingNoticeProps = {
  /** Who is writing right now. With nobody, it fades and keeps its place. */
  people: string[];
  /** Shows first names only. */
  firstNames?: boolean;
  className?: string;
};

/** Says who is writing, with a pen that scribbles along. It always takes one line, so the chat never jumps. */
export function TypingNotice({ people, firstNames = true, className }: TypingNoticeProps) {
  const names = people.map((name) => (firstNames ? name.split(" ")[0] : name)), busy = names.length > 0;
  const now = names.length > 2 ? `${names.length} people are writing` : `${names.join(" and ")} ${names.length === 1 ? "is" : "are"} writing`;
  // The last words stay while it fades out
  const [text, setText] = useState(now);
  if (busy && text !== now) setText(now);
  return (
    <div className={cx(styles.root, className)} data-busy={busy || undefined}>
      <svg viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className={styles.ink} pathLength={1} d="M2 11.500c2-5 4-5 3.500-1.500s1.500 3 3-.5 3-3 2.500 0 1.500 3 3-.5 3-3 2.500 0 1.500 2.500 3.500 1.500" />
        <g className={styles.pen}><path d="m0 0 .8-2.800 5-5a1.200 1.200 0 0 1 1.900 1.900l-5 5z" /></g>
      </svg>
      <span key={text} className={styles.words} aria-hidden={!busy}>{text}</span>
      <span className={styles.hidden} role="status">{busy ? now : ""}</span>
    </div>
  );
}
