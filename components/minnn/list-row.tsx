import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./list-row.module.css";

export type ListProps = ComponentProps<"ul"> & {
  /** A fine line above every row, so the first one also parts the list from its heading. */
  divided?: boolean;
  /** Notes start at the same place in every row, like a column. For lists whose rows say the same kind of thing. */
  aligned?: boolean;
};

/** Holds ListRows. */
export function List({ divided, aligned, className, ...props }: ListProps) {
  return <ul {...props} className={cx(styles.list, divided && styles.divided, aligned && styles.aligned, className)} />;
}

export type ListRowProps = {
  title: ReactNode;
  /** An avatar or an icon. */
  lead?: ReactNode;
  /** Quieter facts after the title. */
  notes?: string[];
  /** At the far end: a date, a count or a role. An action takes its place on hover. */
  aside?: ReactNode;
  /** A figure worth reading, such as a price. Larger than aside. */
  amount?: ReactNode;
  /** A small button or menu that appears on hover and focus. */
  action?: ReactNode;
  /** Makes the whole row a button. */
  onSelect?: () => void;
  /** What the button is called, when the title is more than words. */
  label?: string;
  className?: string;
};

export function ListRow({ title, lead, notes = [], aside, amount, action, onSelect, label, className }: ListRowProps) {
  return (
    <li className={cx(styles.row, className)}>
      {onSelect && <button type="button" className={styles.press} aria-label={label ?? (typeof title === "string" ? title : undefined)} onClick={onSelect} />}
      {lead != null && <span className={styles.lead}>{lead}</span>}
      <span className={styles.words}>
        <span className={styles.title}>{title}</span>
        {notes.length > 0 && <span className={styles.notes}>{notes.map((note) => <span key={note} className={styles.note}>{note}</span>)}</span>}
      </span>
      {amount != null && <span className={styles.amount}>{amount}</span>}
      {(aside != null || action != null) && (
        <span className={styles.end}>
          {aside != null && <span className={styles.aside}>{aside}</span>}
          {action != null && <span className={styles.action}>{action}</span>}
        </span>
      )}
    </li>
  );
}
