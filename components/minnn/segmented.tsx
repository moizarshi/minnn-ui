"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./segmented.module.css";

export type SegmentedOption = {
  value: string;
  label: string;
  /** Shown instead of the label, which screen readers still get. */
  icon?: ReactNode;
  /** A small picture before the label, such as a logo. */
  before?: ReactNode;
  disabled?: boolean;
};

export type SegmentedProps = {
  /** What is being chosen. Read out, not shown. */
  label: string;
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  /** Fills the space it is in. */
  wide?: boolean;
  name?: string;
  className?: string;
};

/** For two to five short choices. Longer lists belong in a Select. */
export function Segmented({ label, options, value, defaultValue, onValueChange, size = "md", wide, name, className }: SegmentedProps) {
  const uid = useId();
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const picked = options.findIndex((option) => option.value === (value ?? own));

  return (
    <div role="radiogroup" aria-label={label} className={cx(styles.root, styles[size], wide && styles.wide, className)} style={{ "--count": options.length, "--at": picked } as CSSProperties}>
      {picked >= 0 && <span className={styles.mark} aria-hidden="true" />}
      {options.map((option, i) => (
        <label key={option.value} className={styles.option} title={option.icon ? option.label : undefined}>
          <input
            type="radio"
            className={styles.input}
            name={name ?? uid}
            value={option.value}
            checked={i === picked}
            disabled={option.disabled}
            aria-label={option.icon ? option.label : undefined}
            onChange={() => { setOwn(option.value); onValueChange?.(option.value); }}
          />
          <span className={styles.face}>{option.icon ?? (option.before ? <span className={styles.pair}>{option.before}{option.label}</span> : option.label)}</span>
        </label>
      ))}
    </div>
  );
}
