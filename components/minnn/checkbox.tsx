"use client";

import { useEffect, useImperativeHandle, useRef, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./checkbox.module.css";

export type CheckboxProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  size?: "sm" | "md";
  /** Shows a dash instead of a check, for a parent whose items are only partly selected. */
  indeterminate?: boolean;
  /** The label. Without one, pass aria-label. */
  children?: ReactNode;
  /** A second, quieter line under the label. */
  description?: ReactNode;
};

/** A real checkbox underneath, so forms, labels, Space and screen readers work as usual. */
export function Checkbox({ size = "md", indeterminate = false, children, description, className, ref, ...props }: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);

  // Only settable from script, and the browser clears it on every click, so it is set again after each render.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  });

  return (
    <label className={cx(styles.root, styles[size], className)}>
      <span className={styles.control}>
        <input {...props} ref={input} type="checkbox" className={styles.input} />
        <span className={styles.box} aria-hidden="true">
          <svg viewBox="0 0 20 20">
            <path className={styles.check} pathLength="1" d="M5.5 10.5 8.5 13.5 14.5 7" />
            <path className={styles.dash} pathLength="1" d="M6 10h8" />
          </svg>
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
