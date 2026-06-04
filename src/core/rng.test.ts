import { describe, expect, it } from 'vitest';
import { Rng } from './rng.ts';
import { computeGoal } from '../game/Game.ts';

describe('Rng', () => {
  it('is deterministic for a given seed', () => {
    const a = new Rng(12345);
    const b = new Rng(12345);
    const seqA = Array.from({ length: 8 }, () => a.next());
    const seqB = Array.from({ length: 8 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('produces different streams for different seeds', () => {
    const a = new Rng(1);
    const b = new Rng(2);
    expect(a.next()).not.toEqual(b.next());
  });

  it('stays within range bounds', () => {
    const r = new Rng(99);
    for (let i = 0; i < 1000; i++) {
      const v = r.range(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThan(10);
      const n = r.int(0, 3);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(3);
    }
  });
});

describe('computeGoal', () => {
  it('returns a positive, achievable target', () => {
    const goal = computeGoal();
    expect(goal).toBeGreaterThan(0);
    // Goal must be below the theoretical max (every ball matched).
    expect(goal).toBeLessThan(26 * 18);
  });
});
