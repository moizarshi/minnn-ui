"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/minnn/cx";
import { CopyButton } from "./copy-button";
import styles from "./copy-field.module.css";
import { TextField, type FieldProps } from "./text-field";

export type CopyFieldProps = FieldProps & {
  /** A link, a key, a code: anything people take elsewhere. */
  value: string;
  className?: string;
};

/** Something to copy, not to change. Pressing the text selects all of it. Once copied, a band runs over the text and each letter gives a small hop. */
export function CopyField({ value, className, ...props }: CopyFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [run, setRun] = useState(0); // counts up, so copying again starts it again
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!run) return;
    const timer = setTimeout(() => setOn(false), 1800);
    return () => clearTimeout(timer);
  }, [run]);

  function celebrate() {
    input.current?.setSelectionRange(0, 0); // the band is the selection now
    if (input.current) input.current.scrollLeft = 0;
    setRun((now) => now + 1);
    setOn(true);
  }
  return (
    <TextField
      {...props}
      ref={input}
      className={cx(styles.root, className)}
      readOnly
      value={value}
      data-copied={on || undefined}
      onFocus={(event) => event.target.select()}
      onClick={(event) => { const field = event.currentTarget; if (field.selectionStart === field.selectionEnd) field.select(); }}
      overlay={(
        <span className={styles.over} aria-hidden="true">
          {on && <span key={run} className={styles.text}>{[...value].map((letter, i) => <span key={i} style={{ "--i": i / value.length } as CSSProperties}>{letter}</span>)}</span>}
          <span className={styles.said} data-on={on || undefined}>Copied</span>
        </span>
      )}
      after={<CopyButton size="sm" variant="ghost" className={styles.button} value={value} onCopied={celebrate} />}
    />
  );
}
