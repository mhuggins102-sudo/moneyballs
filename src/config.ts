/**
 * Moneyballs — central tuning constants (M0 prototype).
 *
 * Everything a designer wants to tweak lives here so gameplay logic never has to
 * be touched while tuning. The `🔬` rows in docs/decisions-checklist.md are
 * exactly the values this file exists to let us experiment with.
 */

/** Logical design resolution. The world is built in these coordinates and then
 *  scaled to fit whatever portrait screen it runs on. ~9:16. */
export const DESIGN_W = 600;
export const DESIGN_H = 1080;

/** Physics tuning (see tech plan: steerable, not chaotic). */
export const PHYSICS = {
  gravityY: 1,
  gravityScale: 0.0012,
  /** Bouncy but not pinball-manic. */
  restitution: 0.45,
  ballFriction: 0.02,
  ballFrictionAir: 0.0,
  staticFriction: 0.04,
  /** Hard velocity cap (px per fixed step). MUST stay below the thinnest static
   *  geometry (buckets/sieve ~16px) or fast balls tunnel through — Matter.js has
   *  no continuous collision detection. Also keeps the sim readable. */
  maxSpeed: 12,
  /** Fixed simulation step (ms) — decoupled from render for determinism. */
  fixedStepMs: 1000 / 60,
};

/** The three M0 ball colors. Distinct hues + (later) icons for color-blind play. */
export const COLORS = [
  { key: 'red', hex: 0xe5484d },
  { key: 'green', hex: 0x30a46c },
  { key: 'blue', hex: 0x3e63dd },
] as const;

export type ColorKey = (typeof COLORS)[number]['key'];

/** Ball sizes drive sieve routing: small fits the gap, large rides the slopes.
 *  Bigger balls are worth more to reward steering the hard-to-route ones. */
export const SIZES = {
  S: { r: 11, value: 8 },
  M: { r: 16, value: 12 },
  L: { r: 23, value: 18 },
} as const;

export type SizeKey = keyof typeof SIZES;

/** Level / round shape for the M0 micro-loop. */
export const LEVEL = {
  /** Study phase length. Design target is 60s; shorter here for fast playtesting. */
  studySeconds: 15,
  /** How long the drop phase lasts before we stop spawning. */
  dropSeconds: 22,
  /** Total balls released across the drop phase. */
  totalBalls: 26,
  /** Seconds, after spawning stops, to let stragglers settle before resolving. */
  settleSeconds: 6,
  /** Fraction of theoretical-max cash needed to clear the level. */
  goalFraction: 0.45,
};

/** Sieve geometry (the signature mechanic). Bars slope from a central peak down
 *  to the side walls; the central gap is what the player resizes. */
export const SIEVE = {
  centerX: DESIGN_W / 2,
  peakY: 600,
  outerY: 792,
  wallInset: 30,
  /** Half-gap bounds in px. A ball passes the gap when its radius < halfGap. */
  minHalfGap: 6,
  maxHalfGap: 95,
  defaultHalfGap: 18,
  barThickness: 16,
};

/** Rotatable ramp that deflects the incoming stream before the sieve. */
export const RAMP = {
  centerX: DESIGN_W / 2,
  centerY: 320,
  length: 168,
  thickness: 16,
  /** Angle clamp (radians) so the bar can't go fully vertical. */
  maxAngle: (60 * Math.PI) / 180,
  defaultAngle: (12 * Math.PI) / 180,
};

/** Bucket mouths/floor. Inner ranges are where a ball counts as "caught". */
export const BUCKETS = {
  mouthY: 940,
  floorY: 1044,
  wall: 16,
  defs: [
    { color: 'red' as ColorKey, cx: 110, innerHalf: 76 },
    { color: 'green' as ColorKey, cx: 300, innerHalf: 76 },
    { color: 'blue' as ColorKey, cx: 490, innerHalf: 76 },
  ],
};

export const PALETTE = {
  bg: 0x0d1117,
  wall: 0x30363d,
  peg: 0x6e7681,
  ramp: 0xf0a000,
  sieve: 0x58a6ff,
  handle: 0xffffff,
  text: 0xf0f6fc,
  textDim: 0x8b949e,
  good: 0x3fb950,
  bad: 0xf85149,
};
