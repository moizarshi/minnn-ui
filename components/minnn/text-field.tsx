"use client";

import { useId, type ChangeEvent, type ComponentProps, type CompositionEvent, type MouseEvent, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { keep, settle, type Takes } from "@/lib/minnn/typing";
import styles from "./text-field.module.css";

export type FieldProps = {
  label: ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** A quieter line under the field. */
  description?: ReactNode;
  /** Takes the place of the description, so with one set nothing on the page moves. */
  error?: ReactNode;
};

/** The label above and the note below. Every minnn field is wrapped in it. */
export function Field({ label, hideLabel, description, error, id, aside, className, children }: FieldProps & {
  id: string;
  /** Sits at the far end of the note, for a character count. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.root, className)}>
      <label htmlFor={id} className={hideLabel ? styles.hidden : styles.label}>{label}</label>
      {children}
      <div className={styles.foot}>
        <span id={`${id}-note`} aria-live="polite" className={cx(styles.note, Boolean(error) && styles.error)}>{error || description}</span>
        {aside != null && <span className={styles.aside}>{aside}</span>}
      </div>
    </div>
  );
}

/** The attributes that tie a control to its Field. */
export function describe(id: string, { description, error }: Pick<FieldProps, "description" | "error">, extra?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": cx(extra, error || description ? `${id}-note` : null) || undefined,
  };
}

export type TextFieldProps = FieldProps & Omit<ComponentProps<"input">, "size"> & {
  size?: "md" | "lg";
  /** An icon, or a short prefix such as "$". */
  before?: ReactNode;
  /** A unit, a shortcut or a small button. */
  after?: ReactNode;
  /** Drawn exactly over the text. For fields that animate their value. */
  overlay?: ReactNode;
  /** Letters for a person's name, digits or number for figures. Anything else is left out, typed or pasted. */
  takes?: Takes;
};

export function TextField({ label, hideLabel, description, error, size = "md", before, after, overlay, takes, id, className, ...props }: TextFieldProps) {
  const uid = useId();
  const field = id ?? uid;

  // A press on the icon or the padding lands in the input too
  function focusInput(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("input, button, a")) return;
    event.preventDefault();
    event.currentTarget.querySelector("input")?.focus();
  }

  const rule = takes && {
    inputMode: props.inputMode ?? (takes === "digits" ? "numeric" as const : takes === "letters" ? undefined : "decimal" as const),
    onChange: (event: ChangeEvent<HTMLInputElement>) => { keep(event, takes); props.onChange?.(event); },
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => { props.onCompositionEnd?.(event); settle(event, takes); },
  };
  const input = <input {...props} {...rule} {...describe(field, { description, error }, props["aria-describedby"])} className={styles.input} />;

  return (
    <Field {...{ label, hideLabel, description, error, className }} id={field}>
      <div className={cx(styles.field, styles[size])} data-invalid={error ? true : undefined} onMouseDown={focusInput}>
        {before != null && <span className={styles.side}>{before}</span>}
        {overlay == null ? input : <span className={styles.stack}>{input}{overlay}</span>}
        {after != null && <span className={styles.side}>{after}</span>}
      </div>
    </Field>
  );
}

/** A small icon button for the end of a field. */
export function FieldButton({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" {...props} className={cx(styles.button, className)} />;
}

/** Changes an input the way typing would, so onChange runs whether or not React controls it. */
export function typeInto(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
