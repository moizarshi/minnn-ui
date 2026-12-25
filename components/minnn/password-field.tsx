"use client";

import { useState } from "react";
import { FieldButton, TextField, type TextFieldProps } from "./text-field";
import styles from "./password-field.module.css";

export type PasswordFieldProps = Omit<TextFieldProps, "type" | "after">;

/** Set autoComplete to "new-password" when someone is choosing one, so password managers offer to make it. */
export function PasswordField({ autoComplete = "current-password", disabled, ...props }: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      autoCapitalize="none"
      spellCheck={false}
      {...props}
      disabled={disabled}
      autoComplete={autoComplete}
      type={shown ? "text" : "password"}
      after={
        <FieldButton
          aria-label={shown ? "Hide password" : "Show password"}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()} // keeps the cursor where it was
          onClick={() => setShown(!shown)}
        >
          <svg className={styles.eye} data-shown={shown || undefined} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" />
            <circle cx="8" cy="8" r="2" />
            <path className={styles.slash} pathLength="1" d="m3 13 10-10" />
          </svg>
        </FieldButton>
      }
    />
  );
}
