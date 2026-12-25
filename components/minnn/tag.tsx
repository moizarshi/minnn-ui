import type { ComponentProps } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./tag.module.css";

export type TagColor = "grey" | "green" | "blue" | "purple" | "pink" | "amber" | "teal";
export type TagProps = Omit<ComponentProps<"span">, "color"> & {
  /** Only tells kinds apart at a glance. The word says which one it is. For good and bad news, use Badge. */
  color?: TagColor;
  /** A white chip with a thin line, for a person: put a small Avatar before the name. */
  chip?: boolean;
};

/** Marks what kind of thing this is: a type, a source, a person. */
export function Tag({ color = "grey", chip, className, ...props }: TagProps) {
  return <span {...props} className={cx(styles.tag, chip ? styles.chip : styles[color], className)} />;
}
