/**
 * PixiJS application + responsive portrait scaling.
 *
 * Everything is authored in DESIGN_W x DESIGN_H logical units inside `root`,
 * which is uniformly scaled and centered to fit the device's portrait screen.
 */
import { Application, Container, Graphics } from 'pixi.js';
import { DESIGN_W, DESIGN_H, PALETTE } from '../config.ts';

export class View {
  readonly app: Application;
  /** World-space root, scaled to the screen. */
  readonly root = new Container();
  /** Static geometry (walls, pegs, buckets). Drawn once. */
  readonly staticLayer = new Container();
  /** Sieve graphics, redrawn when resized by the player. */
  readonly sieveLayer = new Container();
  /** Live balls + particles. */
  readonly ballLayer = new Container();
  /** Adjustable-object handles + ghost hints. */
  readonly fxLayer = new Container();
  /** HUD: text + buttons, also inside root so it scales with the board. */
  readonly uiLayer = new Container();

  constructor() {
    this.app = new Application();
  }

  async init(parent: HTMLElement): Promise<void> {
    await this.app.init({
      background: PALETTE.bg,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      width: window.innerWidth,
      height: window.innerHeight,
    });
    parent.appendChild(this.app.canvas);

    // A subtle border framing the playfield.
    const frame = new Graphics()
      .rect(0, 0, DESIGN_W, DESIGN_H)
      .stroke({ width: 2, color: PALETTE.wall, alpha: 0.6 });

    this.root.addChild(frame, this.staticLayer, this.sieveLayer, this.ballLayer, this.fxLayer, this.uiLayer);
    this.app.stage.addChild(this.root);

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.app.renderer.resize(w, h);
    const scale = Math.min(w / DESIGN_W, h / DESIGN_H);
    this.root.scale.set(scale);
    this.root.position.set((w - DESIGN_W * scale) / 2, (h - DESIGN_H * scale) / 2);
  }

  /** Convert a client (screen) point to design/world coordinates. */
  toWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.app.canvas.getBoundingClientRect();
    const scale = this.root.scale.x;
    return {
      x: (clientX - rect.left - this.root.position.x) / scale,
      y: (clientY - rect.top - this.root.position.y) / scale,
    };
  }
}
