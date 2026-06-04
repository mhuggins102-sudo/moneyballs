/**
 * The hand-built M0 board: walls, pegs, side guides, colored buckets, the
 * rotatable ramp, and the resizable sieve (the signature mechanic).
 *
 * Procedural generation arrives in M3 (see docs/03-roadmap.md); for M0 the
 * layout is fixed so we can focus on proving the core "steer the cascade" feel.
 */
import Matter from 'matter-js';
import { Graphics } from 'pixi.js';
import {
  BUCKETS,
  ColorKey,
  COLORS,
  DESIGN_H,
  DESIGN_W,
  PALETTE,
  PHYSICS,
  RAMP,
  SIEVE,
} from '../config.ts';
import type { Rng } from '../core/rng.ts';
import type { Physics } from '../physics/engine.ts';
import type { View } from '../render/view.ts';

export interface Bucket {
  color: ColorKey;
  cx: number;
  innerHalf: number;
}

function colorHex(key: ColorKey): number {
  return COLORS.find((c) => c.key === key)!.hex;
}

/** Build a rectangle body spanning two points (used for sloped sieve bars). */
function barBetween(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  label: string,
): Matter.Body {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return Matter.Bodies.rectangle(cx, cy, length, thickness, {
    isStatic: true,
    angle,
    friction: PHYSICS.staticFriction,
    restitution: PHYSICS.restitution,
    label,
  });
}

export class Board {
  readonly buckets: Bucket[] = BUCKETS.defs.map((d) => ({ ...d }));

  readonly ramp: Matter.Body;
  private rampGfx!: Graphics;

  private halfGap = SIEVE.defaultHalfGap;
  private sieveBars: Matter.Body[] = [];
  private sieveGfx!: Graphics;
  private handleGfx!: Graphics;

  constructor(
    private physics: Physics,
    private view: View,
    private rng: Rng,
  ) {
    this.ramp = Matter.Bodies.rectangle(
      RAMP.centerX,
      RAMP.centerY,
      RAMP.length,
      RAMP.thickness,
      {
        isStatic: true,
        angle: RAMP.defaultAngle,
        friction: PHYSICS.staticFriction,
        restitution: PHYSICS.restitution,
        label: 'ramp',
      },
    );
  }

  build(): void {
    this.buildStatics();
    this.buildRamp();
    this.rebuildSieve();
  }

  // --- Static geometry -----------------------------------------------------

  private buildStatics(): void {
    const g = new Graphics();
    const statics: Matter.Body[] = [];

    const wallOpts = {
      isStatic: true,
      friction: PHYSICS.staticFriction,
      restitution: PHYSICS.restitution,
      label: 'wall',
    };

    // Side walls + drain floor (well below buckets; balls here are lost).
    statics.push(Matter.Bodies.rectangle(0, DESIGN_H / 2, 40, DESIGN_H, wallOpts));
    statics.push(Matter.Bodies.rectangle(DESIGN_W, DESIGN_H / 2, 40, DESIGN_H, wallOpts));
    g.rect(-20, 0, 40, DESIGN_H).rect(DESIGN_W - 20, 0, 40, DESIGN_H).fill(PALETTE.wall);

    // Pegs — a sparse field for "readable chaos".
    const pegRows: Array<[number, number, number]> = [
      [150, 470, 5],
      [300, 470, 5],
      [450, 470, 5],
      [225, 540, 6],
      [375, 540, 6],
      [130, 860, 6],
      [470, 860, 6],
    ];
    for (const [px, py, r] of pegRows) {
      const x = px + this.rng.range(-6, 6);
      const peg = Matter.Bodies.circle(x, py, r, {
        isStatic: true,
        friction: PHYSICS.staticFriction,
        restitution: PHYSICS.restitution,
        label: 'peg',
      });
      statics.push(peg);
      g.circle(x, py, r).fill(PALETTE.peg);
    }

    // Side guide bars channel slope-routed balls inward toward side buckets.
    const guides: Array<[number, number, number, number]> = [
      [SIEVE.wallInset, 806, 168, 905],
      [DESIGN_W - SIEVE.wallInset, 806, DESIGN_W - 168, 905],
    ];
    for (const [x1, y1, x2, y2] of guides) {
      const bar = barBetween(x1, y1, x2, y2, 16, 'guide');
      statics.push(bar);
      this.drawBar(g, x1, y1, x2, y2, 16, PALETTE.wall);
    }

    // Buckets: physical walls + floor, color-coded, with their mouth labeled.
    for (const b of this.buckets) {
      const hex = colorHex(b.color);
      const left = b.cx - b.innerHalf;
      const right = b.cx + b.innerHalf;
      const midY = (BUCKETS.mouthY + BUCKETS.floorY) / 2;
      const depth = BUCKETS.floorY - BUCKETS.mouthY;

      statics.push(
        Matter.Bodies.rectangle(left - BUCKETS.wall / 2, midY, BUCKETS.wall, depth, {
          isStatic: true,
          friction: PHYSICS.staticFriction,
          restitution: 0.2,
          label: 'bucketWall',
        }),
        Matter.Bodies.rectangle(right + BUCKETS.wall / 2, midY, BUCKETS.wall, depth, {
          isStatic: true,
          friction: PHYSICS.staticFriction,
          restitution: 0.2,
          label: 'bucketWall',
        }),
        Matter.Bodies.rectangle(b.cx, BUCKETS.floorY, b.innerHalf * 2 + BUCKETS.wall * 2, BUCKETS.wall, {
          isStatic: true,
          friction: PHYSICS.staticFriction,
          restitution: 0.1,
          label: 'bucketFloor',
        }),
      );

      // Bucket visuals: tinted interior + bright rim in the bucket color.
      g.rect(left, BUCKETS.mouthY, b.innerHalf * 2, depth).fill({ color: hex, alpha: 0.16 });
      g.rect(left - BUCKETS.wall, BUCKETS.mouthY, BUCKETS.wall, depth).fill(hex);
      g.rect(right, BUCKETS.mouthY, BUCKETS.wall, depth).fill(hex);
      g.rect(left - BUCKETS.wall, BUCKETS.floorY, b.innerHalf * 2 + BUCKETS.wall * 2, BUCKETS.wall).fill(hex);
    }

    this.physics.add(...statics);
    this.view.staticLayer.addChild(g);
  }

  private drawBar(
    g: Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thickness: number,
    color: number,
  ): void {
    g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: thickness, color, cap: 'round' });
  }

  // --- Ramp (rotatable) ----------------------------------------------------

  private buildRamp(): void {
    this.physics.add(this.ramp);
    this.rampGfx = new Graphics()
      .roundRect(-RAMP.length / 2, -RAMP.thickness / 2, RAMP.length, RAMP.thickness, RAMP.thickness / 2)
      .fill(PALETTE.ramp);
    // A small knob marks it as grabbable.
    this.rampGfx.circle(0, 0, 5).fill(0x1a1a1a);
    this.rampGfx.position.set(RAMP.centerX, RAMP.centerY);
    this.view.sieveLayer.addChild(this.rampGfx);
  }

  setRampAngle(angle: number): void {
    const clamped = Math.max(-RAMP.maxAngle, Math.min(RAMP.maxAngle, angle));
    Matter.Body.setAngle(this.ramp, clamped);
  }

  rampCenter(): { x: number; y: number } {
    return { x: RAMP.centerX, y: RAMP.centerY };
  }

  /** Keep the ramp sprite in sync with its physics angle. */
  syncRamp(): void {
    this.rampGfx.rotation = this.ramp.angle;
  }

  // --- Sieve (resizable — the signature mechanic) --------------------------

  getHalfGap(): number {
    return this.halfGap;
  }

  setHalfGap(value: number): void {
    const clamped = Math.max(SIEVE.minHalfGap, Math.min(SIEVE.maxHalfGap, value));
    if (clamped === this.halfGap && this.sieveBars.length) return;
    this.halfGap = clamped;
    this.rebuildSieve();
  }

  /** World positions of the two gap-edge handles (for pointer hit-testing). */
  handlePositions(): Array<{ x: number; y: number }> {
    return [
      { x: SIEVE.centerX - this.halfGap, y: SIEVE.peakY },
      { x: SIEVE.centerX + this.halfGap, y: SIEVE.peakY },
    ];
  }

  private rebuildSieve(): void {
    for (const bar of this.sieveBars) this.physics.remove(bar);
    this.sieveBars = [];

    const leftInnerX = SIEVE.centerX - this.halfGap;
    const rightInnerX = SIEVE.centerX + this.halfGap;
    const leftOuterX = SIEVE.wallInset;
    const rightOuterX = DESIGN_W - SIEVE.wallInset;

    const leftBar = barBetween(leftInnerX, SIEVE.peakY, leftOuterX, SIEVE.outerY, SIEVE.barThickness, 'sieve');
    const rightBar = barBetween(rightInnerX, SIEVE.peakY, rightOuterX, SIEVE.outerY, SIEVE.barThickness, 'sieve');
    this.sieveBars = [leftBar, rightBar];
    this.physics.add(leftBar, rightBar);

    if (!this.sieveGfx) {
      this.sieveGfx = new Graphics();
      this.handleGfx = new Graphics();
      this.view.sieveLayer.addChild(this.sieveGfx);
      this.view.fxLayer.addChild(this.handleGfx);
    }

    this.sieveGfx.clear();
    this.drawBar(this.sieveGfx, leftInnerX, SIEVE.peakY, leftOuterX, SIEVE.outerY, SIEVE.barThickness, PALETTE.sieve);
    this.drawBar(this.sieveGfx, rightInnerX, SIEVE.peakY, rightOuterX, SIEVE.outerY, SIEVE.barThickness, PALETTE.sieve);

    this.handleGfx.clear();
    for (const h of this.handlePositions()) {
      this.handleGfx.circle(h.x, h.y, 13).fill({ color: PALETTE.handle, alpha: 0.9 });
      this.handleGfx.circle(h.x, h.y, 13).stroke({ width: 2, color: PALETTE.sieve });
    }
  }
}
