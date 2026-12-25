"use client";

import { animate, cancelFrame, frame, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./slider.module.css";

/** Half the knob, in pixels. Its middle stops this far from each end. */
const HALF = 8;
/** Steps closer together than this are too small to feel, so the knob slides freely over them. */
const FINE = 12;
/** How closely the knob follows the hand, in milliseconds. Just enough to even out pointer events. */
const EASE = 24;
/** Travelling to a click, a key press or the next step. */
const glide = { type: "spring", stiffness: 900, damping: 60 } as const;

export type SliderProps = Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "min" | "max" | "step" | "size"> & {
  label: ReactNode;
  /** Keeps the label and value for screen readers only. */
  hideLabel?: boolean;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How the value reads, for example (v) => `${v}%`. */
  format?: (value: number) => string;
  /** Colours the whole length from low to high: coral to yellow, yellow to blue, or blue to lime. */
  scale?: "warm" | "blend" | "cool";
};

export function Slider({ label, hideLabel, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, format = String, scale, id, className, onChange, onPointerDown, ...props }: SliderProps) {
  const uid = useId();
  const field = id ?? uid;
  const [own, setOwn] = useState(defaultValue ?? min);
  const now = Math.min(max, Math.max(min, value ?? own));
  const at = max > min ? (now - min) / (max - min) : 0;

  // The knob has its own position, 0 to 1. The value moves in steps, the knob does not have to.
  const still = useReducedMotion();
  // A drag moves `target` along with the hand. A jump leaves `behind` to make up, which springs to nothing.
  const target = useMotionValue(at);
  const behind = useMotionValue(0);
  const position = useTransform(() => target.get() + behind.get());
  const knobX = useTransform(position, (p) => `${p * 100}%`);
  const fillX = useTransform(position, (p) => `calc(${(p - 1) * 100}% + ${HALF}px)`);

  // On a scale the colours stay where they are, and the knob uncovers them
  const lit = useTransform(position, (p) => `inset(0 calc(${(1 - p) * 100}% - ${HALF * (1 - 2 * p)}px) 0 0)`);

  function jump(to: number) {
    const gap = target.get() + behind.get() - to;
    const velocity = behind.getVelocity();
    target.jump(to);
    if (still || Math.abs(gap) < 0.0001) return behind.jump(0);
    behind.jump(gap);
    animate(behind, 0, { ...glide, velocity });
  }

  const latest = useRef(at);
  const letGo = useRef<() => void>(undefined);
  useLayoutEffect(() => {
    latest.current = at;
    if (!letGo.current && target.get() !== at) jump(at);
  }, [at]);
  useEffect(() => () => letGo.current?.(), []);

  function handlePointerDown(event: PointerEvent<HTMLInputElement>) {
    onPointerDown?.(event);
    if (event.button !== 0 || event.currentTarget.disabled) return;
    const box = event.currentTarget.getBoundingClientRect();
    const room = box.width - HALF * 2;
    if (room / ((max - min) / step) > FINE) return; // few steps: the spring carries the knob from one to the next
    // Picked up by its edge, the knob stays where it is in the hand
    const off = event.clientX - (box.left + HALF + latest.current * room);
    const grip = Math.abs(off) <= HALF ? off : 0;
    const under = (at: { clientX: number }) => Math.min(1, Math.max(0, (at.clientX - grip - box.left - HALF) / room));
    let goal = under(event);
    const move = (at: { clientX: number }) => { goal = under(at); };
    // Once per frame, however often the pointer reports
    const track = ({ delta }: { delta: number }) => {
      const gap = goal - target.get();
      target.set(still || Math.abs(gap) < 0.0005 ? goal : target.get() + gap * (1 - Math.exp(-delta / EASE)));
    };
    const end = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      cancelFrame(track);
      letGo.current = undefined;
      jump(latest.current); // settle on the exact value
    };
    letGo.current?.();
    letGo.current = end;
    addEventListener("pointermove", move);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
    jump(goal);
    frame.update(track, true);
  }

  return (
    <div className={cx(styles.root, className)}>
      <div className={hideLabel ? styles.hidden : styles.head}>
        <label htmlFor={field}>{label}</label>
        <output htmlFor={field} className={styles.value} aria-hidden="true">{format(now)}</output>
      </div>
      <div className={styles.slider}>
        <input
          {...props}
          id={field}
          type="range"
          className={styles.input}
          min={min}
          max={max}
          step={step}
          value={now}
          aria-valuetext={format(now)}
          onPointerDown={handlePointerDown}
          onChange={(event) => {
            onChange?.(event);
            setOwn(event.target.valueAsNumber);
            onValueChange?.(event.target.valueAsNumber);
          }}
        />
        <span className={styles.track} data-scale={scale} style={scale && { "--scale": `var(--mn-scale-${scale})` } as CSSProperties} aria-hidden="true">
          {scale ? <motion.span className={styles.lit} style={{ clipPath: lit }} /> : <motion.span className={styles.fill} style={{ x: fillX }} />}
        </span>
        <span className={styles.clip} aria-hidden="true"><motion.span className={styles.rail} style={{ x: knobX }}><span className={styles.thumb} /></motion.span></span>
      </div>
    </div>
  );
}
