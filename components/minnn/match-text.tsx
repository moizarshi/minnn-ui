import type { ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./match-text.module.css";

export type MatchTextProps = {
  text: string;
  /** What people searched for. Each word is found on its own. */
  find: string;
  /** Cuts a long text down to this many letters around the first match. */
  around?: number;
  className?: string;
};

/** Without accents and capitals, letter for letter, so "Jose" finds "José" and places still line up. */
const plain = (text: string) => [...text].map((one) => one.normalize("NFD")[0].toLowerCase().slice(0, 1) + " ".repeat(one.length - 1)).join("");

/** Marks what was searched for inside a text. */
export function MatchText({ text, find, around, className }: MatchTextProps) {
  const words = plain(find).split(/\s+/).filter(Boolean), body = plain(text), hits: [from: number, to: number][] = [];
  for (const word of words) for (let at = body.indexOf(word); at >= 0; at = body.indexOf(word, at + word.length)) hits.push([at, at + word.length]);
  hits.sort((a, b) => a[0] - b[0]);
  // Marks that touch or overlap become one
  const marks = hits.reduce<[number, number][]>((all, [from, to]) => { const last = all.at(-1); if (last && from <= last[1]) last[1] = Math.max(last[1], to); else all.push([from, to]); return all; }, []);

  let start = 0, end = text.length;
  if (around && text.length > around) {
    const first = marks[0]?.[0] ?? 0;
    start = Math.max(0, Math.min(text.length - around, first - Math.floor(around / 3)));
    end = Math.min(text.length, start + around);
    // Never cuts a word in two
    if (start > 0) { const space = text.indexOf(" ", start); if (space >= 0 && space < first) start = space + 1; }
    if (end < text.length) { const space = text.lastIndexOf(" ", end); if (space > (marks[0]?.[1] ?? start)) end = space; }
  }
  const parts: ReactNode[] = [];
  let at = start;
  for (const [from, to] of marks) {
    if (to <= start || from >= end) continue;
    parts.push(text.slice(at, Math.max(start, from)), <mark key={from} className={styles.mark}>{text.slice(Math.max(start, from), Math.min(end, to))}</mark>);
    at = Math.min(end, to);
  }
  return <span className={cx(styles.root, className)}>{start > 0 && "\u2026"}{parts}{text.slice(at, end)}{end < text.length && "\u2026"}</span>;
}
