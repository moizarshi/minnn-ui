import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./panel.module.css";

export type PanelProps = Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode;
  icon?: ReactNode;
  /** The far end of the header: a time, a count or a small button. */
  aside?: ReactNode;
};

/** A soft grey block for one topic. Stack them 8px apart. */
export function Panel({ title, icon, aside, className, children, ...props }: PanelProps) {
  return (
    <section {...props} className={cx(styles.panel, className)}>
      {(title != null || aside != null) && (
        <header className={styles.head}>
          {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
          <h3 className={styles.title}>{title}</h3>
          {aside != null && <span className={styles.aside}>{aside}</span>}
        </header>
      )}
      {children}
    </section>
  );
}

/** Running text. Start a paragraph with <strong> to name what it is about. */
export function PanelText({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cx(styles.text, className)} />;
}

/** The white card inside a panel, for the part people act on. */
export function PanelCard({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cx(styles.card, className)} />;
}
