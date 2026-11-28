// Game flow: title (with an attract-mode demo run behind it) -> play ->
// caught / escaped -> restart. The scene owns the world, the sounds and
// the grade; rendering lives in render.js.
import { GOAL_M, gradeFor } from './config.js';
import { createWorld, updateWorld, updateParticles, distanceM } from './world.js';
import { autopilotInput } from './autopilot.js';
import { createAudio, sfx, musicStep } from './audio.js';
import { endStepInput } from './input.js';
import {
  drawTitle, drawWorld, drawCaught, drawEscaped, drawPaused,
} from './render.js';

export function createGame(seed) {
  return {
    scene: 'title', // title | play | paused | caught | escaped
    world: createWorld(seed),
    demo: createWorld(seed + 101),
    audio: createAudio(),
    seed,
  };
}

export function startRun(game) {
  game.world = createWorld(game.seed + Math.floor(Math.random() * 100000));
  game.scene = 'play';
  sfx.start(game.audio);
}

function playSounds(game, events) {
  const a = game.audio;
  if (events.includes('pickup')) sfx.pickup(a);
  if (events.includes('feather')) sfx.feather(a);
  if (events.includes('stumble')) sfx.stumble(a);
  if (events.includes('gobble')) sfx.gobble(a);
  if (events.includes('gravy')) sfx.gravy(a);
  if (events.includes('hide')) sfx.hide(a);
  if (events.includes('bell')) sfx.bell(a);
  if (events.includes('land')) sfx.land(a);
  if (events.includes('caught')) sfx.caught(a);
  if (events.includes('escaped')) sfx.win(a);
}

export function updateGame(game, input, dt) {
  if (input.mutePressed) game.audio.muted = !game.audio.muted;

  if (game.scene === 'title') {
    // Attract mode: the autopilot plays a demo run behind the title.
    const demoInput = autopilotInput(game.demo);
    updateWorld(game.demo, demoInput, dt);
    updateParticles(game.demo, dt);
    if (game.demo.over) game.demo = createWorld(game.seed + 101);
    if (input.anyPressed || input.clickX !== null || input.jumpPressed) {
      startRun(game);
    }
    musicStep(game.audio, dt);
    endStepInput(input);
    return;
  }

  if (game.scene === 'play') {
    if (input.pausePressed) {
      game.scene = 'paused';
      endStepInput(input);
      return;
    }
    // Click on the field during play = a gobble decoy at that spot.
    if (input.clickX !== null) input.clickDecoy = true;
    updateWorld(game.world, input, dt);
    updateParticles(game.world, dt);
    playSounds(game, game.world.events);
    musicStep(game.audio, dt);
    if (game.world.over) {
      if (game.world.outcome === 'escaped') {
        game.world.grade = gradeFor(game.world.feathers, game.world.timer, game.world.stumbled);
        game.scene = 'escaped';
      } else {
        game.scene = 'caught';
      }
    }
    endStepInput(input);
    return;
  }

  if (game.scene === 'paused') {
    if (input.pausePressed || input.jumpPressed) game.scene = 'play';
    endStepInput(input);
    return;
  }

  // caught / escaped: R, Enter, Space or a click runs again.
  if (input.restartPressed || input.jumpPressed || input.clickX !== null) {
    startRun(game);
  }
  endStepInput(input);
}

export function drawGame(game, ctx) {
  if (game.scene === 'title') drawTitle(ctx, game.demo);
  else if (game.scene === 'play') drawWorld(ctx, game.world);
  else if (game.scene === 'paused') { drawWorld(ctx, game.world); drawPaused(ctx); }
  else if (game.scene === 'caught') drawCaught(ctx, game.world);
  else drawEscaped(ctx, game.world);
}

export { distanceM, GOAL_M };
