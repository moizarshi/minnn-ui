"use client";

import { useId, useState } from "react";
import { cx } from "@/lib/minnn/cx";
import { Rolling } from "@/lib/minnn/rolling";
import styles from "./post-limits.module.css";

export type PostPlace = { id: string; name: string; /** The most characters it takes. */ limit: number; /** Where it hides the rest behind "more". */ fold?: number };
export type PostLimitsProps = { label: string; value: string; onValueChange: (value: string) => void; places: PostPlace[]; placeholder?: string; className?: string };

/** Write once for several places, and see where each of them cuts it off. */
export function PostLimits({ label, value, onValueChange, places, placeholder, className }: PostLimitsProps) {
  const id = useId(), [at, setAt] = useState(() => (places.find((one) => [...value].length > one.limit) ?? places[0]).id), place = places.find((one) => one.id === at) ?? places[0], all = [...value], n = all.length;
  const over = places.filter((one) => n > one.limit).length;
  return (
    <section aria-label={label} className={cx(styles.root, className)}>
      <div className={styles.head}><label htmlFor={id}>{label}</label><span data-bad={over > 0 || undefined} aria-live="polite">{over ? `Too long for ${over} of ${places.length}` : n ? "Fits everywhere" : "Nothing yet"}</span></div>
      <div className={styles.field}>
        <div className={styles.under} aria-hidden="true">{all.slice(0, place.limit).join("")}<mark>{all.slice(place.limit).join("")}</mark>{"\u200b"}</div>
        <textarea id={id} value={value} placeholder={placeholder} rows={4} spellCheck={false} onChange={(event) => onValueChange(event.target.value)} />
      </div>
      <ul className={styles.places}>
        {places.map((one) => { const left = one.limit - n, part = Math.min(1, n / one.limit); return (
          <li key={one.id}><button type="button" aria-pressed={one === place} data-state={left < 0 ? "over" : part > 0.9 ? "near" : undefined} onClick={() => setAt(one.id)}>
            <span className={styles.name}>{one.name}</span>
            <span className={styles.lane}><i style={{ scale: `${part} 1` }} />{one.fold && <b style={{ left: `${(one.fold / one.limit) * 100}%` }} />}</span>
            <span className={styles.left}><Rolling text={left < 0 ? `${-left} over` : `${left} left`} /></span>
          </button></li>
        ); })}
      </ul>
      <p className={styles.note}>{n > place.limit ? `${place.name} takes ${place.limit} characters. The marked part does not fit.` : place.fold && n > place.fold ? `${place.name} shows the first ${place.fold} characters, then "more".` : `${place.name} shows all of it.`}</p>
    </section>
  );
}
