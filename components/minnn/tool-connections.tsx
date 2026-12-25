"use client";

import type { ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button } from "./button";
import styles from "./tool-connections.module.css";

export type ToolConnection = {
  id: string;
  name: string;
  icon?: ReactNode;
  /** "expired" means the sign-in ran out. "failed" means it cannot be reached. */
  state: "off" | "connecting" | "on" | "expired" | "failed";
  /** What it gives the agent, or what is wrong. */
  note?: string;
};
export type ToolConnectionsProps = {
  connections: ToolConnection[];
  onConnect: (id: string) => void;
  onDisconnect?: (id: string) => void;
  className?: string;
};

const ACTIONS = { off: "Connect", connecting: "Connect", expired: "Sign in again", failed: "Try again" };

/** The apps an agent gets its tools from, and which of them need you. */
export function ToolConnections({ connections, onConnect, onDisconnect, className }: ToolConnectionsProps) {
  return (
    <ul className={cx(styles.root, className)}>
      {connections.map(({ id, name, icon, state, note }) => (
        <li key={id} className={styles.row} data-state={state}>
          {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
          <span className={styles.words}><span className={styles.name}>{name}</span>{note && <span className={styles.note}>{note}</span>}</span>
          {/* Both ends share one space, so a row keeps its shape whatever happens */}
          <span className={styles.end}>
            <span className={styles.part} data-shown={state !== "on" || undefined} inert={state === "on"}>
              <Button size="sm" variant="secondary" loading={state === "connecting"} aria-label={state === "on" ? undefined : `${ACTIONS[state]}: ${name}`} onClick={() => onConnect(id)}>{state === "on" ? "Connect" : ACTIONS[state]}</Button>
            </span>
            <span className={cx(styles.part, onDisconnect && styles.swap)} data-shown={state === "on" || undefined} inert={state !== "on"}>
              <span className={styles.on}><svg viewBox="0 0 16 16" aria-hidden="true">{state === "on" && <path d="m3.500 8.500 3 3 6-6.500" pathLength="1" />}</svg>Connected</span>
              {onDisconnect && <span className={styles.off}><Button size="sm" variant="ghost" aria-label={`Disconnect ${name}`} onClick={() => onDisconnect(id)}>Disconnect</Button></span>}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
