/**
 * Matter.js world setup + fixed-timestep stepping.
 *
 * Tuning lives in config.PHYSICS; this module only wires it up and enforces the
 * velocity cap that keeps the simulation readable and deterministic.
 */
import Matter from 'matter-js';
import { PHYSICS } from '../config.ts';

export class Physics {
  readonly engine: Matter.Engine;
  readonly world: Matter.World;
  private accumulator = 0;

  constructor() {
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: PHYSICS.gravityY, scale: PHYSICS.gravityScale },
    });
    this.world = this.engine.world;
  }

  add(...bodies: Matter.Body[]): void {
    Matter.Composite.add(this.world, bodies);
  }

  remove(body: Matter.Body): void {
    Matter.Composite.remove(this.world, body);
  }

  /** Advance the simulation by real elapsed time using fixed sub-steps. */
  step(elapsedMs: number): void {
    // Guard against huge frame gaps (tab switch) so we never spiral.
    this.accumulator += Math.min(elapsedMs, 100);
    const dt = PHYSICS.fixedStepMs;
    while (this.accumulator >= dt) {
      this.clampVelocities();
      Matter.Engine.update(this.engine, dt);
      this.accumulator -= dt;
    }
  }

  /** Cap speed so nothing teleports through walls or flies off unpredictably. */
  private clampVelocities(): void {
    const max = PHYSICS.maxSpeed;
    const max2 = max * max;
    for (const body of this.world.bodies) {
      if (body.isStatic) continue;
      const v = body.velocity;
      const speed2 = v.x * v.x + v.y * v.y;
      if (speed2 > max2) {
        const scale = max / Math.sqrt(speed2);
        Matter.Body.setVelocity(body, { x: v.x * scale, y: v.y * scale });
      }
    }
  }
}
