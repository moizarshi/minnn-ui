"use client";

import { useId, useState } from "react";
import { cx } from "@/lib/minnn/cx";
import { Button } from "./button";
import styles from "./quiz-question.module.css";

export type QuizQuestionProps = {
  /** Such as "Question 2 of 5". */
  label: string;
  question: string;
  options: { id: string; text: string; /** How many others picked it. */ others?: number }[];
  answer: string;
  /** Why the answer is right. Shows once it is checked. */
  why: string;
  onAnswer?: (right: boolean) => void;
  onNext?: () => void;
  className?: string;
};

/** Pick, check, and learn why. Give it a new key for the next question. */
export function QuizQuestion({ label, question, options, answer, why, onAnswer, onNext, className }: QuizQuestionProps) {
  const id = useId(), [picked, setPicked] = useState<string>(), [checked, setChecked] = useState(false);
  const right = picked === answer, all = options.reduce((sum, one) => sum + (one.others ?? 0), 0);
  return (
    <section aria-label={label} className={cx(styles.root, className)}>
      <fieldset className={styles.group} disabled={checked}>
        <legend><span>{label}</span>{question}</legend>
        {options.map((one, i) => { const share = all ? Math.round(((one.others ?? 0) / all) * 100) : 0, state = !checked ? undefined : one.id === answer ? "right" : one.id === picked ? "wrong" : "other"; return (
          <label key={one.id} className={styles.option} data-state={state}>
            <input type="radio" name={id} checked={one.id === picked} onChange={() => setPicked(one.id)} />
            <i className={styles.share} style={{ scale: `${checked ? share / 100 : 0} 1`, transitionDelay: `${i * 40}ms` }} />
            <span className={styles.mark}><svg viewBox="0 0 16 16" aria-hidden="true"><path pathLength={1} d={state === "wrong" ? "m5 5 6 6m0-6-6 6" : "m4 8.400 2.700 2.700L12 5.400"} /></svg><b>{String.fromCharCode(65 + i)}</b></span>
            <span className={styles.text}>{one.text}</span>
            {all > 0 && <span className={styles.part}>{share}%</span>}
          </label>
        ); })}
      </fieldset>
      <div className={styles.foot}>
        <p data-on={checked || undefined} data-right={right || undefined} aria-live="polite">{checked && <><b>{right ? "That is right." : "Not this time."}</b> {why}</>}<span aria-hidden="true">{!checked && <><b>Not this time.</b> {why}</>}</span></p>
        {checked ? <Button className={styles.go} onClick={onNext} disabled={!onNext}>Next</Button> : <Button className={styles.go} disabled={!picked} onClick={() => { setChecked(true); onAnswer?.(right); }}>Check</Button>}
      </div>
    </section>
  );
}
