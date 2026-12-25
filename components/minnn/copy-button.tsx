"use client";

import { useEffect, useState } from "react";
import { Button, type ButtonProps } from "./button";
import styles from "./copy-button.module.css";

export type CopyButtonProps = Omit<ButtonProps, "value" | "loading" | "iconOnly" | "onCopy"> & {
  /** What lands on the clipboard. */
  value: string;
  /** Names the button when it has no words. */
  label?: string;
  /** Runs once it is on the clipboard. */
  onCopied?: () => void;
};

const PATHS = {
  idle: "M7.800 6h3.400A1.800 1.800 0 0 1 13 7.800v3.400a1.800 1.800 0 0 1-1.800 1.800H7.800A1.800 1.800 0 0 1 6 11.200V7.800A1.800 1.800 0 0 1 7.800 6ZM10 6V4.800A1.800 1.800 0 0 0 8.200 3H4.800A1.800 1.800 0 0 0 3 4.800v3.400A1.800 1.800 0 0 0 4.800 10H6",
  done: "m3.500 8.500 3 3 6-6.500",
  failed: "m4.500 4.500 7 7m0-7-7 7",
};
type State = keyof typeof PATHS;

/** The icon steps back and a tick draws itself in its place. The words stay, so the button never changes width. */
export function CopyButton({ value, label = "Copy", variant = "secondary", children, onClick, onCopied, ...props }: CopyButtonProps) {
  const [state, setState] = useState<State>("idle");
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state, count]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
      onCopied?.();
    } catch {
      setState("failed"); // no permission, or the page is not on https
    }
    setCount((now) => now + 1);
  }

  return (
    <>
      <Button {...props} variant={variant} iconOnly={children == null} aria-label={children == null ? label : undefined} onClick={(event) => { onClick?.(event); void copy(); }}>
        <span className={styles.icons} aria-hidden="true">
          {(Object.keys(PATHS) as State[]).map((name) => <svg key={name} className={styles[name]} data-on={state === name || undefined} viewBox="0 0 16 16"><path d={PATHS[name]} pathLength={name === "idle" ? undefined : 1} /></svg>)}
        </span>
        {children}
      </Button>
      <span className={styles.said} role="status">{state === "done" ? "Copied" : state === "failed" ? "Could not copy" : ""}</span>
    </>
  );
}
