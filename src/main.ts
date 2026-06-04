/**
 * Bootstrap: spin up the Pixi view, then start the game's core loop.
 */
import { View } from './render/view.ts';
import { Game } from './game/Game.ts';

async function main(): Promise<void> {
  const parent = document.getElementById('app');
  if (!parent) throw new Error('#app container not found');

  const view = new View();
  await view.init(parent);

  const game = new Game(view);
  game.start();
}

void main();
