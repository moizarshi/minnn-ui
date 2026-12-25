import type { Transition } from "motion/react";

/* Four springs cover the library. Pick by what the thing is doing, not by how it should look.
   Wrap your app in <MotionConfig reducedMotion="user"> so they respect the system setting. */

/** Under the finger: buttons, knobs, drags. Quick, no visible bounce. */
export const press = { type: "spring", stiffness: 600, damping: 38, mass: 0.8 } satisfies Transition;

/** Something arriving: a check, a badge, a thumb landing. A small overshoot. */
export const pop = { type: "spring", stiffness: 480, damping: 24, mass: 0.8 } satisfies Transition;

/** Travelling between places: a tab highlight, a reordered row. */
export const glide = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } satisfies Transition;

/** Changing size: a menu opening, a card expanding. Settles without wobble. */
export const unfold = { type: "spring", stiffness: 260, damping: 30, mass: 1 } satisfies Transition;

/** For fades and colour, where a spring makes no sense. Matches --mn-ease. */
export const fade = { duration: 0.25, ease: [0.16, 1, 0.3, 1] } satisfies Transition;
