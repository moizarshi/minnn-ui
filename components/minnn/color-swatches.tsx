"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./color-swatches.module.css";

export type Swatch = { value: string; /** The colour's name, since nobody should have to see it to pick it. */ label: string; color: string; disabled?: boolean };
export type ColorSwatchesProps = {
  label: ReactNode;
  hideLabel?: boolean;
  options: Swatch[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  className?: string;
};

/** Pick one of a few set colours. The name of the picked one is always in words. */
export function ColorSwatches({ label, hideLabel, options, value, defaultValue, onValueChange, name, className }: ColorSwatchesProps) {
  const uid = useId();
  const [own, setOwn] = useState(defaultValue);
  const picked = value ?? own;
  return (
    <div role="radiogroup" aria-labelledby={`${uid}-label`} className={cx(styles.root, className)}>
      <div className={hideLabel ? styles.hidden : styles.head}>
        <span id={`${uid}-label`}>{label}</span>
        <span className={styles.name} aria-hidden="true">{options.find((option) => option.value === picked)?.label}</span>
      </div>
      <div className={styles.row}>
        {options.map((option) => (
          <label key={option.value} className={styles.swatch} title={option.label} style={{ "--color": option.color } as CSSProperties}>
            <input type="radio" className={styles.input} name={name ?? uid} value={option.value} aria-label={option.label} checked={option.value === picked} disabled={option.disabled} onChange={() => { setOwn(option.value); onValueChange?.(option.value); }} />
            <span className={styles.color} aria-hidden="true" />
          </label>
        ))}
      </div>
    </div>
  );
}
