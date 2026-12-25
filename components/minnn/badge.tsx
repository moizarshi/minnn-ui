import type { ComponentProps } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./badge.module.css";

export type BadgeProps = ComponentProps<"span"> & {
  /** Colour carries meaning, so the words must say it too. */
  tone?: "neutral" | "success" | "warning" | "danger";
};

/** A short word or a count. Put an icon before the text if it helps. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return <span {...props} className={cx(styles.badge, styles[tone], className)} />;
}
