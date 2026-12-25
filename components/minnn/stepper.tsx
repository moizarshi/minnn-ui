import { useId } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./stepper.module.css";

export type StepperProps = {
  steps: string[];
  /** The step in hand, counted from 0. The same as the number of steps when all are done. */
  current: number;
  /** Lets people go back to a finished step. */
  onStepSelect?: (step: number) => void;
  /** Names the list for screen readers. */
  label?: string;
  className?: string;
};

export function Stepper({ steps, current, onStepSelect, label = "Steps", className }: StepperProps) {
  const uid = useId();
  return (
    <ol aria-label={label} className={cx(styles.root, className)}>
      {steps.map((step, i) => {
        const done = i < current;
        const back = done && onStepSelect;
        return (
          <li key={i} className={styles.step} data-done={done || undefined} aria-current={i === current ? "step" : undefined}>
            {/* The circle is never swapped for another, so its change can be seen */}
            <span className={styles.inside}>
              <span className={styles.mark} aria-hidden="true">
                <span className={styles.number}>{i + 1}</span>
                <svg viewBox="0 0 16 16" className={styles.tick}><path pathLength={1} d="m4 8.500 2.700 2.700L12 5.500" /></svg>
              </span>
              <span id={`${uid}-${i}`} className={styles.label} aria-hidden={back ? true : undefined}>{step}{done && <span className={styles.hidden}>, done</span>}</span>
              {back && <button type="button" className={styles.hit} aria-labelledby={`${uid}-${i}`} onClick={() => onStepSelect(i)} />}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
