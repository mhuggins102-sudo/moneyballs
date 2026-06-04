/**
 * Seeded pseudo-random number generator (mulberry32).
 *
 * A single seeded RNG drives the level layout AND any randomized spawn choices so
 * a given seed reproduces the same board exactly. This backs the anti-frustration
 * promise in the design docs: "I could've done better", never "the game cheated".
 */
export class Rng {
  private state: number;

  constructor(seed: number) {
    // Avoid a zero state, which would stick.
    this.state = seed >>> 0 || 0x9e3779b9;
  }

  /** Next float in [0, 1). */
  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Float in [min, max). */
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /** Pick a random element from a non-empty array. */
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }
}

/** Convenience: a fresh seed from wall-clock time for "new board" requests. */
export function randomSeed(): number {
  return (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
}
