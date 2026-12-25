import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./switch.module.css";

export type SwitchProps = Omit<ComponentProps<"input">, "type" | "size" | "role"> & {
  size?: "sm" | "md";
  /** The label. Without one, pass aria-label. */
  children?: ReactNode;
  /** A second, quieter line under the label. */
  description?: ReactNode;
  /** "start" puts the label first and the switch at the far end, for a settings row. */
  labelSide?: "start" | "end";
};

/** A real checkbox underneath, so forms, labels, Space and screen readers work without any script. */
export function Switch({ size = "md", children, description, labelSide = "end", className, ...props }: SwitchProps) {
  return (
    <label className={cx(styles.root, styles[size], labelSide === "start" && styles.row, className)}>
      <span className={styles.control}>
        <input {...props} type="checkbox" role="switch" className={styles.input} />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.knob} />
        </span>
      </span>
      {children != null && (
        <span className={styles.text}>
          <span>{children}</span>
          {description != null && <span className={styles.description}>{description}</span>}
        </span>
      )}
    </label>
  );
}
