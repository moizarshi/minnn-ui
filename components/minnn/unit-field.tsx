"use client";

import { useId, useState, type CSSProperties } from "react";
import { TextField, type TextFieldProps } from "./text-field";
import styles from "./unit-field.module.css";

export type Unit = {
  /** Such as "kg". */
  name: string;
  /** How many of the first unit go into one of these. The first unit is 1. */
  size: number;
  /** Added after the size, for temperatures. */
  shift?: number;
  /** How many digits after the point. */
  digits?: number;
};

export type UnitFieldProps = Omit<TextFieldProps, "value" | "defaultValue" | "onChange" | "after" | "overlay" | "takes" | "description" | "type"> & {
  units: Unit[];
  /** Always in the first unit, so you store one kind of number. */
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Which unit it starts with. */
  startWith?: string;
};

/** A number and its unit. Change the unit and the number is worked out again. */
export function UnitField({ units, value, onValueChange, startWith, ...props }: UnitFieldProps) {
  const uid = useId();
  const [at, setAt] = useState(() => Math.max(0, units.findIndex((unit) => unit.name === startWith)));
  const [typed, setTyped] = useState<{ text: string; value: number | null }>();
  const show = (unit: Unit) => (value === null ? "" : String(Number(((value - (unit.shift ?? 0)) / unit.size).toFixed(unit.digits ?? 1))));
  // What you typed stays as you typed it, until the number changes some other way
  const text = typed && typed.value === value ? typed.text : show(units[at]);
  const others = units.filter((_, i) => i !== at).map((unit) => `${show(unit)} ${unit.name}`).join(", ");

  return (
    <TextField
      {...props}
      takes="number"
      value={text}
      description={value === null ? "Type a number" : `The same as ${others}`}
      onChange={(event) => {
        const written = event.target.value, number = parseFloat(written.replaceAll(",", ""));
        const next = Number.isNaN(number) ? null : number * units[at].size + (units[at].shift ?? 0);
        setTyped({ text: written, value: next });
        onValueChange(next);
      }}
      onBlur={(event) => { setTyped(undefined); props.onBlur?.(event); }}
      after={
        <span className={styles.units} role="radiogroup" aria-label="Unit" style={{ "--count": units.length, "--at": at } as CSSProperties}>
          <i aria-hidden="true" />
          {units.map((unit, i) => <label key={unit.name}><input type="radio" name={uid} checked={i === at} disabled={props.disabled} onChange={() => { setAt(i); setTyped(undefined); }} />{unit.name}</label>)}
        </span>
      }
    />
  );
}
