"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./page-dots.module.css";

export type PageDotsProps = {
  /** What is being paged through, such as "Photos". */
  label: string;
  count: number;
  /** Counted from 0. */
  value: number;
  onValueChange: (value: number) => void;
  /** Moves on by itself after this many seconds, and shows the time filling up. It waits while you point at it. */
  seconds?: number;
  className?: string;
};

/** One mark for each page. The long one is where you are, and it can fill up until the next. */
export function PageDots({ label, count, value, onValueChange, seconds, className }: PageDotsProps) {
  const [held, setHeld] = useState(false);
  function walk(event: KeyboardEvent<HTMLDivElement>) {
    const to = { ArrowLeft: value - 1, ArrowRight: value + 1, Home: 0, End: count - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    const next = (to + count) % count;
    onValueChange(next);
    (event.currentTarget.children[next] as HTMLElement).focus();
  }
  return (
    <div className={cx(styles.root, className)} role="tablist" aria-label={label} data-held={held || undefined} style={{ "--seconds": `${seconds ?? 0}s` } as CSSProperties} onKeyDown={walk} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" role="tab" aria-selected={i === value} aria-label={`${i + 1} of ${count}`} tabIndex={i === value ? 0 : -1} onClick={() => onValueChange(i)}>
          <span>{seconds && i === value ? <i onAnimationEnd={() => onValueChange((value + 1) % count)} /> : null}</span>
        </button>
      ))}
    </div>
  );
}
