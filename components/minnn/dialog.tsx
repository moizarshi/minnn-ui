"use client";

import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button } from "./button";
import styles from "./dialog.module.css";

export type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** The buttons at the bottom, the main one last. */
  actions?: ReactNode;
  className?: string;
};

/** Opens and closes a <dialog>. Escape or a press outside closes it. A quiet one leaves the page behind usable, so only Escape does. */
export function useModal(open: boolean, onOpenChange: (open: boolean) => void, quiet = false) {
  const node = useRef<HTMLDialogElement>(null);
  const pressed = useRef(false);

  useEffect(() => {
    const dialog = node.current;
    if (!dialog) return;
    if (open && !dialog.open) { if (quiet) dialog.show(); else dialog.showModal(); }
    else if (!open && dialog.open) dialog.close();
  }, [open, quiet]);

  return {
    ref: node,
    onCancel(event: SyntheticEvent) { if (event.target === node.current) { event.preventDefault(); onOpenChange(false); } },
    onClose(event: SyntheticEvent) { if (event.target === node.current && open) onOpenChange(false); },
    // Only a press that starts and ends outside closes it, so selecting text past the edge does not
    onPointerDown(event: SyntheticEvent) { pressed.current = event.target === node.current; },
    onClick(event: SyntheticEvent) { if (pressed.current && event.target === node.current) onOpenChange(false); },
  };
}

/** Built on the browser's own dialog, which keeps focus inside and the page behind out of reach. */
export function Dialog({ open, onOpenChange, title, description, children, actions, className }: DialogProps) {
  const id = useId();
  const modal = useModal(open, onOpenChange);

  return (
    <dialog
      {...modal}
      className={cx(styles.dialog, className)}
      aria-labelledby={`${id}-title`}
      aria-describedby={description != null ? `${id}-text` : undefined}
    >
      <div className={styles.inside}>
        <header className={styles.head}>
          <h2 id={`${id}-title`} className={styles.title}>{title}</h2>
          <Button size="sm" variant="ghost" iconOnly aria-label="Close" className={styles.close} onClick={() => onOpenChange(false)}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true"><path d="m4.500 4.500 7 7m0-7-7 7" /></svg>
          </Button>
        </header>
        {description != null && <p id={`${id}-text`} className={styles.text}>{description}</p>}
        {children != null && <div className={styles.body}>{children}</div>}
        {actions != null && <footer className={styles.actions}>{actions}</footer>}
      </div>
    </dialog>
  );
}
