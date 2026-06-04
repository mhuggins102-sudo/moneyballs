/**
 * Game orchestrator for the M0 micro-loop:
 *   STUDY (plan, adjustables live, countdown) → DROP (spawn waves, steer) →
 *   RESOLVE (tally vs. goal, win/lose, play again).
 *
 * This is intentionally a single coordinator class for M0. As systems grow
 * (economy, generator, meta) they'll split out per the architecture in
 * docs/02-tech-plan.md.
 */
import { BUCKETS, LEVEL, PALETTE, SIZES } from '../config.ts';
import { Rng, randomSeed } from '../core/rng.ts';
import { Physics } from '../physics/engine.ts';
import type { View } from '../render/view.ts';
import { Controls } from '../input/controls.ts';
import { Hud } from '../ui/hud.ts';
import { Board } from './board.ts';
import { Ball, rollBall, spawnBall } from './balls.ts';

type Phase = 'study' | 'drop' | 'resolve';

/** Goal = a fraction of the theoretical maximum cash (every ball matched). */
export function computeGoal(): number {
  const avgValue = (SIZES.S.value + SIZES.M.value + SIZES.L.value) / 3;
  return Math.round(LEVEL.totalBalls * avgValue * LEVEL.goalFraction);
}

export class Game {
  private physics = new Physics();
  private board: Board;
  private hud: Hud;
  private balls: Ball[] = [];
  private spawnRng: Rng;

  private phase: Phase = 'study';
  private phaseT = 0; // ms elapsed in the current phase
  private spawnElapsed = 0;
  private spawnedCount = 0;
  private settleElapsed = 0;

  private cash = 0;
  private readonly goal = computeGoal();
  private readonly spawnInterval = (LEVEL.dropSeconds * 1000) / LEVEL.totalBalls;

  constructor(private view: View) {
    // Fixed seed for the layout so the board is identical every run (M0).
    const layoutRng = new Rng(0x5eed);
    this.spawnRng = new Rng(randomSeed());
    this.board = new Board(this.physics, this.view, layoutRng);
    this.board.build();
    new Controls(this.view, this.board);
    this.hud = new Hud(this.view);
    this.hud.setGoal(this.goal);
  }

  start(): void {
    this.enterStudy();
    this.view.app.ticker.add((ticker) => this.update(ticker.deltaMS));
  }

  // --- Phase transitions ---------------------------------------------------

  private enterStudy(): void {
    this.phase = 'study';
    this.phaseT = 0;
    this.cash = 0;
    this.hud.setCash(0);
    this.hud.hideMessage();
    this.hud.setPhase('STUDY — plan your routes');
    this.hud.setButton('DROP NOW', 300, 112, () => this.enterDrop());
  }

  private enterDrop(): void {
    this.phase = 'drop';
    this.phaseT = 0;
    this.spawnElapsed = 0;
    this.spawnedCount = 0;
    this.settleElapsed = 0;
    this.hud.hideButton();
    this.hud.setPhase('DROP — steer the cascade!');
  }

  private enterResolve(): void {
    this.phase = 'resolve';
    this.phaseT = 0;
    this.clearBalls();
    const won = this.cash >= this.goal;
    this.hud.setPhase(won ? 'LEVEL CLEARED' : 'MISSED THE GOAL');
    this.hud.showMessage(
      won ? `CLEARED!\n$${this.cash} / $${this.goal}` : `$${this.cash} / $${this.goal}`,
      won ? PALETTE.good : PALETTE.bad,
    );
    this.hud.setButton('PLAY AGAIN', 300, 600, () => {
      this.spawnRng = new Rng(randomSeed());
      this.enterStudy();
    });
  }

  // --- Main loop -----------------------------------------------------------

  private update(dtMs: number): void {
    this.phaseT += dtMs;

    if (this.phase === 'study') {
      const remaining = LEVEL.studySeconds - this.phaseT / 1000;
      this.hud.setTimer(remaining);
      if (remaining <= 0) this.enterDrop();
    } else if (this.phase === 'drop') {
      this.updateDrop(dtMs);
    }

    this.physics.step(dtMs);
    this.syncBalls();
    this.board.syncRamp();
    this.collectAndDrain();
  }

  private updateDrop(dtMs: number): void {
    this.spawnElapsed += dtMs;

    while (
      this.spawnedCount < LEVEL.totalBalls &&
      this.spawnElapsed >= this.spawnedCount * this.spawnInterval
    ) {
      this.spawnOne();
    }

    const spawningDone =
      this.spawnedCount >= LEVEL.totalBalls || this.spawnElapsed / 1000 >= LEVEL.dropSeconds;

    if (!spawningDone) {
      this.hud.setTimer(LEVEL.dropSeconds - this.spawnElapsed / 1000);
    } else {
      this.hud.setTimer(0);
      this.settleElapsed += dtMs;
      if (this.balls.length === 0 || this.settleElapsed / 1000 >= LEVEL.settleSeconds) {
        this.enterResolve();
      }
    }
  }

  private spawnOne(): void {
    const { color, size } = rollBall(this.spawnRng);
    const x = this.spawnRng.range(260, 340);
    const ball = spawnBall(this.physics, this.view, color, size, x, -16);
    this.balls.push(ball);
    this.spawnedCount++;
  }

  private syncBalls(): void {
    for (const b of this.balls) {
      b.gfx.position.set(b.body.position.x, b.body.position.y);
      b.gfx.rotation = b.body.angle;
    }
  }

  /** Award matches at the bucket floor; drop lost balls that fall past it. */
  private collectAndDrain(): void {
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      const { x, y } = b.body.position;

      if (y > BUCKETS.floorY + 50) {
        this.removeBall(i); // missed every bucket
        continue;
      }

      // Caught once the ball is resting on a bucket floor (top surface is
      // floorY - wall/2). Accounts for floor thickness so matches register.
      if (y + b.radius >= BUCKETS.floorY - BUCKETS.wall / 2 - 2) {
        const bucket = this.board.buckets.find((bk) => Math.abs(x - bk.cx) <= bk.innerHalf);
        if (bucket) {
          if (bucket.color === b.color) {
            this.cash += b.value;
            this.hud.setCash(this.cash);
          }
          this.removeBall(i);
        }
      }
    }
  }

  private removeBall(index: number): void {
    const b = this.balls[index];
    this.physics.remove(b.body);
    b.gfx.destroy();
    this.balls.splice(index, 1);
  }

  private clearBalls(): void {
    for (let i = this.balls.length - 1; i >= 0; i--) this.removeBall(i);
  }
}
