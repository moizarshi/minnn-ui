"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button } from "./button";
import styles from "./read-more.module.css";

export type ReadMoreProps = {
  children: ReactNode;
  /** How many lines show before it is opened. */
  lines?: number;
  more?: string;
  less?: string;
  className?: string;
};

/** Long text, cut short until someone wants the rest. Short text is left alone, with no button. */
export function ReadMore({ children, lines = 3, more = "Read more", less = "Show less", className }: ReadMoreProps) {
  const id = useId();
  const text = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  // Whether it fits depends on the width, so it is measured again when that changes
  useEffect(() => {
    const box = text.current!;
    const inside = box.firstElementChild!;
    const measure = () => setLong(inside.scrollHeight > lines * parseFloat(getComputedStyle(box).lineHeight) + 1);
    const watch = new ResizeObserver(measure);
    watch.observe(inside);
    return () => watch.disconnect();
  }, [lines]);

  function toggle() {
    const box = text.current!;
    const from = box.offsetHeight;
    const to = open ? lines * parseFloat(getComputedStyle(box).lineHeight) : box.scrollHeight;
    setOpen(!open);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.getAnimations().forEach((running) => running.cancel());
    box.animate({ height: [`${from}px`, `${to}px`], maxHeight: [`${from}px`, `${to}px`] }, { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }

  return (
    <div className={cx(styles.root, className)}>
      <div ref={text} id={id} className={styles.text} data-cut={(long && !open) || undefined} data-open={open || undefined} style={{ "--lines": lines } as CSSProperties}><div>{children}</div></div>
      {long && <Button variant="link" className={styles.button} aria-expanded={open} aria-controls={id} onClick={toggle}>{open ? less : more}</Button>}
    </div>
  );
}
