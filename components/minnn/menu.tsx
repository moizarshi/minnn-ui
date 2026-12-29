"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type CSSProperties, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { fade, press } from "@/lib/minnn/motion";
import styles from "./menu.module.css";

export type MenuItem = {
  label: string;
  onSelect?: () => void;
  icon?: ReactNode;
  /** Shown at the end of the row. It does not listen for the keys. */
  shortcut?: string;
  /** For a choice: the one that is on has a tick at the end. */
  checked?: boolean;
  /** How the label itself looks, for a list of fonts or text styles. */
  look?: CSSProperties;
  /** For anything that removes something. */
  danger?: boolean;
  disabled?: boolean;
};

type TriggerProps = {
  id?: string;
  "aria-haspopup"?: "menu";
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
};

export type MenuProps = {
  /** null draws a line between groups. */
  items: (MenuItem | null)[];
  /** Which edge of the button the menu lines up with. */
  align?: "start" | "end";
  /** The button that opens it. */
  children: ReactElement<TriggerProps>;
};

/** Actions for one thing: rename, duplicate, delete. To pick a value, use Select. */
export function Menu({ items, align = "start", children }: MenuProps) {
  const uid = useId();
  const id = children.props.id ?? uid;
  const anchor = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [first, setFirst] = useState(-1);

  function show(target: HTMLElement, at: number) {
    anchor.current = target;
    setFirst(at);
    setOpen(true);
  }
  function close(refocus = true) {
    setOpen(false);
    if (refocus) anchor.current?.focus({ preventScroll: true });
  }

  return (
    <>
      {cloneElement(children, {
        id,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": open ? `${uid}-menu` : undefined,
        onClick(event) {
          children.props.onClick?.(event);
          if (open) close();
          else show(event.currentTarget, event.detail === 0 ? 0 : -1); // from the keyboard, start on the first row
        },
        onKeyDown(event) {
          children.props.onKeyDown?.(event);
          if (open || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          show(event.currentTarget, event.key === "ArrowDown" ? 0 : items.length - 1);
        },
      })}
      <AnimatePresence>
        {open && <MenuList key="menu" {...{ items, align, first, close }} id={`${uid}-menu`} labelledBy={id} anchor={anchor.current!} />}
      </AnimatePresence>
    </>
  );
}

const GAP = 4;
const EDGE = 8;

type ListProps = Pick<MenuProps, "items"> & { align: "start" | "end"; id: string; labelledBy: string; anchor: HTMLElement; first: number; close: (refocus?: boolean) => void; /** Opens at this point of the window instead of under the button. */ at?: { x: number; y: number } };

/** The open list on its own. Menu and ContextMenu both use it. */
export function MenuList({ items, align, id, labelledBy, anchor, first, close, at }: ListProps) {
  const still = useReducedMotion();
  const list = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const typed = useRef({ text: "", at: 0 });
  const [active, setActive] = useState(() => reach(first, first > 0 ? -1 : 1));
  const [mark, setMark] = useState<{ y: number; height: number }>();
  const [place, setPlace] = useState<{ left: number; top: number; up: boolean }>();

  /** The next row that can be used, starting at `from` and moving by `way`. */
  function reach(from: number, way: 1 | -1) {
    for (let i = from; i >= 0 && i < items.length; i += way) if (items[i] && !items[i]!.disabled) return i;
    return -1;
  }

  useLayoutEffect(() => {
    const node = list.current;
    if (!node) return;
    const box = at ? new DOMRect(at.x, at.y, 0, 0) : anchor.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = node;
    const up = box.bottom + GAP + h > innerHeight - EDGE && box.top - GAP - h >= EDGE;
    const left = align === "end" ? box.right - w : box.left;
    setPlace({ up, top: up ? box.top - GAP - h : box.bottom + GAP, left: Math.max(EDGE, Math.min(left, innerWidth - EDGE - w)) });
    node.focus({ preventScroll: true });
  }, [anchor, align]);

  useLayoutEffect(() => {
    const row = rows.current[active];
    setMark(row ? { y: row.offsetTop, height: row.offsetHeight } : undefined);
    row?.scrollIntoView({ block: "nearest" });
  }, [active]);

  useEffect(() => {
    const away = () => close(false);
    const onPress = (event: Event) => {
      const pressed = event.target as Node;
      if (!list.current?.contains(pressed) && (at || !anchor.contains(pressed))) away();
    };
    const onScroll = (event: Event) => { if (event.target !== list.current) away(); };
    addEventListener("pointerdown", onPress, true);
    addEventListener("scroll", onScroll, true);
    addEventListener("resize", away);
    return () => {
      removeEventListener("pointerdown", onPress, true);
      removeEventListener("scroll", onScroll, true);
      removeEventListener("resize", away);
    };
  });

  function choose(index: number) {
    const item = items[index];
    if (!item || item.disabled) return;
    close();
    item.onSelect?.();
  }
  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (key === "Tab") return close();
    const top = reach(0, 1);
    const bottom = reach(items.length - 1, -1);
    // Past either end it comes round again
    if (key === "ArrowDown") setActive(reach(active + 1, 1) === -1 ? top : reach(active + 1, 1));
    else if (key === "ArrowUp") setActive(active < 0 || reach(active - 1, -1) === -1 ? bottom : reach(active - 1, -1));
    else if (key === "Home") setActive(top);
    else if (key === "End") setActive(bottom);
    else if (key === "Enter" || key === " ") choose(active);
    else if (key === "Escape") {
      event.stopPropagation();
      close();
    } else if (key.length === 1) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + key.toLowerCase(), at: now };
      const found = items.findIndex((item) => item && !item.disabled && item.label.toLowerCase().startsWith(typed.current.text));
      if (found >= 0) setActive(found);
    } else return;
    event.preventDefault();
  }

  return createPortal(
    <motion.div
      ref={list}
      id={id}
      role="menu"
      tabIndex={-1}
      aria-labelledby={labelledBy}
      aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
      className={styles.list}
      style={{ left: place?.left, top: place?.top, transformOrigin: `${align === "end" ? "100%" : "0%"} ${place?.up ? "100%" : "0%"}` }}
      initial={{ opacity: 0, scale: still ? 1 : 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ ...press, opacity: fade }}
      onKeyDown={handleKeyDown}
      onPointerLeave={() => setActive(-1)}
    >
      {mark && <motion.span className={styles.mark} data-danger={items[active]?.danger || undefined} initial={false} animate={mark} transition={still ? { duration: 0 } : press} aria-hidden="true" />}
      {items.map((item, i) => item ? (
        <div
          key={i}
          ref={(node) => { rows.current[i] = node; }}
          id={`${id}-${i}`}
          role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
          aria-checked={item.checked}
          aria-disabled={item.disabled || undefined}
          className={styles.item}
          data-danger={item.danger || undefined}
          onPointerMove={() => { const to = item.disabled ? -1 : i; if (to !== active) setActive(to); }}
          onClick={() => choose(i)}
        >
          {item.icon && <span className={styles.icon}>{item.icon}</span>}
          <span className={styles.label} style={item.look}>{item.label}</span>
          {item.shortcut && <span className={styles.shortcut}>{item.shortcut}</span>}
          {item.checked !== undefined && <svg className={styles.tick} viewBox="0 0 16 16" aria-hidden="true"><path d="m3.500 8.500 3 3 6-7" /></svg>}
        </div>
      ) : <div key={i} role="separator" className={styles.line} />)}
    </motion.div>,
    anchor.closest("dialog") ?? document.body,
  );
}
