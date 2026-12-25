"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button } from "./button";
import styles from "./pagination.module.css";

export type PaginationProps = {
  /** How many pages there are. */
  count: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  className?: string;
};

/** Always seven places once there are more than seven pages, so the arrows never move. null is a gap. */
function places(page: number, count: number): (number | null)[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, count];
  if (page >= count - 3) return [1, null, count - 4, count - 3, count - 2, count - 1, count];
  return [1, null, page - 1, page, page + 1, null, count];
}
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** When the numbers move along, each slides from the place it had, like a strip under the mark. */
function useSlide(shown: (number | null)[], page: number) {
  const root = useRef<HTMLElement>(null);
  const last = useRef({ shown, page });
  const runs = useRef<Animation[]>([]);
  useLayoutEffect(() => {
    const before = last.current;
    last.current = { shown, page };
    if (before.shown.join() === shown.join()) return;
    const faces = [...(root.current?.querySelectorAll<HTMLElement>("[data-face]") ?? [])];
    // Part of the way through the last slide: carry on from there
    const live = faces.map((face) => parseFloat(getComputedStyle(face).translate) || 0);
    runs.current.forEach((run) => run.cancel());
    runs.current = [];
    if (before.shown.length !== shown.length || still()) return;
    const slot = root.current!.firstElementChild!.getBoundingClientRect().width;
    const from = shown.map((at, i) => {
      const old = at == null ? (before.shown[i] == null ? i : -1) : before.shown.indexOf(at);
      return old < 0 ? null : (old - i) * slot + Math.max(-slot / 2, Math.min(slot / 2, live[old] ?? 0)); // fast clicking never piles up
    });
    const along = from.find((x, i) => x && shown[i] != null) ?? Math.sign(page - before.page) * 12;
    faces.forEach((face, i) => {
      const x = from[i] ?? (shown[i] == null ? 0 : along);
      if (from[i] === 0) return;
      runs.current.push(face.animate({ translate: [`${x}px`, "0px"] }, { duration: 320, easing: EASE }));
      if (from[i] == null) runs.current.push(face.animate({ opacity: [0, 1] }, { duration: 200, easing: "ease-out" }));
    });
  });
  return root;
}
const Arrow = ({ d }: { d: string }) => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export function Pagination({ count, page, defaultPage = 1, onPageChange, className }: PaginationProps) {
  const [own, setOwn] = useState(defaultPage);
  const now = Math.min(count, Math.max(1, page ?? own));
  const shown = places(now, count);
  const root = useSlide(shown, now);
  function go(to: number) {
    if (to < 1 || to > count || to === now) return;
    setOwn(to);
    onPageChange?.(to);
  }
  function step(by: 1 | -1, arrow: Element | null) {
    if (now + by >= 1 && now + by <= count && !still()) arrow?.animate({ translate: ["0px", `${by * 3}px`, "0px"] }, { duration: 280, easing: "ease-out" });
    go(now + by);
  }
  return (
    <nav ref={root} aria-label="Pages" className={cx(styles.root, className)} style={{ "--at": shown.indexOf(now) } as CSSProperties}>
      <Button size="sm" variant="ghost" iconOnly aria-label="Previous page" aria-disabled={now === 1 || undefined} onClick={(event) => step(-1, event.currentTarget.querySelector("svg"))}><Arrow d="m9.500 4-4 4 4 4" /></Button>
      {shown.map((at, i) => at == null
        ? <span key={i} className={styles.gap} data-face="" aria-hidden="true">…</span>
        : <Button key={i} size="sm" variant="ghost" iconOnly aria-label={`Page ${at}`} aria-current={at === now ? "page" : undefined} onClick={() => go(at)}><span data-face="" className={styles.face}>{at}</span></Button>)}
      <span className={styles.mark} aria-hidden="true" />
      <Button size="sm" variant="ghost" iconOnly aria-label="Next page" aria-disabled={now === count || undefined} onClick={(event) => step(1, event.currentTarget.querySelector("svg"))}><Arrow d="m6.500 4 4 4-4 4" /></Button>
    </nav>
  );
}
