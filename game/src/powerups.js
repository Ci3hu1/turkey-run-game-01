// The gravy-boat power-up: Biscuit's one visible boost, and the new
// mechanic v2 adds to the screenshots. A gravy boat sits on the run about
// every 520 m; drinking it greases Biscuit for GRAVY_DURATION_S seconds:
// the farmer slips (a chunk of gap at once), the gap then regenerates
// twice as fast, Biscuit glows gold and leaves a golden trail, and the
// HUD shows a GRAVY countdown chip. Pure logic — no DOM — so the same
// code runs in the browser and in the headless tests.
import { GRAVY_DURATION_S, GRAVY_GAP_BONUS, PICKUPS, GROUND_Y } from './config.js';

export const GRAVY_SPACING_M = 520;

export function gravyActive(w) {
  return w.gravyTimer > 0;
}

export function gravySecondsLeft(w) {
  return Math.max(0, Math.ceil(w.gravyTimer));
}

export function collectGravy(w) {
  // Returns the gap bonus; the world applies it (capped at the max gap).
  w.gravyTimer = GRAVY_DURATION_S;
  w.gravyEaten += 1;
  w.pickupScore += PICKUPS.gravy.score;
  w.events.push('gravy');
  return GRAVY_GAP_BONUS;
}

export function updateGravy(w, dt) {
  if (w.gravyTimer > 0) w.gravyTimer = Math.max(0, w.gravyTimer - dt);
}

export function maybeSpawnGravy(w, x, distanceM) {
  // One gravy boat per spacing, on the ground where the run collects it.
  if (distanceM - w.lastGravyM < GRAVY_SPACING_M) return;
  w.lastGravyM = distanceM;
  w.pickups.push({
    kind: 'gravy', x, y: GROUND_Y - 52,
    w: PICKUPS.gravy.w, h: PICKUPS.gravy.h, taken: false,
  });
}
