"use client";

import { Children, useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { cx } from "@/lib/minnn/cx";
import { drawSphere, toneOf } from "./avatar-sphere";
import styles from "./avatar.module.css";

/** The same name always gives the same sphere, on every page and device. */
function hashOf(name: string) {
  let hash = 0x811c9dc5;
  for (const letter of name.trim().toLowerCase()) hash = Math.imul(hash ^ letter.codePointAt(0)!, 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  return (hash ^ (hash >>> 13)) >>> 0;
}

type Size = "xs" | "sm" | "md" | "lg" | "xl";
const PIXELS = { xs: 20, sm: 24, md: 32, lg: 40, xl: 64 };

export type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  /** Read out, and what the colours come from. */
  name: string;
  /** The sphere shows until it loads, and stays if it never does. */
  src?: string;
  size?: Size;
};

export function Avatar({ name, src, size = "md", className, style, ...props }: AvatarProps) {
  const [loaded, setLoaded] = useState<string>();
  const hash = hashOf(name);
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 && size !== "xs" ? words.at(-1) : ""].map((word) => [...(word ?? "")][0] ?? "").join("").toUpperCase();
  return (
    <span role="img" aria-label={name} {...props} className={cx(styles.avatar, styles.person, styles[size], className)} style={{ "--hue": toneOf(hash) * 30, ...style } as CSSProperties}>
      <span aria-hidden="true">{initials}</span>
      <Sphere key={hash} hash={hash} size={PIXELS[size]} />
      {src && <img key={src} src={src} alt="" className={styles.photo} data-loaded={loaded === src || undefined} onLoad={() => setLoaded(src)} ref={(node) => { if (node?.complete && node.naturalWidth) setLoaded(src); }} />}
    </span>
  );
}

/** Still until you point at it or at the row it is in, then the colours drift round slowly and settles again. */
function Sphere({ hash, size }: { hash: number; size: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = canvas.current!;
    const pixels = Math.round(size * Math.min(3, Math.max(2, devicePixelRatio)));
    let time = 0;
    let speed = 0;
    let goal = 0;
    let last = 0;
    let frame = 0;
    const draw = () => drawSphere(node, pixels, hash, time);
    if (!draw()) return;
    setDrawn(true);

    function step(now: number) {
      const passed = Math.min(50, now - last) / 1000;
      last = now;
      speed += (goal - speed) * (1 - Math.exp(-passed / 0.35));
      time += speed * passed;
      draw();
      frame = goal || speed > 0.01 ? requestAnimationFrame(step) : 0;
    }
    function run(to: number) {
      goal = to;
      if (frame || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
    const area = node.closest("li, a, button, label") ?? node.parentElement!;
    const enter = () => run(1.4);
    const leave = () => run(0);
    area.addEventListener("pointerenter", enter);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointerenter", enter);
      area.removeEventListener("pointerleave", leave);
    };
  }, [hash, size]);

  return <canvas ref={canvas} className={styles.sphere} data-drawn={drawn || undefined} aria-hidden="true" />;
}

export type AvatarGroupProps = ComponentProps<"div"> & {
  /** How many to show before the rest become a number. */
  max?: number;
  /** Match the avatars inside. */
  size?: Size;
};

export function AvatarGroup({ max = 4, size = "md", className, children, ...props }: AvatarGroupProps) {
  const all = Children.toArray(children);
  // A "+1" takes the same room as the person it hides
  const shown = all.length > max + 1 ? all.slice(0, max) : all;
  const rest = all.length - shown.length;
  return (
    <div role="group" {...props} className={cx(styles.group, styles[size], className)}>
      {shown}
      {rest > 0 && <span role="img" aria-label={`${rest} more`} className={cx(styles.avatar, styles[size])}><span aria-hidden="true">+{rest}</span></span>}
    </div>
  );
}
