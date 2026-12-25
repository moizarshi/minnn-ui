import type { ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./message.module.css";

export type MessageProps = {
  /** People write in a bubble on the right. The agent writes straight on the page. */
  from: "person" | "agent";
  children: ReactNode;
  /** Small buttons under it: copy, try again. */
  actions?: ReactNode;
  className?: string;
};

export function Message({ from, children, actions, className }: MessageProps) {
  return (
    <article data-from={from} className={cx(styles.root, styles[from], className)} aria-label={from === "person" ? "You" : "Agent"}>
      <div className={styles.body}>{children}</div>
      {actions != null && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}
