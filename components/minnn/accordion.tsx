"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./accordion.module.css";

export type AccordionItem = { title: string; content: ReactNode; icon?: ReactNode };

export type AccordionProps = {
  items: AccordionItem[];
  /** Lets several stay open. Otherwise opening one closes the last. */
  multiple?: boolean;
  /** Which are open at first, counted from 0. */
  defaultOpen?: number[];
  className?: string;
};

export function Accordion({ items, multiple, defaultOpen = [], className }: AccordionProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const toggle = (i: number) => setOpen((now) => now.includes(i) ? now.filter((at) => at !== i) : multiple ? [...now, i] : [i]);
  return (
    <div className={cx(styles.root, className)}>
      {items.map((item, i) => {
        const shown = open.includes(i);
        return (
          <div key={i} className={styles.item}>
            <h3 className={styles.head}>
              <button type="button" id={`${id}-${i}`} className={styles.button} aria-expanded={shown} aria-controls={`${id}-${i}-body`} onClick={() => toggle(i)}>
                {item.icon && <span className={styles.icon} aria-hidden="true">{item.icon}</span>}
                <span className={styles.title}>{item.title}</span>
                <svg className={styles.arrow} viewBox="0 0 16 16" aria-hidden="true"><path d="m4.500 6.500 3.500 3.500 3.500-3.500" /></svg>
              </button>
            </h3>
            <div id={`${id}-${i}-body`} role="region" aria-labelledby={`${id}-${i}`} className={styles.fold} data-open={shown || undefined} inert={!shown}>
              <div className={styles.clip}><div className={styles.body} data-icon={item.icon ? true : undefined}>{item.content}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
