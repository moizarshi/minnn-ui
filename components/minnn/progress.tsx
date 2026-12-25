import { useId, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./progress.module.css";

export type ProgressProps = {
  label: ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Leave out while you cannot tell how long it will take. */
  value?: number;
  max?: number;
  /** What to write at the end of the label. */
  format?: (value: number, max: number) => string;
  /** A quieter line under the bar. */
  description?: ReactNode;
  /** Colours the whole length from low to high: coral to yellow, yellow to blue, or blue to lime. */
  scale?: "warm" | "blend" | "cool";
  className?: string;
};

export function Progress({ label, hideLabel, value, max = 100, format = (now, all) => `${Math.round((now / all) * 100)}%`, description, scale, className }: ProgressProps) {
  const id = useId();
  const now = value == null ? undefined : Math.min(max, Math.max(0, value));
  return (
    <div className={cx(styles.root, className)}>
      <div className={hideLabel ? styles.hidden : styles.head}>
        <span id={id}>{label}</span>
        {now != null && <span className={styles.value} aria-hidden="true">{format(now, max)}</span>}
      </div>
      <div className={scale && now != null ? styles.scaled : styles.track} style={scale && now != null ? { "--scale": `var(--mn-scale-${scale})`, "--at": `${(now / max) * 100}%` } as CSSProperties : undefined} role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={max} aria-valuenow={now} aria-valuetext={now == null ? undefined : format(now, max)}>
        {scale && now != null ? <><span className={styles.done} /><span className={styles.rest} /><span className={styles.mark} /></> : <span className={now == null ? styles.waiting : styles.fill} style={now == null ? undefined : { translate: `${(now / max) * 100 - 100}%` }} />}
      </div>
      {description != null && <span className={styles.note}>{description}</span>}
    </div>
  );
}
