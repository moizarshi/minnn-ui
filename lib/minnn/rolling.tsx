"use client";

import { useState, type CSSProperties } from "react";
import styles from "./rolling.module.css";

/** A digit keeps counting past nine (or below zero) so its wheel always turns the right way. */
type Glyph = { key: string; order: number; sign: string; at?: number; place: number; gone?: boolean; fresh?: boolean };

const worth = (text: string) => Number(text.replace("\u2212", "-").replace(/[^\d.-]/g, "")) || 0;
const WHEEL = Array.from({ length: 10 }, (_, digit) => digit);

/** Digits are counted from the last one, or from the decimal point when you say how many decimals there are. Signs in front and words behind keep their own place. */
function read(text: string, decimals = 0): Glyph[] {
  const first = text.search(/\d/);
  if (first < 0) return [...text].map((sign, i) => ({ key: `tail${i}${sign}`, order: 1000 + i, sign, place: 0 }));
  const last = text.length - 1 - [...text].reverse().findIndex((one) => /\d/.test(one));
  return text.split("").map((sign, i) => {
    if (i < first) return { key: `head${sign}`, order: -1000 + (/[-+\u2212]/.test(sign) ? 0 : 1 + i), sign, place: 0 };
    if (i > last) return { key: `tail${i - last}${sign}`, order: 1000 + i - last, sign, place: 0 };
    const place = last - i - (decimals && decimals + 1), digit = /\d/.test(sign);
    return { key: `${digit ? "digit" : "mark"}${place}`, order: -place, sign, place, at: digit ? Number(sign) : undefined };
  });
}

/** Moves from one figure to the next: wheels turn on, new places open and spare ones close. */
function turn(was: Glyph[], text: string, up: boolean, decimals?: number): Glyph[] {
  const old = new Map(was.map((one) => [one.key, one]));
  const next = read(text, decimals).map((one): Glyph => {
    const before = old.get(one.key);
    old.delete(one.key);
    if (!before) return { ...one, fresh: true };
    if (one.at === undefined || before.at === undefined) return { ...one, fresh: before.fresh };
    const step = (((one.at - before.at) % 10) + 10) % 10;
    return { ...one, fresh: before.fresh, at: before.at + (step && !up ? step - 10 : step) };
  });
  return [...next, ...[...old.values()].map((one) => ({ ...one, gone: true }))].sort((a, b) => a.order - b.order);
}

/** A figure whose digits turn like the wheels of a counter, up when it grows and down when it shrinks. */
export function Rolling({ text, decimals }: { text: string; /** How many digits stand behind the point. For figures where they come and go, such as prices. */ decimals?: number }) {
  const [now, setNow] = useState(() => ({ text, glyphs: read(text, decimals) }));
  if (now.text !== text) setNow({ text, glyphs: turn(now.glyphs, text, worth(text) >= worth(now.text), decimals) });
  return (
    <span className={styles.root}>
      <span className={styles.read}>{text}</span>
      <span className={styles.glyphs} aria-hidden="true">
        {now.glyphs.map(({ key, sign, at, place, gone, fresh }) => (
          <span key={key} className={styles.glyph} data-gone={gone} data-fresh={fresh} style={at === undefined ? undefined : ({ "--mn-roll": at, "--place": place } as CSSProperties)}>
            <span className={styles.slot}>
              <i data-sign={at === undefined ? sign : 0} />
              {at !== undefined && WHEEL.map((digit) => <i key={digit} data-sign={digit} style={{ "--digit": digit } as CSSProperties} />)}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
