import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./checklist.module.css";

/** Holds Tasks. Looks best in a PanelCard. */
export function Checklist({ className, ...props }: ComponentProps<"ul">) {
  return <ul {...props} className={cx(styles.list, className)} />;
}

export type TaskProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  children: ReactNode;
  /** A date, or a date and an avatar. */
  aside?: ReactNode;
};

/** A real checkbox underneath: checked, defaultChecked and onChange work as usual. */
export function Task({ children, aside, className, ...props }: TaskProps) {
  return (
    <li className={cx(styles.item, className)}>
      <label className={styles.task}>
        <input {...props} type="checkbox" className={styles.input} />
        <span className={styles.circle} aria-hidden="true"><svg viewBox="0 0 16 16"><path pathLength="1" d="m4.800 8.300 2.200 2.200 4.200-4.700" /></svg></span>
        <span className={styles.words}><span className={styles.label}>{children}</span></span>
        {aside != null && <span className={styles.aside}>{aside}</span>}
      </label>
    </li>
  );
}
