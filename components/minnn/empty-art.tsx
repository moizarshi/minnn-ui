import type { ReactNode } from "react";
import s from "./empty-art.module.css";

/* Thin lines in depth: what matters is bright, what lies behind or below fades, and dashes show where things belong.
   Sheets are drawn flat, x to the right and y towards you, and laid down on the floor by one slant. z is height. */
type Tone = 1 | 2 | 3 | 4;
const n = (v: number) => Math.round(v * 10) / 10;
/** Where a point on the floor lands in the picture. */
const at = (x: number, y: number, z = 0) => `${n(0.9 * x + 0.5 * y)} ${n(-0.32 * x + 0.6 * y - z)}`;
const line = (...points: [x: number, y: number, z?: number][]) => `M${points.map((point) => at(...point)).join("L")}`;
/** A sheet with round corners, its middle at 0 0. */
const sheet = (w: number, d: number, r: number) => `M${r - w / 2} ${-d / 2}H${w / 2 - r}a${r} ${r} 0 0 1 ${r} ${r}V${d / 2 - r}a${r} ${r} 0 0 1 ${-r} ${r}H${r - w / 2}a${r} ${r} 0 0 1 ${-r} ${-r}V${r - d / 2}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

const Art = ({ view, children }: { view: [x: number, y: number, width: number, height: number]; children: ReactNode }) => (
  <svg viewBox={view.join(" ")} width={view[2]} height={view[3]} className={s.art} aria-hidden="true">{children}</svg>
);
const Flat = ({ z = 0, children }: { z?: number; children: ReactNode }) => <g transform={`matrix(0.9 -0.32 0.5 0.6 0 ${-z})`}>{children}</g>;
const L = ({ d, tone, dash }: { d: string; tone: Tone; dash?: boolean }) => <path d={d} data-tone={tone} data-dash={dash || undefined} />;
/** A sheet with a little thickness. It covers what is under it. */
const Slab = ({ d, z, tone, children }: { d: string; z: number; tone: Tone; children?: ReactNode }) => (
  <>
    <Flat z={z - 4}><path className={s.fill} d={d} data-tone={Math.min(4, tone + 1)} /></Flat>
    <Flat z={z}><path className={s.fill} d={d} data-tone={tone} />{children}</Flat>
  </>
);
/** Dashes from the corners of one sheet down to the one below. */
const Posts = ({ w, d, r, from, to, y: middle = 0 }: { w: number; d: number; r: number; from: number; to: number; y?: number }) => {
  const x = w / 2 - r, y = d / 2 - r;
  return <L tone={3} dash d={([[-x - 0.87 * r, -y - 0.49 * r], [x + 0.87 * r, y + 0.49 * r], [-x - 0.47 * r, y + 0.88 * r]] as const).map(([a, b]) => line([a, b + middle, from], [a, b + middle, to])).join("")} />;
};
/** Dashed rings on the floor. */
const Rings = ({ y, sizes }: { y: number; sizes: number[] }) => sizes.map((r, i) => <ellipse key={r} cy={y} rx={r} ry={n(r * 0.4)} data-tone={Math.min(4, i + 2)} data-dash />);

const FOLDER = "M-46-22a6 6 0 0 1 6-6h20a6 6 0 0 1 4.500 2l5 6H40a6 6 0 0 1 6 6V26a6 6 0 0 1-6 6H-40a6 6 0 0 1-6-6Z";
/** Folders floating over each other. For no files, no projects, nothing saved. */
export const FilesArt = () => (
  <Art view={[-54, -67, 111, 105]}>
    <Slab d={FOLDER} z={0} tone={3} />
    <Slab d={FOLDER} z={16} tone={4} />
    <Posts w={92} d={60} r={6} y={2} from={36} to={0} />
    <g className={s.up}>
      <Slab d={FOLDER} z={40} tone={1}>
        <L tone={3} d="M-46-10H46" />
        <L tone={2} d="M-36 4H-8" />
        <L tone={4} dash d="M-36 13H24M-36 22H8" />
      </Slab>
    </g>
  </Art>
);

/** A lens over a page. For a search that found nothing. */
export const SearchArt = () => (
  <Art view={[-58.6, -45, 118, 98]}>
    <Flat z={-16}><path className={s.fill} d={sheet(92, 76, 7)} data-tone={4} /></Flat>
    <Flat z={-8}><path className={s.fill} d={sheet(92, 76, 7)} data-tone={3} /></Flat>
    <Flat>
      <path className={s.fill} d={sheet(92, 76, 7)} data-tone={2} />
      <L tone={4} dash d="M-36-26H28M-36-14H36M-36-2H20M-36 10H36M-36 22H4" />
    </Flat>
    <g className={s.up}>
      <Flat z={18}><circle className={s.fill} cx="4" cy="-2" r="25" data-tone={3} /></Flat>
      <Flat z={24}>
        <path className={s.fill} d="M-13.500 13.500-31 31a4 4 0 0 0 5.700 5.700L-8 19Z" data-tone={1} />
        <circle className={s.fill} cx="4" cy="-2" r="25" data-tone={1} />
        <circle cx="4" cy="-2" r="20" data-tone={3} />
        <L tone={2} dash d="M-9-8H17M-12 0H20M-9 8H9" />
      </Flat>
    </g>
  </Art>
);

/** Envelopes over an empty place. For no messages, nothing to read yet. */
export const MessagesArt = () => (
  <Art view={[-63.4, -67, 132, 119]}>
    <Flat z={-10}>
      <L tone={4} dash d="M-54-28V38H54V-38H-44" />
      <L tone={2} d="M-54 30v8h8M46 38h8v-8M54-30v-8h-8" />
    </Flat>
    <Slab d={sheet(92, 60, 5)} z={0} tone={4} />
    <Slab d={sheet(92, 60, 5)} z={16} tone={3} />
    <g className={s.up}>
      <Slab d={sheet(92, 60, 5)} z={34} tone={1}>
        <L tone={2} d="M-44-28.500-4 6a6 6 0 0 0 8 0L44-28.500" />
        <L tone={4} dash d="M-44 28-14-2M44 28 14-2" />
      </Slab>
    </g>
  </Art>
);

/** A bell with quiet rings around it. For no notifications, all caught up. */
export const AlertsArt = () => (
  <Art view={[-70.8, -83, 142, 116]}>
    <Rings y={4} sizes={[46, 58, 70]} />
    <g className={s.up}>
      <circle cy="-76" r="5.500" data-tone={2} />
      <path className={s.fill} d="M-33-2C-26-9-25-20-25-38-25-60-15-72 0-72S25-60 25-38C25-20 26-9 33-2Z" data-tone={1} />
      <path d="M-25-32c4 6 13 9 25 9s21-3 25-9M-23.500-49c4 5 12 8 23.500 8s19.500-3 23.500-8" data-tone={4} />
      <ellipse className={s.fill} rx="33" ry="13" data-tone={1} />
      <ellipse cy="-1" rx="26" ry="9" data-tone={3} />
      <ellipse className={s.fill} cy="2" rx="8" ry="6" data-tone={2} />
    </g>
  </Art>
);

/** A page lifting off a calendar. For no events, nothing planned. */
export const CalendarArt = () => (
  <Art view={[-54.4, -70, 109, 109]}>
    <Slab d={sheet(84, 72, 6)} z={0} tone={3} />
    <Flat z={5}><path className={s.fill} d={sheet(84, 72, 6)} data-tone={4} /></Flat>
    <Flat z={10}><path className={s.fill} d={sheet(84, 72, 6)} data-tone={3} /></Flat>
    <Posts w={84} d={72} r={6} from={30} to={10} />
    <g className={s.up}>
      <Slab d={sheet(84, 72, 6)} z={34} tone={1}>
        <L tone={3} d="M-42-18H42" />
        <path className={s.days} d="M-30-6h0M-15-6h0M0-6h0M15-6h0M30-6h0M-30 8h0M-15 8h0M15 8h0M30 8h0M-30 22h0M-15 22h0M0 22h0" data-tone={3} />
        <path d="M-5 3H5V13H-5Z" data-tone={1} />
      </Slab>
      <path d={[-24, 0, 24].map((x) => `M${at(x, -30, 34)}c-3-9 5-13 6-4`).join("")} data-tone={2} />
    </g>
  </Art>
);

/** A block standing on the floor. */
const Block = ({ x, y, w, h, tone, dash }: { x: number; y: number; w: number; h: number; tone: Tone; dash?: boolean }) => {
  const a = x + w, b = y + w;
  return (
    <>
      <path className={s.fill} d={`${line([x, y, h], [a, y, h], [a, b, h], [a, b], [x, b], [x, y])}Z`} data-tone={dash ? 4 : 3} data-dash={dash || undefined} />
      {!dash && <L tone={3} d={line([x, b, h], [x, b])} />}
      <L tone={tone} dash={dash} d={`${line([x, y, h], [a, y, h], [a, b, h], [x, b, h])}Z`} />
    </>
  );
};
/** Bars, and a place for the next one. For no data yet. */
export const ChartsArt = () => (
  <Art view={[-61.4, -88, 125, 122]}>
    <Flat>
      <L tone={3} d="M-54-24V26H54V-24Z" />
      <L tone={4} dash d="M-54-7H54M-54 10H54M-27-24V26M0-24V26M27-24V26" />
    </Flat>
    <g className={s.up}><Block x={32} y={-8} w={17} h={66} tone={3} dash /></g>
    <Block x={5} y={-8} w={17} h={48} tone={1} />
    <Block x={-22} y={-8} w={17} h={32} tone={2} />
    <Block x={-49} y={-8} w={17} h={18} tone={3} />
  </Art>
);

const Person = ({ x, y, tone, dash }: { x: number; y: number; tone: Tone; dash?: boolean }) => (
  <g transform={`translate(${x} ${y})`} data-tone={tone} data-dash={dash || undefined}>
    <path className={s.fill} d="M-19 0V-10C-19-24-11-31 0-31S19-24 19-10V0Z" />
    <ellipse className={s.fill} rx="19" ry="7" />
    <circle className={s.fill} cy="-46" r="11" />
    {!dash && <path d="M-19-10c0 4 8 7 19 7s19-3 19-7" data-tone={4} />}
  </g>
);
/** One person and two free places. For no members, no contacts. */
export const TeamArt = () => (
  <Art view={[-60.8, -80, 122, 98]}>
    <Rings y={-8} sizes={[60]} />
    <Person x={-38} y={-22} tone={3} dash />
    <Person x={38} y={-22} tone={3} dash />
    <g className={s.up}><Person x={0} y={10} tone={1} /></g>
  </Art>
);

/** An open bag. For an empty basket, no orders. */
export const BagArt = () => (
  <Art view={[-54.4, -90, 110, 122]}>
    <Flat><L tone={4} dash d="M-44-28H44V28H-44Z" /></Flat>
    <Flat><L tone={3} d="M-44 20v8h8M36 28h8v-8M44-20v-8h-8" /></Flat>
    <path className={s.fill} d={`${line([-30, -14, 60], [30, -14, 60], [30, 14, 60], [30, 14], [-30, 14], [-30, -14])}Z`} data-tone={2} />
    <path d={`M${at(-14, -14, 60)}c0-26 22-34 25-9`} data-tone={3} />
    <L tone={3} d={line([-30, -14, 60], [30, -14, 60], [30, 14, 60])} />
    <path className={s.fill} d={`${line([-30, 14, 60], [30, 14, 60], [30, 14], [-30, 14])}Z`} data-tone={1} />
    <L tone={1} d={line([-30, -14, 60], [-30, 14, 60])} />
    <L tone={4} dash d={`${line([-30, 0, 60], [-30, 0, 18], [-30, 14, 0])}${line([-30, 0, 18], [-30, -14, 0])}`} />
    <L tone={4} dash d={line([-22, 14, 14], [22, 14, 14])} />
    <g className={s.up}><path d={`M${at(-14, 14, 52)}v-8c0-26 25-35 25.200-9v8`} data-tone={1} /></g>
  </Art>
);

const LOCK = "M-32-4a6 6 0 0 1 6-6h6V-20a20 20 0 0 1 40 0v10h6a6 6 0 0 1 6 6V32a6 6 0 0 1-6 6H-26a6 6 0 0 1-6-6Z";
/** A padlock over its own outline. For a page someone may not open. */
export const LockedArt = () => (
  <Art view={[-32.4, -61, 79, 106]}>
    <Flat z={-12}><L tone={4} dash d={LOCK} /></Flat>
    <Slab d={LOCK} z={0} tone={4} />
    <Slab d={LOCK} z={14} tone={3} />
    <g className={s.up}>
      <Slab d={LOCK} z={34} tone={1}>
        <L tone={2} d="M-12-10V-20a12 12 0 0 1 24 0v10M-20-10H20" />
        <circle cy="11" r="5" data-tone={2} />
        <L tone={2} d="M0 16v10" />
        <L tone={4} dash d="M-24 30H-10M10 30H24" />
      </Slab>
    </g>
  </Art>
);
