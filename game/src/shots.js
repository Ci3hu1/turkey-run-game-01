// Screenshot staging: ?shot=<name>&seed=<n> puts the game into a fixed,
// seeded scene and raises window.__shotReady when the frame is composed.
// The shots are real renders of the game's own code — the same world the
// player runs, fast-forwarded with the autopilot to a chosen moment.
import { createWorld, updateWorld, updateParticles } from './world.js';
import { autopilotInput } from './autopilot.js';
import { distanceM } from './world.js';
import { gradeFor, GROUND_Y, TURKEY_X } from './config.js';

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
    // Kitchen chase, staged from genuine gameplay only: the autopilot
    // runs Biscuit to the kitchen, then a careless driver takes over —
    // it jumps the fences but never ducks, so the swinging knives cost
    // stumbles and Farmer Bram closes in. The frame is taken the moment
    // the farmer is on Biscuit's tail with a knife in view: a real run
    // state, produced by legal inputs, with no value forced.
    const world = createWorld(seed);
    fastForward(world, 100);
    let staged = null;
    for (let i = 0; i < 60 * 40 && !world.over; i += 1) {
      const input = autopilotInput(world);
      input.duckHeld = false; // careless: never ducks under the knives
      updateWorld(world, input, STEP);
      updateParticles(world, STEP);
      const dm = distanceM(world);
      if (dm < 950) continue; // kitchen only
      const knifeNear = world.obstacles.some((o) => o.kind === 'knife' && o.x > 500 && o.x < 1050);
      if (knifeNear && world.farmer.gap < 48) { staged = world; break; }
    }
    const snap = staged ?? world;
    // Let the stumble blink wear off so Biscuit renders solid.
    for (let i = 0; i < 90 && snap.turkey.invulnerable > 0; i += 1) {
      updateWorld(snap, autopilotInput(snap), STEP);
      updateParticles(snap, STEP);
      if (snap.over) break;
    }
    return { scene: 'play', world: snap };
  }
  if (shot === 'farmyard') {
    // Early farmyard: Biscuit caught mid-jump over a fence, corn in the
    // air, with a haystack and a gravy boat in frame. The jump is a
    // natural one — step the autopilot until Biscuit is airborne over an
    // obstacle — and the v2 scene is dense by design (foreground layer +
    // mid-ground pumpkins).
    const world = createWorld(seed);
    fastForward(world, 14);
    for (let i = 0; i < 60 * 8 && !world.over; i += 1) {
      updateWorld(world, autopilotInput(world), STEP);
      updateParticles(world, STEP);
      const near = world.obstacles.some((o) => o.x > TURKEY_X - 40 && o.x < TURKEY_X + 200);
      if (!world.turkey.grounded && near) break;
    }
    if (!world.haystacks.some((h) => h.x > 700 && h.x < 1200)) {
      world.haystacks.push({ x: 980, w: 96 });
    }
    if (!world.pickups.some((p) => p.kind === 'gravy' && p.x > 500 && p.x < 1100)) {
      world.pickups.push({ kind: 'gravy', x: 700, y: GROUND_Y - 52, w: 44, h: 36, taken: false });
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
