import type { ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./divider.module.css";

export type DividerProps = {
  /** A word or two in the line, such as "Or" or a date. */
  children?: ReactNode;
  /** Stands between things in a row. */
  vertical?: boolean;
  className?: string;
};

/** Try a bigger gap first. A line is for when a gap is not enough. */
export function Divider({ children, vertical, className }: DividerProps) {
  if (children != null) return <div className={cx(styles.words, className)}>{children}</div>;
  return <div role="separator" aria-orientation={vertical ? "vertical" : "horizontal"} className={cx(vertical ? styles.vertical : styles.line, className)} />;
}
