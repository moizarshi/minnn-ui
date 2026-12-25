"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/lib/minnn/cx";
import { fade, press } from "@/lib/minnn/motion";
import styles from "./popover.module.css";

type TriggerProps = { id?: string; "aria-haspopup"?: "dialog"; "aria-expanded"?: boolean; "aria-controls"?: string; onClick?: (event: MouseEvent<HTMLElement>) => void };

export type PopoverProps = {
  /** The button that opens it. */
  trigger: ReactElement<TriggerProps>;
  /** Names the panel for screen readers. */
  label: string;
  /** Pass a function to get a way to close it. */
  children: ReactNode | ((close: () => void) => ReactNode);
  align?: "start" | "end";
  className?: string;
};

/** A small panel for a few controls. For a list of actions, use Menu. */
export function Popover({ trigger, label, children, align = "start", className }: PopoverProps) {
  const id = useId();
  const anchor = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  function close(refocus = true) {
    setOpen(false);
    if (refocus) anchor.current?.focus({ preventScroll: true });
  }
  return (
    <>
      {cloneElement(trigger, {
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        "aria-controls": open ? id : undefined,
        onClick(event) {
          trigger.props.onClick?.(event);
          anchor.current = event.currentTarget;
          if (open) close();
          else setOpen(true);
        },
      })}
      <AnimatePresence>
        {open && <Panel key="panel" {...{ id, label, align, className, close }} anchor={anchor.current!}>{typeof children === "function" ? children(() => close()) : children}</Panel>}
      </AnimatePresence>
    </>
  );
}

const GAP = 4;
const EDGE = 8;
const REACHABLE = 'a[href], button:not(:disabled):not([tabindex="-1"]), input:not(:disabled):not([type="hidden"]), select, textarea, [tabindex="0"]';

function Panel({ id, label, align, className, anchor, close, children }: { id: string; label: string; align: "start" | "end"; className?: string; anchor: HTMLElement; close: (refocus?: boolean) => void; children: ReactNode }) {
  const still = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; top: number; up: boolean }>();

  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    function put() {
      const box = anchor.getBoundingClientRect();
      const { offsetWidth: w, offsetHeight: h } = node!;
      const up = box.bottom + GAP + h > innerHeight - EDGE && box.top - GAP - h >= EDGE;
      const left = align === "end" ? box.right - w : box.left;
      setPlace({ up, top: up ? box.top - GAP - h : box.bottom + GAP, left: Math.max(EDGE, Math.min(left, innerWidth - EDGE - w)) });
    }
    put();
    (node.querySelector<HTMLElement>("[data-first]") ?? node.querySelector<HTMLElement>(REACHABLE) ?? node).focus({ preventScroll: true });
    // It follows its button, and makes room when its own size changes
    const size = new ResizeObserver(put);
    size.observe(node);
    addEventListener("scroll", put, true);
    addEventListener("resize", put);
    return () => {
      size.disconnect();
      removeEventListener("scroll", put, true);
      removeEventListener("resize", put);
    };
  }, [anchor, align]);

  useEffect(() => {
    function onPress(event: Event) {
      const at = event.target as Node;
      if (!panel.current?.contains(at) && !anchor.contains(at)) close(false);
    }
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  });

  function handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      // Tab goes round inside, since the panel sits at the end of the page
      const all = [...panel.current!.querySelectorAll<HTMLElement>(REACHABLE)];
      const [first, last] = [all[0], all[all.length - 1]];
      const at = document.activeElement;
      if (event.shiftKey ? at === first || at === panel.current : at === last || !all.length) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  }

  return createPortal(
    <motion.div
      ref={panel}
      id={id}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={cx(styles.panel, className)}
      style={{ left: place?.left, top: place?.top, transformOrigin: `${align === "end" ? "100%" : "0%"} ${place?.up ? "100%" : "0%"}` }}
      initial={{ opacity: 0, scale: still ? 1 : 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ ...press, opacity: fade }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </motion.div>,
    anchor.closest("dialog") ?? document.body,
  );
}
