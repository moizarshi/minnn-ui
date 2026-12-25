"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { fade, pop } from "@/lib/minnn/motion";
import styles from "./count-badge.module.css";

export type CountBadgeProps = {
  /** Nothing shows at 0. */
  count: number;
  /** Above this it reads "99+". */
  max?: number;
  /** What is being counted, for screen readers: "unread". */
  label: string;
  /** What it sits on, usually an icon Button. Without one it stands in line. */
  children?: ReactNode;
  /** It sits on a bare icon, such as a ghost Button, so the icon is larger and the number tucks onto it. */
  bare?: boolean;
  className?: string;
};

const roll = {
  from: (way: number) => ({ opacity: 0, y: way * 6 }),
  here: { opacity: 1, y: 0 },
  gone: (way: number) => ({ opacity: 0, y: way * -6 }),
};

export function CountBadge({ count, max = 99, label, children, bare = false, className }: CountBadgeProps) {
  const still = useReducedMotion();
  // Which way the number rolls: up when there are more, down when there are fewer
  const [seen, setSeen] = useState({ count, way: 1 });
  if (seen.count !== count) setSeen({ count, way: count > seen.count ? 1 : -1 });
  const way = still ? 0 : seen.way;
  const text = count > max ? `${max}+` : String(count);

  return (
    <span className={cx(styles.root, children != null && bare && styles.large, className)}>
      {children}
      <AnimatePresence initial={false}>
        {count > 0 && (
          <motion.span key="mark" className={cx(styles.mark, children != null && styles.corner, children != null && bare && styles.bare)} aria-hidden="true" initial={{ opacity: 0, scale: still ? 1 : 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: still ? 1 : 0.6, transition: { duration: 0.12 } }} transition={{ ...pop, opacity: fade }}>
            <AnimatePresence initial={false} custom={way}>
              <motion.span key={text} className={styles.number} custom={way} variants={roll} initial="from" animate="here" exit="gone" transition={{ ...fade, duration: 0.2 }}>{text}</motion.span>
            </AnimatePresence>
          </motion.span>
        )}
      </AnimatePresence>
      <span className={styles.hidden} role="status">{count > 0 ? `${count} ${label}` : ""}</span>
    </span>
  );
}
