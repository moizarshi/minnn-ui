"use client";

import { AnimatePresence } from "motion/react";
import { cx } from "@/lib/minnn/cx";
import { away, dayOf, today } from "@/lib/minnn/days";
import { Button } from "./button";
import styles from "./pending-invites.module.css";
import { PersonList, PersonRow, Swap, WaitingMark } from "./person-row";

export type PendingInvite = {
  email: string;
  /** Such as "Member". */
  role: string;
  /** As "2026-01-14". */
  sent: string;
  /** The last day it works. */
  ends: string;
  cancelled?: boolean;
};
export type PendingInvitesProps = {
  invites: PendingInvite[];
  /** Send it again, and give it new days. */
  onResend: (email: string) => void;
  /** false means Undo. Rows stay until you take them out. */
  onCancel: (email: string, cancelled: boolean) => void;
  /** The day to count from. Today, unless you pass one. */
  now?: string;
  className?: string;
};

/** Who was asked and has not answered, and how long each invite still works. */
export function PendingInvites({ invites, onResend, onCancel, now, className }: PendingInvitesProps) {
  const day = dayOf(now ?? today());
  if (!invites.length) return <p className={cx(styles.none, className)}>No invites are waiting</p>;
  return (
    <PersonList className={className} aria-label="Invites waiting">
      <AnimatePresence initial={false}>
        {invites.map((one) => {
          const left = dayOf(one.ends) - day;
          const span = Math.max(1, dayOf(one.ends) - dayOf(one.sent));
          const fresh = one.sent === (now ?? today());
          return (
            <PersonRow key={one.email} name={one.email} lead={<WaitingMark />} quiet={one.cancelled} note={`${one.role}, sent ${away(dayOf(one.sent) - day).toLowerCase()}`}>
              <Swap on={Boolean(one.cancelled)}>
                <>
                  <span className={styles.time} data-over={left < 0 || undefined}>
                    <span>{left < 0 ? "Ran out" : left === 0 ? "Last day" : `${left} ${left === 1 ? "day" : "days"} left`}</span>
                    <span className={styles.track} aria-hidden="true"><span style={{ scale: `${Math.max(0, Math.min(1, left / span))} 1` }} /></span>
                  </span>
                  <Button size="sm" variant={left < 0 ? "secondary" : "ghost"} className={styles.resend} disabled={fresh} aria-label={fresh ? `Sent to ${one.email} today` : `Send again to ${one.email}`} onClick={() => onResend(one.email)}>{fresh ? "Sent" : "Resend"}</Button>
                  <Button size="sm" variant="ghost" iconOnly aria-label={`Cancel the invite to ${one.email}`} onClick={() => onCancel(one.email, true)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" style={{ strokeWidth: "var(--mn-icon-stroke)" }} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4.500 4.500 7 7m0-7-7 7" /></svg></Button>
                </>
                <><span className={styles.off}>Cancelled</span><Button size="sm" variant="ghost" aria-label={`Undo for ${one.email}`} onClick={() => onCancel(one.email, false)}>Undo</Button></>
              </Swap>
            </PersonRow>
          );
        })}
      </AnimatePresence>
    </PersonList>
  );
}
