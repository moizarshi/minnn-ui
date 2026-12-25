"use client";

import { useImperativeHandle, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { cx } from "@/lib/minnn/cx";
import { FieldButton, TextField, typeInto, type TextFieldProps } from "./text-field";
import styles from "./search-field.module.css";

export type SearchFieldProps = Omit<TextFieldProps, "type" | "before" | "after" | "overlay">;

/** Clears with the button or Esc. */
export function SearchField({ placeholder = "Search", hideLabel = true, onKeyDown, onInput, ref, className, ...props }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  // The words just cleared. They fade where they stood while the real input is already empty.
  const [gone, setGone] = useState<{ text: string; scrolled: number }>();

  function clear() {
    if (!input.current?.value) return;
    const { value, scrollLeft } = input.current;
    typeInto(input.current, "");
    setGone({ text: value, scrolled: scrollLeft });
    input.current.focus();
  }
  function handleInput(event: FormEvent<HTMLInputElement>) {
    onInput?.(event as Parameters<NonNullable<typeof onInput>>[0]);
    setGone(undefined);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.key !== "Escape" || !event.currentTarget.value || props.readOnly) return;
    event.preventDefault();
    event.stopPropagation(); // the first Esc clears, only the next one closes a dialog around it
    clear();
  }

  return (
    <TextField
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="search"
      {...props}
      ref={input}
      type="search"
      hideLabel={hideLabel}
      placeholder={placeholder}
      className={cx(styles.root, gone && styles.clearing, className)}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      before={<svg className={cx(styles.icon, styles.lens)} viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>}
      overlay={gone ? <span className={styles.gone} aria-hidden="true" onAnimationEnd={() => setGone(undefined)}><span style={{ marginLeft: -gone.scrolled }}>{gone.text}</span></span> : <></>}
      after={
        <FieldButton className={styles.clear} aria-label="Clear search" disabled={props.disabled || props.readOnly} onMouseDown={(event) => event.preventDefault()} onClick={clear}>
          <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>
        </FieldButton>
      }
    />
  );
}
