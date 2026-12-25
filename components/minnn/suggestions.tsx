import { cx } from "@/lib/minnn/cx";
import styles from "./suggestions.module.css";

export type SuggestionsProps = {
  items: string[];
  onPick: (text: string) => void;
  /** Names the group for screen readers. */
  label?: string;
  /** Marks the one just chosen, for a parent that animates it. */
  picked?: string;
  className?: string;
};

/** Ready-made things to ask, for an empty chat or after an answer. */
export function Suggestions({ items, onPick, label = "Suggestions", picked, className }: SuggestionsProps) {
  return (
    <div role="group" aria-label={label} className={cx(styles.root, className)}>
      {items.map((item) => <button key={item} type="button" className={styles.item} data-picked={item === picked || undefined} onClick={() => onPick(item)}>{item}</button>)}
    </div>
  );
}
