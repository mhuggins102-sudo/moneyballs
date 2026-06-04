/**
 * Pointer/touch controls for the two M0 adjustables:
 *   - drag near the ramp to rotate it
 *   - drag either gap handle to resize the sieve
 *
 * Authored in world coordinates via View.toWorld so it behaves identically at
 * any screen size. One active drag at a time is plenty for the M0 feel test.
 */
import { RAMP, SIEVE } from '../config.ts';
import type { Board } from '../game/board.ts';
import type { View } from '../render/view.ts';

type Grab = 'ramp' | 'sieve' | null;

const HANDLE_GRAB_R = 30;
const RAMP_GRAB_R = RAMP.length / 2 + 26;

export class Controls {
  private grab: Grab = null;

  constructor(
    private view: View,
    private board: Board,
  ) {
    const canvas = view.app.canvas;
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onUp);
    canvas.addEventListener('pointerleave', this.onUp);
  }

  private onDown = (e: PointerEvent): void => {
    const p = this.view.toWorld(e.clientX, e.clientY);

    for (const h of this.board.handlePositions()) {
      if (Math.hypot(p.x - h.x, p.y - h.y) <= HANDLE_GRAB_R) {
        this.grab = 'sieve';
        this.apply(p.x, p.y);
        return;
      }
    }

    const rc = this.board.rampCenter();
    if (Math.hypot(p.x - rc.x, p.y - rc.y) <= RAMP_GRAB_R) {
      this.grab = 'ramp';
      this.apply(p.x, p.y);
    }
  };

  private onMove = (e: PointerEvent): void => {
    if (!this.grab) return;
    const p = this.view.toWorld(e.clientX, e.clientY);
    this.apply(p.x, p.y);
  };

  private onUp = (): void => {
    this.grab = null;
  };

  private apply(wx: number, wy: number): void {
    if (this.grab === 'sieve') {
      this.board.setHalfGap(Math.abs(wx - SIEVE.centerX));
    } else if (this.grab === 'ramp') {
      const rc = this.board.rampCenter();
      let angle = Math.atan2(wy - rc.y, wx - rc.x);
      // Fold into [-90deg, 90deg] since the bar is symmetric.
      if (angle > Math.PI / 2) angle -= Math.PI;
      if (angle < -Math.PI / 2) angle += Math.PI;
      this.board.setRampAngle(angle);
    }
  }
}
