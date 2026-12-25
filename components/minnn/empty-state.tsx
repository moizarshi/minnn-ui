import type { ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./empty-state.module.css";

export type EmptyStateProps = {
  /** A picture from empty-art, such as <FilesArt />. */
  art?: ReactNode;
  /** For small places, instead of a picture. */
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  /** The way out: usually one Button. */
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ art, icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cx(styles.root, className)}>
      {art && <div className={styles.art}>{art}</div>}
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      <p className={styles.title}>{title}</p>
      {description != null && <p className={styles.description}>{description}</p>}
      {action != null && <div className={styles.action}>{action}</div>}
    </div>
  );
}
