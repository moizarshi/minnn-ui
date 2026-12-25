"use client";

import { useId, useState, type ComponentProps } from "react";
import { Field, describe, type FieldProps } from "./text-field";
import styles from "./text-area.module.css";

export type TextAreaProps = FieldProps & ComponentProps<"textarea"> & {
  /** Shows how many characters are used. With maxLength set, also how many there are. */
  count?: boolean;
};

/** Grows with its text instead of scrolling. rows sets the height it starts from. */
export function TextArea({ label, hideLabel, description, error, count, rows = 3, id, className, onChange, ...props }: TextAreaProps) {
  const uid = useId();
  const field = id ?? uid;
  const [typed, setTyped] = useState(String(props.defaultValue ?? "").length);
  const used = props.value === undefined ? typed : String(props.value).length;

  return (
    <Field {...{ label, hideLabel, description, error, className }} id={field} aside={count ? (props.maxLength ? `${used} / ${props.maxLength}` : used) : undefined}>
      <textarea
        {...props}
        {...describe(field, { description, error }, props["aria-describedby"])}
        rows={rows}
        className={styles.area}
        style={{ minHeight: `calc(${rows} * var(--mn-line-body) + var(--mn-4))`, ...props.style }}
        onChange={(event) => { setTyped(event.target.value.length); onChange?.(event); }}
      />
    </Field>
  );
}
