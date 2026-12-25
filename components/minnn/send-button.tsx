"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button, type ButtonProps } from "./button";
import styles from "./send-button.module.css";

export type SendButtonProps = Omit<ButtonProps, "onClick" | "loading" | "iconOnly" | "children"> & {
  /** Return a promise. The plane flies until it ends, and a rejected one offers to try again. */
  onSend: () => Promise<unknown> | void;
  children?: ReactNode;
  /** The word once it has gone. */
  sent?: ReactNode;
  /** The word when it did not go. */
  retry?: ReactNode;
};
type State = "idle" | "sending" | "sent" | "failed";
const SAY: Record<State, string> = { idle: "", sending: "Sending", sent: "Sent", failed: "Not sent, try again" };

/** Send, and see that it went. It never changes width, so nothing beside it moves. */
export function SendButton({ onSend, children = "Send", sent = "Sent", retry = "Retry", className, ...props }: SendButtonProps) {
  const [state, setState] = useState<State>("idle");
  const here = useRef(false);
  const busy = state === "sending" || state === "sent";
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  useEffect(() => {
    if (state !== "sent") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function send() {
    if (busy) return;
    setState("sending");
    let next: State = "sent";
    try { await onSend(); } catch { next = "failed"; }
    if (here.current) setState(next);
  }

  const words = [["idle", children], ["sent", sent], ["failed", retry]] as const;
  const shown = state === "sending" ? "idle" : state;
  return (
    <>
      <Button {...props} className={cx(styles.root, className)} data-send={state} aria-disabled={busy || undefined} onClick={send}>
        <span className={styles.icon} aria-hidden="true">
          <span className={styles.plane}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="M13.3 2.7 7.2 8.8M13.3 2.7 9.7 13a.3.3 0 0 1-.6 0L7.200 8.800 3 6.900a.3.3 0 0 1 0-.6Z" /></svg></span>
          <svg className={styles.tick} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="m3.500 8.500 3 3 6-7" pathLength="1" /></svg>
        </span>
        <span className={styles.words}>{words.map(([id, word]) => <span key={id} data-on={id === shown || undefined} aria-hidden={id !== shown || undefined}>{word}</span>)}</span>
      </Button>
      <span role="status" className={styles.hidden}>{SAY[state]}</span>
    </>
  );
}
