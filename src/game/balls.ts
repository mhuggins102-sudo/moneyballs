/**
 * Ball entities: a Matter body + a Pixi graphic + gameplay metadata.
 * Object-pooling and exotic ball types (heavy, splitter, glass, wild) come later;
 * M0 ships plain colored balls in three sizes.
 */
import Matter from 'matter-js';
import { Graphics } from 'pixi.js';
import { ColorKey, COLORS, PHYSICS, SizeKey, SIZES } from '../config.ts';
import type { Rng } from '../core/rng.ts';
import type { Physics } from '../physics/engine.ts';
import type { View } from '../render/view.ts';

let nextId = 1;

export interface Ball {
  id: number;
  body: Matter.Body;
  gfx: Graphics;
  color: ColorKey;
  size: SizeKey;
  radius: number;
  value: number;
}

function colorHex(key: ColorKey): number {
  return COLORS.find((c) => c.key === key)!.hex;
}

export function spawnBall(
  physics: Physics,
  view: View,
  color: ColorKey,
  size: SizeKey,
  x: number,
  y: number,
): Ball {
  const { r, value } = SIZES[size];
  const body = Matter.Bodies.circle(x, y, r, {
    restitution: PHYSICS.restitution,
    friction: PHYSICS.ballFriction,
    frictionAir: PHYSICS.ballFrictionAir,
    label: 'ball',
  });
  physics.add(body);

  const hex = colorHex(color);
  const gfx = new Graphics().circle(0, 0, r).fill(hex);
  // Glossy highlight so balls read clearly while in motion.
  gfx.circle(-r * 0.3, -r * 0.3, r * 0.32).fill({ color: 0xffffff, alpha: 0.45 });
  gfx.position.set(x, y);
  view.ballLayer.addChild(gfx);

  return { id: nextId++, body, gfx, color, size, radius: r, value };
}

/** Pick a deterministic color/size for the next spawned ball. */
export function rollBall(rng: Rng): { color: ColorKey; size: SizeKey } {
  const color = rng.pick(COLORS).key;
  const size = rng.pick(['S', 'M', 'L'] as const);
  return { color, size };
}
