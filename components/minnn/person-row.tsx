"use client";

import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { fade, unfold } from "@/lib/minnn/motion";
import { Avatar } from "./avatar";
import styles from "./person-row.module.css";

export type Role = { value: string; label: string; description?: string };

/** The shared list behind the team components. */
export const PersonList = ({ compact, className, ...props }: ComponentProps<"ul"> & { /** One line for each person, without rules between them. */ compact?: boolean }) => <ul {...props} data-compact={compact || undefined} className={cx(styles.list, className)} />;

export type PersonRowProps = {
  name: string;
  note?: ReactNode;
  /** Takes the place of the avatar. */
  lead?: ReactNode;
  /** Steps back once the row is dealt with. */
  quiet?: boolean;
  /** Buttons, a select, a date. */
  children?: ReactNode;
};
/** One person. Inside AnimatePresence, a row that leaves closes up smoothly. */
export function PersonRow({ name, note, lead, quiet, children }: PersonRowProps) {
  const still = useReducedMotion();
  return (
    <motion.li className={styles.item} exit={{ height: 0, opacity: 0, overflow: "hidden" }} transition={still ? { duration: 0 } : { ...unfold, opacity: fade }}>
      <div className={styles.row} data-quiet={quiet || undefined}>
        {lead ?? <Avatar name={name} className={styles.lead} aria-hidden="true" />}
        <span className={styles.words}><span className={styles.name}>{name}</span>{note != null && <span className={styles.note}>{note}</span>}</span>
        {children != null && <span className={styles.aside}>{children}</span>}
      </div>
    </motion.li>
  );
}

/** Someone who is not here yet. */
export const WaitingMark = ({ className }: { className?: string }) => (
  <span className={cx(styles.waiting, className)} aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4.300 3.500h7.400c1 0 1.800.8 1.800 1.800v5.400c0 1-.8 1.800-1.800 1.800H4.300c-1 0-1.800-.8-1.800-1.800V5.300c0-1 .8-1.800 1.800-1.800ZM3 5l4 3.200c.6.500 1.400.5 2 0L13 5" /></svg></span>
);

/** Two states in one place. The space always fits both, so changing over moves nothing, and focus goes along. */
export function Swap({ on, children: [first, second], className }: { on: boolean; children: [ReactNode, ReactNode]; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const was = useRef(on);
  useLayoutEffect(() => {
    if (was.current === on) return;
    was.current = on;
    const at = document.activeElement;
    if (at === document.body || root.current?.contains(at)) root.current?.querySelector<HTMLElement>("[data-shown] button")?.focus({ preventScroll: true });
  }, [on]);
  return (
    <span ref={root} className={cx(styles.swap, className)}>
      <span data-shown={!on || undefined} inert={on}>{first}</span>
      <span data-shown={on || undefined} inert={!on}>{second}</span>
    </span>
  );
}
