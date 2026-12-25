"use client";

import { createContext, use, useId, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./radio.module.css";

type Group = { name: string; value?: string; disabled?: boolean; pick: (value: string) => void };
const GroupContext = createContext<Group | null>(null);

export type RadioGroupProps = {
  /** Names the group, shown above it. */
  label: ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The field name when used in a form. */
  name?: string;
  disabled?: boolean;
  direction?: "column" | "row";
  className?: string;
  children: ReactNode;
};

export function RadioGroup({ label, hideLabel, value, defaultValue, onValueChange, name, disabled, direction = "column", className, children }: RadioGroupProps) {
  const uid = useId();
  const [own, setOwn] = useState(defaultValue);
  const pick = (next: string) => {
    setOwn(next);
    onValueChange?.(next);
  };
  return (
    <GroupContext value={{ name: name ?? uid, value: value ?? own, disabled, pick }}>
      <div role="radiogroup" aria-labelledby={`${uid}-label`} className={cx(styles.group, className)}>
        <span id={`${uid}-label`} className={hideLabel ? styles.hidden : styles.groupLabel}>{label}</span>
        <div className={cx(styles.options, direction === "row" && styles.inline)}>{children}</div>
      </div>
    </GroupContext>
  );
}

export type RadioProps = Omit<ComponentProps<"input">, "type" | "size" | "name" | "value" | "checked" | "defaultChecked"> & {
  value: string;
  children: ReactNode;
  /** A second, quieter line under the label. */
  description?: ReactNode;
};

/** A real radio underneath, so arrow keys, forms and screen readers work as usual. */
export function Radio({ value, children, description, className, disabled, onChange, ...props }: RadioProps) {
  const group = use(GroupContext);
  if (!group) throw new Error("Radio must be inside a RadioGroup");
  return (
    <label className={cx(styles.root, className)}>
      <span className={styles.control}>
        <input
          {...props}
          type="radio"
          name={group.name}
          value={value}
          checked={group.value === value}
          disabled={disabled || group.disabled}
          onChange={(event) => { onChange?.(event); group.pick(value); }}
          className={styles.input}
        />
        <span className={styles.circle} aria-hidden="true" />
      </span>
      <span className={styles.text}>
        <span>{children}</span>
        {description != null && <span className={styles.description}>{description}</span>}
      </span>
    </label>
  );
}
