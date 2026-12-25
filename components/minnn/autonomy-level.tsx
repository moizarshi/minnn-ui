"use client";

import { cx } from "@/lib/minnn/cx";
import styles from "./autonomy-level.module.css";
import { Segmented } from "./segmented";

export type Doer = "you" | "asks" | "agent";
export type AutonomyLevelProps = {
  /** Such as "Refund requests". */
  label: string;
  /** From the most careful to the most free. */
  levels: { name: string; /** What it means, in one line. */ note: string }[];
  /** Each part of the work, and who does it at every level. */
  steps: { name: string; by: Doer[] }[];
  /** Which level, from 0. */
  value: number;
  onValueChange: (value: number) => void;
  className?: string;
};
const SAY: Record<Doer, string> = { you: "You", asks: "Asks you first", agent: "Agent" };

/** How much an agent does alone. Each level shows who does what, so nothing comes as a surprise. */
export function AutonomyLevel({ label, levels, steps, value, onValueChange, className }: AutonomyLevelProps) {
  const alone = steps.filter((step) => step.by[value] === "agent").length;
  return (
    <div role="group" aria-label={label} className={cx(styles.root, className)}>
      <div className={styles.head}><span className={styles.label}>{label}</span><span className={styles.figure}>{alone} of {steps.length}</span><span>steps done without you</span></div>
      <Segmented wide size="sm" label="How much it does alone" value={String(value)} onValueChange={(next) => onValueChange(Number(next))} options={levels.map((level, i) => ({ value: String(i), label: level.name }))} />
      <p className={styles.note} aria-live="polite"><span key={value}>{levels[value]?.note}</span></p>
      <ul className={styles.steps}>{steps.map((step) => { const by = step.by[value]; return <li key={step.name} data-by={by}><span className={styles.name}>{step.name}</span><span key={by} className={styles.by}>{SAY[by]}</span></li>; })}</ul>
    </div>
  );
}
