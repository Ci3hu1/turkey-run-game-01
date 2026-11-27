// Boot + game loop: fixed 1/60 s steps, requestAnimationFrame rendering.
// ?shot=<name>&seed=<n> stages a screenshot scene instead of the title.
import { VIEW_W, VIEW_H } from './config.js';
import { createGame, updateGame, drawGame } from './scenes.js';
import { createInput, attachInput, attachMouse } from './input.js';
import { stageShot } from './shots.js';
import { drawTitle, drawWorld, drawCaught, drawEscaped } from './render.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const input = createInput();
attachInput(input, window);
attachMouse(input, canvas);

const game = createGame(seed);
let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function describeScene() {
  if (game.scene === 'title') return 'Gobble Dash: title screen. Press Space to run.';
  if (game.scene === 'play') return 'Gobble Dash: Biscuit the turkey is running from Farmer Bram.';
  if (game.scene === 'paused') return 'Gobble Dash: paused.';
  if (game.scene === 'caught') return 'Gobble Dash: caught. Press R to run again.';
  return 'Gobble Dash: escaped! Press R to run again.';
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    updateGame(game, input, STEP);
    acc -= STEP;
  }
  drawGame(game, ctx);
  statusEl.textContent = describeScene();
  requestAnimationFrame(frame);
}

if (shot) {
  // Screenshot mode: stage the scene, render a few frames, signal ready.
  const staged = stageShot(shot, seed);
  if (staged) {
    if (shot === 'cover') {
      // The tense moment: the farmer right on Biscuit's tail.
      staged.world.farmer.gap = 24;
      staged.world.farmer.alert = '!';
    }
    const draw = {
      title: () => drawTitle(ctx, staged.world),
      play: () => drawWorld(ctx, staged.world),
      caught: () => drawCaught(ctx, staged.world),
      escaped: () => drawEscaped(ctx, staged.world),
    }[staged.scene];
    let frames = 0;
    (function shotFrame() {
      draw();
      frames += 1;
      if (frames < 3) requestAnimationFrame(shotFrame);
      else window.__shotReady = true;
    }());
  } else {
    window.__shotReady = true;
  }
} else {
  requestAnimationFrame(frame);
}
