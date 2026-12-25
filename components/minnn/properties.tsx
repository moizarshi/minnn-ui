"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./properties.module.css";

export type Property = {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  /** A quieter remark after the value. */
  note?: ReactNode;
};

export type PropertiesProps = {
  items: Property[];
  /** How many show before "See all". */
  max?: number;
  /** Two fine lines: one parts the facts from their heading, one parts them from "See all". */
  divided?: boolean;
  className?: string;
};

/** Facts about one thing, label on the left. */
export function Properties({ items, max = items.length, divided, className }: PropertiesProps) {
  const id = useId();
  const [all, setAll] = useState(false);
  const rows = (list: Property[]) => list.map((item) => (
    <div key={item.label} className={styles.row}>
      <dt className={styles.label}>{item.label}</dt>
      <dd className={styles.value}>
        <span className={styles.icon} aria-hidden="true">{item.icon}</span>
        <span className={styles.words}>{item.value}{item.note != null && <span className={styles.note}> {item.note}</span>}</span>
      </dd>
    </div>
  ));
  return (
    <div className={cx(styles.root, divided && styles.divided, className)}>
      <dl className={styles.list}>{rows(items.slice(0, max))}</dl>
      {items.length > max && (
        <>
          <div id={id} className={styles.more} data-open={all || undefined} inert={!all}><dl className={styles.list}>{rows(items.slice(max))}</dl></div>
          <div className={styles.foot}><button type="button" className={styles.button} aria-expanded={all} aria-controls={id} onClick={() => setAll(!all)}>{all ? "See less" : "See all"}</button></div>
        </>
      )}
    </div>
  );
}
