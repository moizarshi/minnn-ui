import type { ComponentProps } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./button-group.module.css";

/** Joins Buttons into one strip. Give it an aria-label that says what they are for. */
export function ButtonGroup({ className, ...props }: ComponentProps<"div">) {
  return <div role="group" {...props} className={cx(styles.group, className)} />;
}
