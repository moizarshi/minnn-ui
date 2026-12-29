"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/lib/minnn/cx";
import { fade, press } from "@/lib/minnn/motion";
import { Field, describe, type FieldProps } from "./text-field";
import styles from "./select.module.css";

export type SelectOption = {
  value: string;
  label: string;
  /** A second, quieter line. */
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SelectProps = FieldProps & {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** The field name when used in a form. */
  name?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  id?: string;
  className?: string;
};

export function Select({ options, value, defaultValue, onValueChange, placeholder = "Choose one", name, disabled, size = "md", id, label, hideLabel, description, error, className }: SelectProps) {
  const uid = useId();
  const field = id ?? uid;
  const trigger = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [own, setOwn] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const picked = options.findIndex((option) => option.value === (value ?? own));
  const current = options[picked];

  /** The next option that can be picked, starting at `from` and moving by `way`. */
  function reach(from: number, way: 1 | -1) {
    for (let i = from; i >= 0 && i < options.length; i += way) if (!options[i].disabled) return i;
    return -1;
  }
  function show() {
    setActive(picked >= 0 ? picked : reach(0, 1));
    setOpen(true);
  }
  function pick(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    setOpen(false);
    if (index === picked) return;
    setOwn(option.value);
    onValueChange?.(option.value);
  }
  /** Typing "ge" jumps to Germany. The same letter again moves to the next match. */
  function find(key: string) {
    const now = Date.now();
    const text = now - typed.current.at < 600 ? typed.current.text + key : key;
    typed.current = { text, at: now };
    const same = [...text].every((letter) => letter === text[0]);
    const query = (same ? text[0] : text).toLowerCase();
    const start = active + (same ? 1 : 0);
    for (let step = 0; step < options.length; step++) {
      const i = (Math.max(0, start) + step) % options.length;
      if (!options[i].disabled && options[i].label.toLowerCase().startsWith(query)) return setActive(i);
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        show();
      }
      return;
    }
    if (key === "Tab") return setOpen(false);
    const next = { ArrowDown: reach(active + 1, 1), ArrowUp: reach(active - 1, -1), Home: reach(0, 1), End: reach(options.length - 1, -1) }[key];
    if (next !== undefined) {
      if (next >= 0) setActive(next);
    } else if (key === "Enter" || (key === " " && Date.now() - typed.current.at > 600)) {
      pick(active);
    } else if (key === "Escape") {
      event.stopPropagation();
      setOpen(false);
    } else if (key.length === 1) {
      find(key);
    } else return;
    event.preventDefault();
  }

  return (
    <Field {...{ label, hideLabel, description, error, className }} id={field}>
      <button
        {...describe(field, { description, error })}
        ref={trigger}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${field}-list` : undefined}
        aria-activedescendant={open && active >= 0 ? `${field}-${active}` : undefined}
        disabled={disabled}
        className={cx(styles.trigger, styles[size])}
        onClick={() => {
          trigger.current?.focus(); // Safari does not focus a pressed button
          if (open) setOpen(false);
          else show();
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setOpen(false)}
      >
        {current?.icon && <span className={styles.icon}>{current.icon}</span>}
        <span className={cx(styles.value, !current && styles.placeholder)}>{current?.label ?? placeholder}</span>
        <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5" /></svg>
      </button>
      {name && <input type="hidden" name={name} value={current?.value ?? ""} disabled={disabled} />}
      <AnimatePresence>
        {open && <OptionList key="list" {...{ field, trigger, options, picked, active, setActive, pick }} close={() => setOpen(false)} />}
      </AnimatePresence>
    </Field>
  );
}

type ListProps = {
  field: string;
  /** What the list opens under. */
  trigger: RefObject<HTMLElement | null>;
  options: SelectOption[];
  picked: number;
  active: number;
  setActive: (index: number) => void;
  pick: (index: number) => void;
  close: () => void;
  /** Shown when there are no options. */
  empty?: ReactNode;
  /** What has been typed so far. Those letters stand out, and the list resizes smoothly. */
  wanted?: string;
};

const GAP = 4;
const EDGE = 8;
const TALLEST = 288;
/** A small trigger still gets a list with room for its words. */
const WIDEST = 280;

/** The list itself, for other fields that choose from one. */
/** The letters typed so far stand out from the rest of the name. */
function Typed({ text, wanted }: { text: string; wanted?: string }) {
  if (!wanted) return text;
  const at = text.toLowerCase().search(new RegExp(`(^|\\s)${wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  if (at < 0) return text;
  const from = at + (/\s/.test(text[at]) ? 1 : 0);
  return <span className={styles.rest}>{text.slice(0, from)}<b className={styles.typed}>{text.slice(from, from + wanted.length)}</b>{text.slice(from + wanted.length)}</span>;
}

export function OptionList({ field, trigger, options, picked, active, setActive, pick, close, empty, wanted }: ListProps) {
  const still = useReducedMotion();
  const list = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const [place, setPlace] = useState<{ left: number; width: number; maxHeight: number; top?: number; bottom?: number; end: boolean }>();
  const [mark, setMark] = useState<{ y: number; height: number }>();
  const [tall, setTall] = useState<number>();

  // Under the trigger, or above it when there is more room there.
  useLayoutEffect(() => {
    if (!trigger.current || !list.current) return;
    const box = trigger.current.getBoundingClientRect();
    const below = innerHeight - box.bottom - GAP - EDGE;
    const above = box.top - GAP - EDGE;
    const wanted = Math.min(TALLEST, list.current.scrollHeight);
    const up = below < wanted && above > below;
    const width = Math.max(box.width, Math.min(list.current.offsetWidth + 1, WIDEST, innerWidth - EDGE * 2)); // offsetWidth rounds down, which would wrap the longest line
    const end = width > box.width && box.left + box.width / 2 > innerWidth / 2; // grows towards the middle of the page
    setPlace({
      left: Math.max(EDGE, Math.min(end ? box.right - width : box.left, innerWidth - EDGE - width)),
      width,
      end,
      maxHeight: Math.min(TALLEST, up ? above : below),
      ...(up ? { bottom: innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
    });
  }, [trigger]);

  // While typing narrows the list, its edge follows in one smooth move
  useLayoutEffect(() => {
    const last = rows.current[options.length - 1];
    if (wanted !== undefined && last) setTall(last.offsetTop + last.offsetHeight + GAP);
  }, [wanted, place, options.length]);

  // One highlight that travels to the active row
  useLayoutEffect(() => {
    const row = rows.current[active];
    if (!row) return setMark(undefined);
    setMark({ y: row.offsetTop, height: row.offsetHeight });
    const box = list.current;
    if (!box) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - GAP;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight + GAP - box.clientHeight;
  }, [active, place, options.length]);

  useEffect(() => {
    const onScroll = (event: Event) => { if (event.target !== list.current) close(); };
    const onPress = (event: Event) => {
      const at = event.target as Node;
      if (!list.current?.contains(at) && !trigger.current?.contains(at)) close();
    };
    addEventListener("pointerdown", onPress, true);
    addEventListener("scroll", onScroll, true);
    addEventListener("resize", close);
    return () => {
      removeEventListener("pointerdown", onPress, true);
      removeEventListener("scroll", onScroll, true);
      removeEventListener("resize", close);
    };
  });

  return createPortal(
    <motion.div
      ref={list}
      id={`${field}-list`}
      role="listbox"
      aria-labelledby={field}
      className={styles.list}
      style={{ left: place?.left, top: place?.top, bottom: place?.bottom, maxHeight: place?.maxHeight, width: place?.width ?? "max-content", transformOrigin: `${!place || place.width === trigger.current?.offsetWidth ? "50%" : place.end ? "100%" : "0%"} ${place?.bottom === undefined ? "0%" : "100%"}` }}
      initial={{ opacity: 0, scale: still ? 1 : 0.97 }}
      animate={{ opacity: 1, scale: 1, ...(tall && { height: tall }) }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ ...press, opacity: fade, height: still ? { duration: 0 } : press }}
      onMouseDown={(event) => event.preventDefault()} // focus stays on the trigger
    >
      {mark && <motion.span className={styles.mark} initial={false} animate={mark} transition={still ? { duration: 0 } : press} aria-hidden="true" />}
      {options.map((option, i) => (
        <div
          key={option.value}
          ref={(node) => { rows.current[i] = node; }}
          id={`${field}-${i}`}
          role="option"
          aria-selected={i === picked}
          aria-disabled={option.disabled || undefined}
          className={styles.option}
          onPointerMove={() => { if (!option.disabled && i !== active) setActive(i); }}
          onClick={() => pick(i)}
        >
          {option.icon && <span className={styles.icon}>{option.icon}</span>}
          <span className={styles.words}>
            <span><Typed text={option.label} wanted={wanted} /></span>
            {option.description && <span className={styles.description}>{option.description}</span>}
          </span>
          {i === picked && <svg className={styles.check} viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" /></svg>}
        </div>
      ))}
      {!options.length && <div className={styles.empty} role="status">{empty}</div>}
    </motion.div>,
    trigger.current?.closest("dialog") ?? document.body,
  );
}
