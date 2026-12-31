"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { cloneElement, createContext, use, useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { fade, glide, press } from "@/lib/minnn/motion";
import styles from "./tooltip.module.css";

const GAP = 8;
const EDGE = 8;
/** After a tooltip closes, the next opens at once for this long. */
const WARM_FOR = 400;
/** Long enough to cross the space between two buttons, or to move onto the tooltip itself. */
const LINGER = 80;
let lastClosed = 0;

type Side = "top" | "bottom" | "right";
type Tip = { id: string; anchor: HTMLElement; text: ReactNode; shortcut?: string; side: Side };
type Group = { tip: Tip | null; side: Side; show: (tip: Tip, now?: boolean) => void; hide: () => void; update: (tip: Partial<Tip> & { id: string }) => void };
const GroupContext = createContext<Group | null>(null);

export type TooltipGroupProps = {
  side?: Side;
  /** Wait before the first one opens on hover, in milliseconds. */
  delay?: number;
  children: ReactNode;
};

/** Buttons inside share one tooltip, which glides between them. Wrap a toolbar in it. */
export function TooltipGroup({ side = "bottom", delay = 400, children }: TooltipGroupProps) {
  const [tip, setTip] = useState<Tip | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const open = tip !== null;

  function close() {
    clearTimeout(timer.current);
    lastClosed = Date.now();
    setTip(null);
  }
  function show(next: Tip, now = false) {
    clearTimeout(timer.current);
    if (now || open || Date.now() - lastClosed < WARM_FOR) setTip(next);
    else timer.current = setTimeout(() => setTip(next), delay);
  }
  function hide() {
    clearTimeout(timer.current);
    if (open) timer.current = setTimeout(close, LINGER);
  }
  function update(next: Partial<Tip> & { id: string }) {
    setTip((was) => (was?.id === next.id ? { ...was, ...next } : was));
  }

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    addEventListener("scroll", close, true);
    addEventListener("resize", close);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("scroll", close, true);
      removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <GroupContext value={{ tip, side, show, hide, update }}>
      {children}
      <AnimatePresence>
        {tip && <Bubble key="bubble" tip={tip} onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={hide} />}
      </AnimatePresence>
    </GroupContext>
  );
}

type TriggerProps = {
  "aria-describedby"?: string;
  onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
};

export type TooltipProps = {
  /** A few words. Anything people must read belongs on the page instead. */
  text: ReactNode;
  /** A key or two shown in a chip, for example "⌘B". */
  shortcut?: string;
  side?: Side;
  /** Keeps it from opening, for when the words are already in view. */
  disabled?: boolean;
  /** Only for a tooltip on its own. In a group, set it on the group. */
  delay?: number;
  /** One element that can take focus, such as a button. */
  children: ReactElement<TriggerProps>;
};

export function Tooltip({ delay, ...props }: TooltipProps) {
  if (use(GroupContext)) return <Trigger {...props} />;
  return <TooltipGroup side={props.side} delay={delay}><Trigger {...props} /></TooltipGroup>;
}

function Trigger({ text, shortcut, side, disabled, children }: Omit<TooltipProps, "delay">) {
  const id = useId();
  const group = use(GroupContext)!;
  const active = group.tip?.id === id;
  const own = children.props;
  const tipFor = (anchor: HTMLElement): Tip => ({ id, anchor, text, shortcut, side: side ?? group.side });

  // Words that change while it is open, such as "Copy" to "Copied", change in place
  useEffect(() => {
    if (active) group.update({ id, text, shortcut });
  }, [text, shortcut]);

  // Closes too when it stops being needed, such as after a press that shows the same words
  useEffect(() => { if (disabled && active) group.hide(); }, [disabled, active]);

  return cloneElement(children, {
    "aria-describedby": active ? [own["aria-describedby"], id].filter(Boolean).join(" ") : own["aria-describedby"],
    onPointerEnter(event) {
      own.onPointerEnter?.(event);
      if (!disabled && event.pointerType !== "touch") group.show(tipFor(event.currentTarget));
    },
    onPointerLeave(event) {
      own.onPointerLeave?.(event);
      group.hide();
    },
    onFocus(event) {
      own.onFocus?.(event);
      if (!disabled && event.currentTarget.matches(":focus-visible")) group.show(tipFor(event.currentTarget), true);
    },
    onBlur(event) {
      own.onBlur?.(event);
      group.hide();
    },
  });
}

/** The one bubble. It springs to each new trigger, and its size follows the words inside. */
function Bubble({ tip, ...events }: { tip: Tip; onPointerEnter: () => void; onPointerLeave: () => void }) {
  const still = useReducedMotion();
  const placed = useRef(false);
  const [side, setSide] = useState(tip.side);
  const [size, setSize] = useState<{ w: number; h: number }>();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const pointer = useMotionValue(0);

  // Centred on the trigger, flipped when there is no room, and kept inside the window.
  // Runs once the words have been measured, by which time the bubble is ready to take a size.
  useLayoutEffect(() => {
    if (!size) return;
    const { w, h } = size;
    const box = tip.anchor.getBoundingClientRect();
    if (tip.side === "right") {
      setSide("right");
      return go([[x, box.right + GAP], [y, box.top + box.height / 2 - h / 2], [width, w], [height, h]]);
    }
    const above = box.top - GAP - h;
    const below = box.bottom + GAP;
    const top = tip.side === "top" ? above >= EDGE || below + h > innerHeight - EDGE : below + h > innerHeight - EDGE && above >= EDGE;
    const middle = box.left + box.width / 2;
    const left = Math.max(EDGE, Math.min(middle - w / 2, innerWidth - EDGE - w));
    setSide(top ? "top" : "bottom");
    go([[x, left], [y, top ? above : below], [width, w], [height, h], [pointer, Math.max(12, Math.min(middle - left, w - 12))]]);

    function go(targets: [MotionValue<number>, number][]) {
      for (const [value, to] of targets) {
        if (placed.current && !still) animate(value, to, glide);
        else value.jump(to);
      }
      placed.current = true;
    }
  }, [size]);

  return createPortal(
    <motion.div className={styles.place} style={{ x, y }} {...events}>
      <motion.div
        className={styles.bubble}
        style={{ width, height, transformOrigin: { top: "50% 100%", bottom: "50% 0%", right: "0% 50%" }[side] }}
        initial={{ opacity: 0, scale: still ? 1 : 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: still ? 1 : 0.97, transition: { duration: 0.1 } }}
        transition={{ ...press, opacity: fade }}
      >
        <motion.svg className={styles.pointer} data-side={side} style={{ x: pointer }} viewBox="0 0 12 6" aria-hidden="true">
          <path d="M0 6V5C3 5 4.4 1 6 1s3 4 6 4v1Z" />
          <path className={styles.rim} d="M0 5C3 5 4.4 1 6 1s3 4 6 4" />
        </motion.svg>
        <div className={styles.clip}>
          <AnimatePresence initial={false}>
            <Words key={typeof tip.text === "string" ? tip.id + tip.text : tip.id} tip={tip} still={Boolean(still)} onSize={setSize} />
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>,
    tip?.anchor.closest("dialog") ?? document.body,
  );
}

function Words({ tip, still, onSize }: { tip: Tip; still: boolean; onSize: (size: { w: number; h: number }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ref.current) onSize({ w: ref.current.offsetWidth, h: ref.current.offsetHeight });
  }, [tip]); // on every visit: words still fading out are reused when you come straight back
  return (
    <motion.div
      ref={ref}
      id={tip.id}
      role="tooltip"
      className={styles.words}
      data-key={tip.shortcut ? true : undefined}
      style={{ translateX: "-50%", translateY: "-50%" }}
      initial={{ opacity: 0, filter: still ? "blur(0px)" : "blur(3px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, filter: still ? "blur(0px)" : "blur(3px)" }}
      transition={{ duration: 0.18, ease: "easeOut" }}
    >
      <span>{tip.text}</span>
      {tip.shortcut && <kbd className={styles.key}>{tip.shortcut}</kbd>}
    </motion.div>
  );
}
