// Screenshot staging: ?shot=<name>&seed=<n> puts the game into a fixed,
// seeded scene and raises window.__shotReady when the frame is composed.
// The shots are real renders of the game's own code — the same world the
// player runs, fast-forwarded with the autopilot to a chosen moment.
import { createWorld, updateWorld, updateParticles } from './world.js';
import { autopilotInput } from './autopilot.js';
import { distanceM } from './world.js';
import { gradeFor, GROUND_Y } from './config.js';

const STEP = 1 / 60;

function fastForward(world, seconds) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    updateWorld(world, autopilotInput(world), STEP);
    updateParticles(world, STEP);
    if (world.over) break;
  }
  return world;
}

export function stageShot(shot, seed) {
  // Returns { game-like world, scene } for the shot, or null for unknown shots.
  if (shot === 'title') {
    const demo = createWorld(seed);
    fastForward(demo, 6);
    return { scene: 'title', world: demo };
  }
  if (shot === 'cover') {
    // Kitchen chase: mid-run, the farmer close, a knife swinging overhead.
    const world = createWorld(seed);
    fastForward(world, 118);
    return { scene: 'play', world };
  }
  if (shot === 'farmyard') {
    // Early farmyard: Biscuit caught mid-jump over a fence, corn in the air.
    const world = createWorld(seed);
    fastForward(world, 14);
    const fence = world.obstacles.find((o) => (o.kind === 'fence' || o.kind === 'pumpkin') && o.x > 380 && o.x < 900);
    if (fence && world.turkey.grounded) {
      world.turkey.vy = -500;
      world.turkey.grounded = false;
      world.turkey.y = GROUND_Y - 64 - 90; // mid-jump, above the fence
    }
    return { scene: 'play', world };
  }
  if (shot === 'escaped') {
    const world = createWorld(seed);
    fastForward(world, 400);
    if (!world.over || world.outcome !== 'escaped') return null;
    world.grade = gradeFor(world.feathers, world.timer, world.stumbled);
    return { scene: 'escaped', world };
  }
  if (shot === 'caught') {
    const world = createWorld(seed + 55);
    // Deliberately clumsy run: never jump, so the farmer catches Biscuit.
    for (let i = 0; i < 60 * 60; i += 1) {
      updateWorld(world, {
        jumpPressed: false, jumpHeld: false, duckHeld: false,
        decoyPressed: false, hidePressed: false, clickDecoy: false,
      }, STEP);
      if (world.over) break;
    }
    if (!world.over) return null;
    return { scene: 'caught', world };
  }
  return null;
}

export { distanceM };
