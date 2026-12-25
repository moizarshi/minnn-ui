"use client";

import type { CSSProperties } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./tool-limits.module.css";

export type ToolLimit = {
  id: string;
  name: string;
  used: number;
  max: number;
  /** Minutes until it starts again. */
  resetsIn: number;
  /** Uses a minute lately. Tells whether it lasts until then. */
  pace?: number;
};
export type ToolLimitsProps = { limits: ToolLimit[]; className?: string };

const span = (minutes: number) => (minutes < 1 ? "under a minute" : minutes < 60 ? `${Math.round(minutes)} min` : minutes < 1440 ? `${Math.round(minutes / 60)} h` : `${Math.round(minutes / 1440)} days`);
const many = (value: number) => value.toLocaleString("en-US");

/** How often each tool may still be used, and whether that lasts until it starts again. */
export function ToolLimits({ limits, className }: ToolLimitsProps) {
  return (
    <ul className={cx(styles.root, className)}>
      {limits.map(({ id, name, used, max, resetsIn, pace = 0 }) => {
        const left = Math.max(0, max - used);
        const lasts = pace > 0 ? left / pace : Infinity;
        const state = !left ? "out" : lasts < resetsIn ? "short" : "fine";
        const about = !left ? `Works again in ${span(resetsIn)}` : state === "short" ? `Runs out in ${span(lasts)}, starts again in ${span(resetsIn)}` : `Starts again in ${span(resetsIn)}`;
        return (
          <li key={id} data-state={state}>
            <span className={styles.name}>{name}</span>
            <span className={styles.left}>{left ? <><span>{many(left)}</span> of {many(max)} left</> : "None left"}</span>
            <span className={styles.bar} aria-hidden="true" style={{ "--left": left / (max || 1) } as CSSProperties}><span /></span>
            <span className={styles.about}>{about}</span>
          </li>
        );
      })}
    </ul>
  );
}
