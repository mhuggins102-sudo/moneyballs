/**
 * Minimal heads-up display: cash vs. goal, the phase timer, and a single
 * context button (Drop Now / Play Again), plus a center result message.
 * A full juice/UI pass is M1; this is just enough to play a complete loop.
 */
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { DESIGN_W, PALETTE } from '../config.ts';
import type { View } from '../render/view.ts';

const labelStyle = new TextStyle({ fill: PALETTE.textDim, fontFamily: 'sans-serif', fontSize: 22, fontWeight: '600' });
const valueStyle = new TextStyle({ fill: PALETTE.text, fontFamily: 'sans-serif', fontSize: 30, fontWeight: '700' });
const bigStyle = new TextStyle({ fill: PALETTE.text, fontFamily: 'sans-serif', fontSize: 38, fontWeight: '800' });

export class Hud {
  private cashText: Text;
  private goalText: Text;
  private timerText: Text;
  private phaseText: Text;
  private centerMsg: Text;
  private button: Container;
  private buttonLabel: Text;
  private onClick: (() => void) | null = null;

  constructor(view: View) {
    const layer = view.uiLayer;

    this.cashText = new Text({ text: '$0', style: valueStyle });
    this.cashText.position.set(24, 20);

    this.goalText = new Text({ text: 'GOAL $0', style: labelStyle });
    this.goalText.anchor.set(1, 0);
    this.goalText.position.set(DESIGN_W - 24, 26);

    this.timerText = new Text({ text: '0:00', style: bigStyle });
    this.timerText.anchor.set(0.5, 0);
    this.timerText.position.set(DESIGN_W / 2, 14);

    this.phaseText = new Text({ text: '', style: labelStyle });
    this.phaseText.anchor.set(0.5, 0);
    this.phaseText.position.set(DESIGN_W / 2, 58);

    this.centerMsg = new Text({ text: '', style: bigStyle });
    this.centerMsg.anchor.set(0.5, 0.5);
    this.centerMsg.position.set(DESIGN_W / 2, 470);
    this.centerMsg.visible = false;

    // Context button.
    this.button = new Container();
    const bg = new Graphics().roundRect(-110, -32, 220, 64, 14).fill(PALETTE.sieve);
    this.buttonLabel = new Text({ text: '', style: new TextStyle({ fill: 0x0d1117, fontFamily: 'sans-serif', fontSize: 26, fontWeight: '800' }) });
    this.buttonLabel.anchor.set(0.5);
    this.button.addChild(bg, this.buttonLabel);
    this.button.eventMode = 'static';
    this.button.cursor = 'pointer';
    this.button.visible = false;
    this.button.on('pointertap', () => this.onClick?.());

    layer.addChild(this.cashText, this.goalText, this.timerText, this.phaseText, this.centerMsg, this.button);
  }

  setCash(n: number): void {
    this.cashText.text = `$${n}`;
  }

  setGoal(n: number): void {
    this.goalText.text = `GOAL $${n}`;
  }

  setTimer(seconds: number): void {
    const s = Math.max(0, Math.ceil(seconds));
    this.timerText.text = `0:${s.toString().padStart(2, '0')}`;
  }

  setPhase(text: string): void {
    this.phaseText.text = text;
  }

  showMessage(text: string, color: number): void {
    this.centerMsg.text = text;
    this.centerMsg.style.fill = color;
    this.centerMsg.visible = true;
  }

  hideMessage(): void {
    this.centerMsg.visible = false;
  }

  setButton(label: string, x: number, y: number, onClick: () => void): void {
    this.buttonLabel.text = label;
    this.button.position.set(x, y);
    this.onClick = onClick;
    this.button.visible = true;
  }

  hideButton(): void {
    this.button.visible = false;
    this.onClick = null;
  }
}
