"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { fade, unfold } from "@/lib/minnn/motion";
import styles from "./banner.module.css";
import { Button } from "./button";

export type BannerProps = {
  title: ReactNode;
  children?: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger";
  /** One thing to do about it. */
  action?: { label: string; onClick: () => void };
  /** Set it to false to fold the banner away. */
  open?: boolean;
  /** Shows a close button. */
  onClose?: () => void;
  className?: string;
};

const ICONS = {
  neutral: "M8 13.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM8 7.500v3M8 5.300v.1",
  success: "M8 13.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM5.700 8.200l1.600 1.600 3-3.400",
  warning: "M8.63 3.59L13.37 11.91C13.72 12.51 13.43 13 12.74 13L3.26 13C2.57 13 2.28 12.51 2.63 11.91L7.37 3.59C7.72 2.99 8.28 2.99 8.63 3.59ZM8 6.5L8 9.5M8 11.3L8 11.4",
  danger: "M8 13.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM8 5.300v3M8 10.500v.1",
};

/** News that stays in the page until it is dealt with. For news that passes, use a toast. */
export function Banner({ title, children, tone = "neutral", action, open = true, onClose, className }: BannerProps) {
  const still = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div key="banner" className={styles.clip} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={still ? { duration: 0 } : { ...unfold, opacity: fade }}>
          <div role={tone === "danger" ? "alert" : "status"} data-tone={tone} className={cx(styles.root, className)}>
            <svg className={styles.icon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[tone]} /></svg>
            <div className={styles.words}><div className={styles.title}>{title}</div>{children != null && <div className={styles.text}>{children}</div>}</div>
            {action && <Button size="sm" variant="secondary" className={styles.action} onClick={action.onClick}>{action.label}</Button>}
            {onClose && <Button size="sm" variant="ghost" iconOnly aria-label="Close" className={styles.close} onClick={onClose}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.500 4.500 7 7m0-7-7 7" /></svg></Button>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
