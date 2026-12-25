import type { ComponentProps } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./kbd.module.css";

export type KbdProps = Omit<ComponentProps<"kbd">, "children"> & {
  /** One entry per key: ["⌘", "K"]. */
  keys: string[];
};

export function Kbd({ keys, className, ...props }: KbdProps) {
  return <kbd {...props} className={cx(styles.keys, className)}>{keys.map((key, i) => <kbd key={i} className={styles.key}>{key}</kbd>)}</kbd>;
}
