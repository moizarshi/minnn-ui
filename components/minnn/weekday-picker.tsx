"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./weekday-picker.module.css";

const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const has = (days: number[], ...wanted: number[]) => days.length === wanted.length && wanted.every((day) => days.includes(day));
/** Such as "Weekdays" or "Mon, Wed and Fri". */
export function sayWeekdays(days: number[]) {
  if (!days.length) return "No days";
  if (days.length === 7) return "Every day";
  if (has(days, 1, 2, 3, 4, 5)) return "Weekdays";
  if (has(days, 6, 7)) return "Weekends";
  const names = [...days].sort((a, b) => a - b).map((day) => (days.length === 1 ? NAMES[day - 1] : NAMES[day - 1].slice(0, 3)));
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export type WeekdayPickerProps = {
  label: string;
  /** Monday is 1 and Sunday is 7. */
  value: number[];
  onValueChange: (days: number[]) => void;
  /** Which day comes first. */
  startOn?: 1 | 6 | 7;
  /** Keeps the line of words below for screen readers only. */
  hideWords?: boolean;
  disabled?: boolean;
  className?: string;
};

/** Seven days to switch on or off. Drag across to set several, and days in a row join up. */
export function WeekdayPicker({ label, value, onValueChange, startOn = 1, hideWords, disabled, className }: WeekdayPickerProps) {
  const drag = useRef<{ on: boolean; days: number[] } | null>(null);
  useEffect(() => {
    const drop = () => { drag.current = null; };
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    return () => { removeEventListener("pointerup", drop); removeEventListener("pointercancel", drop); };
  }, []);
  const week = NAMES.map((_, i) => ((startOn - 1 + i) % 7) + 1);
  const put = (days: number[], day: number, on: boolean) => (on ? [...new Set([...days, day])] : days.filter((one) => one !== day)).sort((a, b) => a - b);
  function begin(event: PointerEvent<HTMLButtonElement>, day: number) {
    if (event.button) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); // a finger would hold on to the first day
    const on = !value.includes(day), days = put(value, day, on);
    drag.current = { on, days };
    onValueChange(days);
  }
  function move(event: PointerEvent) {
    const now = drag.current, day = Number(now && (document.elementFromPoint(event.clientX, event.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-day]")?.dataset.day);
    if (!now || !day || now.days.includes(day) === now.on) return;
    now.days = put(now.days, day, now.on);
    onValueChange(now.days);
  }
  return (
    <div className={cx(styles.root, className)} role="group" aria-label={label}>
      <div className={styles.days} onPointerMove={move}>
        {week.map((day, i) => (
          // The pointer already set it on the way down, so a click only counts when it came from the keyboard
          <button key={day} type="button" data-day={day} aria-pressed={value.includes(day)} aria-label={NAMES[day - 1]} disabled={disabled} data-joins={(i < 6 && value.includes(day) && value.includes(week[i + 1])) || undefined} onPointerDown={(event) => begin(event, day)} onClick={(event) => { if (!event.detail) onValueChange(put(value, day, !value.includes(day))); }}><span>{NAMES[day - 1][0]}</span></button>
        ))}
      </div>
      <span className={hideWords ? styles.hidden : styles.words} role="status">{sayWeekdays(value)}</span>
    </div>
  );
}
