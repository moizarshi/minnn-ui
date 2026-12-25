"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./skeleton.module.css";

export type SkeletonProps = Omit<ComponentProps<"span">, "ref"> & {
  width?: number | string;
  /** Leave out for a line of text. */
  height?: number;
  /** For avatars and other circles. */
  round?: boolean;
  /** The real thing. Leave it empty while loading, and it comes into focus in the same place once it is there. */
  children?: ReactNode;
};

/** Holds the place of something still loading. Put aria-busy on the block around it. */
export function Skeleton({ width = "100%", height, round, children, className, style, ...props }: SkeletonProps) {
  const empty = children == null || children === false;
  const bone = useRef<HTMLSpanElement>(null);
  const [waited, setWaited] = useState(empty);
  if (empty && !waited) setWaited(true);

  // One light crosses all shapes: each shows its own piece of it, and all of them keep the same time
  useLayoutEffect(() => {
    const node = bone.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    node.style.setProperty("--at", `${Math.round(box.left + scrollX + (box.top + scrollY) * 0.4)}px`);
    for (const animation of node.getAnimations()) if ((animation as CSSAnimation).animationName?.includes("sweep")) animation.startTime = 0;
  }, [empty]);

  if (!empty) return <span {...props} className={cx(styles.content, height != null && styles.box, waited && styles.settle, className)} style={style}>{children}</span>;
  return <span aria-hidden="true" {...props} ref={bone} className={cx(styles.skeleton, height == null && styles.line, round && styles.round, className)} style={{ width, height, ...style }} />;
}
