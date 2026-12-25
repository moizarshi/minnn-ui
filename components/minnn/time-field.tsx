"use client";

import { cx } from "@/lib/minnn/cx";
import { TextField, type TextFieldProps } from "./text-field";
import styles from "./time-field.module.css";

export type TimeFieldProps = Omit<TextFieldProps, "type" | "before" | "overlay" | "placeholder">;

/** Type a time, or change it with the arrow keys. It reads 9:30 AM or 09:30, as the reader's own device does. Its value is always "09:30". */
export function TimeField({ className, ...props }: TimeFieldProps) {
  return <TextField {...props} type="time" className={cx(styles.root, className)} before={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM8 5v3.200l2 1.300" /></svg>} />;
}
