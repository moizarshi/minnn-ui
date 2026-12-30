import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/minnn/cx";
import styles from "./record-name.module.css";

export type RecordNameProps = {
  name: string;
  /** A logo. Without one, the first letter shows on a colour made from the name. */
  src?: string;
  /** An icon in place of the letter. */
  icon?: ReactNode;
  href?: string;
  className?: string;
};

const HUES = [148, 205, 258, 296, 352, 28, 62];
const hueOf = (name: string) => HUES[[...name].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) >>> 0, 7) % HUES.length];

/** Only the mark, for a place that writes the name itself, such as the lead of a ListRow. */
export function RecordMark({ name, src, icon }: Pick<RecordNameProps, "name" | "src" | "icon">) {
  return <span className={styles.mark} style={{ "--hue": hueOf(name) } as CSSProperties} aria-hidden="true">{src ? <img src={src} alt="" /> : icon ?? [...name][0]?.toUpperCase()}</span>;
}

/** A company, a project, a file: a small square mark and a name. For people, use Avatar. */
export function RecordName({ name, src, icon, href, className }: RecordNameProps) {
  const inside = (
    <>
      <RecordMark name={name} src={src} icon={icon} />
      <span className={styles.name}>{name}</span>
    </>
  );
  return href ? <a href={href} className={cx(styles.root, className)}>{inside}</a> : <span className={cx(styles.root, className)}>{inside}</span>;
}
