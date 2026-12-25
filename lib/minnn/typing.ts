import type { ChangeEvent, ClipboardEvent, CompositionEvent, FormEvent } from "react";

/**
 * What a field takes.
 * letters: a person's name, in any language. digits: 0 to 9 only. number: digits, a point, commas and a minus.
 * money: a number that may carry its currency sign.
 */
export type Takes = "letters" | "digits" | "number" | "money";

const drop: Record<Takes, RegExp> = {
  letters: /[^\p{L}\p{M}\s'’.-]/gu,
  digits: /\D/g,
  number: /[^\d.,-]/g,
  money: /[^\d.,\p{Sc}-]/gu,
};

/** The text without anything the field does not take. */
export function clean(text: string, takes: Takes) {
  const kept = text.replace(drop[takes], "");
  if (takes === "letters" || takes === "digits") return kept;
  // One point, and a minus only in front
  let point = false;
  return [...kept].filter((one, i) => (one === "." ? !point && (point = true) : one !== "-" || i === 0)).join("");
}

/** Call it first in onChange. Takes out what does not belong, leaves the caret where it was, and gives back the rest. */
export function keep(event: ChangeEvent<HTMLInputElement>, takes: Takes) {
  const node = event.target;
  // An accent in the making is not a letter yet
  if ((event.nativeEvent as InputEvent).isComposing) return node.value;
  const next = clean(node.value, takes);
  if (next !== node.value) {
    const at = clean(node.value.slice(0, node.selectionStart ?? node.value.length), takes).length;
    node.value = next;
    node.setSelectionRange(at, at);
  }
  return next;
}

/** Changes an input the way typing would, so onChange runs whether or not React controls it. */
function put(node: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(node, value);
  node.dispatchEvent(new Event("input", { bubbles: true }));
}

/** For onCompositionEnd: the same rule once an accent or a character is finished. */
export function settle(event: CompositionEvent<HTMLInputElement>, takes: Takes) {
  const next = clean(event.currentTarget.value, takes);
  if (next !== event.currentTarget.value) put(event.currentTarget, next);
}

/** For type="number", where browsers still let through "e", "+" and sometimes any letter. */
export const numberOnly = {
  onBeforeInput(event: FormEvent<HTMLInputElement>) {
    const { data } = event as unknown as { data?: string | null };
    const { min, step } = event.currentTarget;
    const whole = step !== "any" && Number.isInteger(Number(step || 1));
    if (data && (/[^\d.,-]/.test(data) || (min !== "" && Number(min) >= 0 && data.includes("-")) || (whole && /[.,]/.test(data)))) event.preventDefault();
  },
  /** "$1,200" pastes as 1200. */
  onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text").trim();
    if (/^-?\d*\.?\d*$/.test(text)) return;
    event.preventDefault();
    const found = clean(text, "number").replaceAll(",", "");
    if (found && !Number.isNaN(Number(found)) && !event.currentTarget.readOnly) put(event.currentTarget, found);
  },
};
