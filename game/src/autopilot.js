// Autopilot: plays Biscuit's run the way a good player would — jump the
// fences, duck the knives, spend a decoy when the farmer closes in, hide
// in a haystack when he is on Biscuit's tail. It drives the title screen's
// attract mode, and the headless tests prove with it that a run is winnable.
import { GROUND_Y, PHYSICS, TURKEY_X, speedAt } from './config.js';
import { distanceM, nearHaystack } from './world.js';

export function autopilotInput(w) {
  const input = {
    jumpPressed: false, jumpHeld: false, duckHeld: false,
    decoyPressed: false, hidePressed: false, clickDecoy: false,
  };
  const t = w.turkey;
  if (w.over || t.hidden) return input;
  const speed = speedAt(distanceM(w));
  const front = TURKEY_X + PHYSICS.width;

  // Nearest obstacle still overlapping or ahead of Biscuit. An obstacle
  // counts as past only once its far edge is behind Biscuit's tail —
  // a knife at the turkey's chest is still a knife.
  let next = null;
  for (const ob of w.obstacles) {
    if (ob.x + ob.w < TURKEY_X - 10) continue;
    if (!next || ob.x < next.x) next = ob;
  }

  if (next) {
    const dist = next.x - front;
    // Jump by time-to-arrival: 0.30 s before the front reaches Biscuit.
    // That puts the jump's apex over the obstacle and lands past its far edge.
    const tta = dist / speed;
    if (next.kind === 'knife') {
      // Duck under the blade whenever one is near: it can swing down
      // while Biscuit is underneath, and ducking costs nothing.
      if (t.grounded && dist < 300) input.duckHeld = true;
    } else if (t.grounded && tta < 0.30 && tta > -0.1) {
      input.jumpPressed = true;
    }
  }

  // Spend a decoy when the farmer is close, hide when he is on our tail.
  if (w.farmer.gap < 28 && w.decoys > 0 && w.farmer.state === 'chase') {
    input.decoyPressed = true;
  } else if (w.farmer.gap < 35 && nearHaystack(w) && t.grounded) {
    input.hidePressed = true;
  }
  return input;
}