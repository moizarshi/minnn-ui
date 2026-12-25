"use client";

import type { ComponentProps, MouseEvent } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./button.module.css";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "danger-solid" | "link";
  size?: "sm" | "md" | "lg";
  /** A square button for one icon. Give it an aria-label. */
  iconOnly?: boolean;
  /** Swaps the label for a spinner. The button keeps its width and its focus, and ignores clicks. */
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  iconOnly = false,
  loading = false,
  type = "button",
  className,
  children,
  onClick,
  ...props
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault(); // also stops a submit button from sending its form twice
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...props}
      type={type}
      className={cx(styles.button, styles[variant], styles[size], iconOnly && styles.icon, className)}
      onClick={handleClick}
      aria-busy={loading || undefined}
      aria-disabled={loading || props["aria-disabled"]}
      data-loading={loading || undefined}
    >
      <span className={styles.label}>{children}</span>
      <span className={styles.spinner} aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <circle cx="8" cy="8" r="6" />
          <path d="M8 2a6 6 0 0 1 6 6" />
        </svg>
      </span>
    </button>
  );
}
