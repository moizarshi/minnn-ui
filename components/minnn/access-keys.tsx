"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./access-keys.module.css";
import { Button } from "./button";
import { CopyButton } from "./copy-button";

export type AccessKey = {
  id: string;
  name: string;
  icon?: ReactNode;
  /** The last few characters, enough to tell keys apart. */
  end: string;
  /** Such as "Used 2 min ago". */
  note: string;
  /** The whole key, only right after it is made. It is shown once. */
  secret?: string;
};
export type AccessKeysProps = {
  keys: AccessKey[];
  /** Makes a new key in its place. The old one stops working. */
  onReplace: (id: string) => void;
  onRemove: (id: string) => void;
  /** The new key has been put somewhere safe, so hide it. */
  onSeen: (id: string) => void;
  className?: string;
};

/** Keys other programs use to get in. A new one is shown in full once. */
export function AccessKeys({ keys, onReplace, onRemove, onSeen, className }: AccessKeysProps) {
  const [asking, setAsking] = useState<{ id: string; what: "replace" | "remove" }>();
  const root = useRef<HTMLUListElement>(null);
  const back = useRef("");
  // The question takes the focus, and Escape gives it back
  useEffect(() => {
    const find = (what: string) => root.current?.querySelector<HTMLElement>(what);
    if (asking) find("[data-asking] [data-keep]")?.focus();
    else if (back.current) find(`[data-key="${CSS.escape(back.current)}"] [data-first]`)?.focus();
    back.current = "";
  }, [asking]);
  function stop(id: string) {
    back.current = id;
    setAsking(undefined);
  }
  return (
    <ul ref={root} className={cx(styles.root, className)}>
      {keys.map(({ id, name, icon, end, note, secret }) => {
        const ask = asking?.id === id ? asking.what : undefined;
        const mode = ask ? "ask" : secret ? "new" : "rest";
        return (
          <li key={id} className={styles.row} data-key={id} data-new={secret ? "" : undefined} data-asking={ask} onKeyDown={(event) => { if (event.key === "Escape" && ask) { event.stopPropagation(); stop(id); } }}>
            {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
            <span className={styles.words}>
              <span className={styles.name}>{name}</span>
              <span className={styles.note} aria-live="polite">{ask ? (ask === "remove" ? "It stops working" : "The old one stops") : secret ? <span key={secret} className={styles.secret}>{secret}</span> : <><span aria-hidden="true">{"\u2022\u2022\u2022\u2022 "}</span><span className={styles.last}>{end}</span>{`, ${note[0].toLowerCase()}${note.slice(1)}`}</>}</span>
            </span>
            <span className={styles.end}>
              <span className={styles.part} data-shown={mode === "rest" || undefined} inert={mode !== "rest"}>
                <Button data-first="" size="sm" variant="ghost" iconOnly aria-label={`Replace ${name}`} onClick={() => setAsking({ id, what: "replace" })}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 0 1-9 3M3 8a5 5 0 0 1 9-3M12.500 2.500V5H10M3.500 13.500V11H6" /></svg></Button>
                <Button size="sm" variant="ghost" iconOnly className={styles.remove} aria-label={`Remove ${name}`} onClick={() => setAsking({ id, what: "remove" })}><svg className={styles.bin} viewBox="0 0 20 20" aria-hidden="true"><path className={styles.lid} d="M4 6h12M7.750 6V4.750A1.250 1.250 0 0 1 9 3.500h2a1.250 1.250 0 0 1 1.250 1.250V6" /><path d="m5.500 6 .620 8.650A2 2 0 0 0 8.120 16.500h3.760a2 2 0 0 0 2-1.850L14.500 6M8.500 9.250v4M11.500 9.250v4" /></svg></Button>
              </span>
              <span className={styles.part} data-shown={mode === "new" || undefined} inert={mode !== "new"}>
                <CopyButton size="sm" variant="ghost" value={secret ?? ""} label={`Copy ${name}`} />
                <Button size="sm" variant="secondary" onClick={() => onSeen(id)}>Saved it</Button>
              </span>
              <span className={styles.part} data-shown={mode === "ask" || undefined} inert={mode !== "ask"}>
                <Button data-keep="" size="sm" variant="ghost" onClick={() => stop(id)}>Keep</Button>
                <Button size="sm" variant={ask === "replace" ? "secondary" : "danger"} onClick={() => { setAsking(undefined); (ask === "replace" ? onReplace : onRemove)(id); }}>{ask === "replace" ? "Replace" : "Remove"}</Button>
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
