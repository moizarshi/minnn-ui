import type { CSSProperties } from "react";
import { cx } from "@/lib/minnn/cx";
import { away, countDays, dayOf, sayDay, today } from "@/lib/minnn/days";
import styles from "./milestones.module.css";

export type Milestone = { name: string; /** As "2026-01-14". */ due: string; /** How many tasks are done. */ done: number; /** How many there are. */ tasks: number };
export type MilestonesProps = {
  /** Names the list for screen readers. */
  label: string;
  /** In order of date. */
  milestones: Milestone[];
  /** The day to count from, as "2026-01-14". Today, unless you pass one. */
  now?: string;
  className?: string;
};

/** The points a project has to reach, with one mark for each task on the way. The one you are working towards stands out. */
export function Milestones({ label, milestones, now, className }: MilestonesProps) {
  const day = dayOf(now ?? today());
  const next = milestones.findIndex((one) => one.done < one.tasks);
  return (
    <ol aria-label={label} className={cx(styles.root, className)}>
      {milestones.map((one, i) => {
        const reached = one.done >= one.tasks;
        const left = dayOf(one.due) - day;
        return (
          <li key={i} className={styles.row} data-state={reached ? "done" : i === next ? "next" : undefined} aria-current={i === next ? "step" : undefined}>
            <span className={styles.icon} aria-hidden="true"><svg viewBox="0 0 16 16"><path d={reached ? "m3.500 8.400 3 3 6-6.600" : "M4 14V3c2.700-1.300 5.300 1.300 8 0v6.500c-2.700 1.300-5.300-1.300-8 0"} /></svg></span>
            <div className={styles.body}>
              <span className={styles.name}>{one.name}</span>
              <span className={styles.when} data-late={(!reached && left < 0) || undefined}>{!reached && <span className={styles.date}>{sayDay(dayOf(one.due))}</span>}<span>{reached ? sayDay(dayOf(one.due)) : left < 0 ? `${countDays(-left)} late` : away(left)}</span></span>
              <span className={styles.tasks} data-many={one.tasks > 24 || undefined} aria-hidden="true">{Array.from({ length: one.tasks }, (_, n) => <span key={n} data-done={n < one.done || undefined} style={{ "--i": n } as CSSProperties} />)}</span>
              <span className={styles.count}><span className={styles.hidden}>Tasks done: </span>{one.done} of {one.tasks}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
