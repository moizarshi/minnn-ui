"use client";

import { useState } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button } from "./button";
import { CopyButton } from "./copy-button";
import styles from "./recovery-codes.module.css";

export type RecoveryCodesProps = {
  label: string;
  codes: { code: string; used?: boolean }[];
  /** Makes new ones. The old ones should stop working. */
  onRenew: () => void;
  /** Saves them as a file. */
  onSave?: (text: string) => void;
  className?: string;
};

/** One-time codes for the day a phone is lost. They stay covered until someone asks. */
export function RecoveryCodes({ label, codes, onRenew, onSave, className }: RecoveryCodesProps) {
  const [shown, setShown] = useState(false), [sure, setSure] = useState(false), left = codes.filter((one) => !one.used), text = left.map((one) => one.code).join("\n");
  return (
    <section aria-label={label} className={cx(styles.root, className)}>
      <div className={styles.top}><div className={styles.head}><span className={styles.label}>{label}</span><span className={styles.figure}>{left.length} of {codes.length}</span><span data-low={left.length < 3 || undefined}>{left.length < 3 ? "left, make new ones soon" : "left to use"}</span></div><Button size="sm" variant="secondary" className={styles.show} aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</Button></div>
      <ol className={styles.codes} data-shown={shown || undefined}>{codes.map((one, i) => <li key={one.code} data-used={one.used || undefined}><span className={styles.n}>{i + 1}</span><span className={styles.code} aria-hidden={!shown} style={{ transitionDelay: `${i * 20}ms` }}>{shown ? one.code : one.code.replace(/[^-\s]/g, "8")}</span>{one.used && <span className={styles.used}>Used</span>}</li>)}</ol>
      <p>Each one works once. Keep them somewhere that is not your phone.</p>
      <div className={styles.acts}><Button size="sm" variant={sure ? "danger" : "ghost"} className={styles.new} onBlur={() => setSure(false)} onClick={() => { if (!sure) return setSure(true); setSure(false); onRenew(); }}>{sure ? "The old ones stop, sure?" : "Make new ones"}</Button><span>{onSave && <Button size="sm" variant="secondary" onClick={() => onSave(text)}>Save</Button>}<CopyButton size="sm" value={text}>Copy</CopyButton></span></div>
    </section>
  );
}
