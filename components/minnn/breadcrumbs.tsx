"use client";

import type { MouseEvent, ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./breadcrumbs.module.css";
import { Menu } from "./menu";

export type Crumb = {
  label: string;
  href?: string;
  icon?: ReactNode;
  /** Shows only the icon. The label is still read out. */
  hideLabel?: boolean;
};

export type BreadcrumbsProps = {
  /** The last one is where you are, so it needs no href. */
  items: Crumb[];
  size?: "sm" | "md";
  separator?: "arrow" | "slash";
  /** The most to show, 2 or more. The ones after the first fold into a "…" menu. */
  max?: number;
  /** For a client-side router. Without it the browser follows the link. */
  onNavigate?: (href: string) => void;
  className?: string;
};

export function Breadcrumbs({ items, size = "sm", separator = "arrow", max = items.length, onNavigate, className }: BreadcrumbsProps) {
  const over = items.length - Math.max(2, max);
  // A "…" that hides a single step takes as much room as the step, but the row still keeps to max
  const folded = over > 0 ? items.slice(1, 1 + over) : [];
  const shown = over > 0 ? [items[0], null, ...items.slice(1 + over)] : items;

  function follow(event: MouseEvent, href: string) {
    if (!onNavigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(href);
  }

  function step(item: Crumb, last: boolean) {
    const inside = <>{item.icon}<span className={item.hideLabel && item.icon ? styles.hidden : styles.label}>{item.label}</span></>;
    if (last || !item.href) return <span className={styles.here} aria-current={last ? "page" : undefined}>{inside}</span>;
    const { href } = item;
    return <a className={styles.link} href={href} title={item.hideLabel ? item.label : undefined} onClick={(event) => follow(event, href)}>{inside}</a>;
  }

  return (
    <nav aria-label="Breadcrumbs" className={cx(styles.root, styles[size], className)}>
      <ol className={styles.list}>
        {shown.map((item, i) => (
          <li key={item ? `${i}-${item.label}` : "more"} className={styles.item}>
            {i > 0 && <svg className={styles.separator} viewBox="0 0 12 12" aria-hidden="true"><path d={separator === "slash" ? "M7.500 2 4.500 10" : "m4.500 3 3 3-3 3"} /></svg>}
            {item ? step(item, i === shown.length - 1) : (
              <Menu items={folded.map(({ label, icon, href }) => ({ label, icon, disabled: !href, onSelect: () => { if (href) (onNavigate ?? ((to) => location.assign(to)))(href); } }))}>
                <button type="button" className={styles.link} aria-label={`Show ${folded.length} more`}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path className={styles.dots} d="M3.500 8h.010M8 8h.010M12.500 8h.010" /></svg>
                </button>
              </Menu>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
