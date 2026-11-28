// Farmer Bram: he chases from behind the screen, and the gap in metres
// between him and Biscuit is the run's real health bar.
// States: chase (closing when Biscuit stumbles), investigate (a gobble decoy
// holds him still, staring at the wrong haystack), search (after Biscuit
// hides, he runs past, confused), enraged (the dinner bell rang: he sprints).
import { FARMER } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.gapStart,
    state: 'chase', // chase | investigate | search | enraged
    stateTimer: 0,
    enraged: false,
    bobCycle: 0,
    alert: null, // '!' when closing fast, '?' when fooled
  };
}

export function farmerUpdate(f, dt, events) {
  // events: { stumbled, mud, decoy, hid, runningClean }
  f.bobCycle += dt * 9;
  f.stateTimer = Math.max(0, f.stateTimer - dt);

  if (f.state === 'investigate' || f.state === 'search') {
    if (f.stateTimer <= 0) { f.state = f.enraged ? 'enraged' : 'chase'; f.alert = null; }
    return; // stood still while fooled: the gap grows in world.js instead
  }

  if (events.stumbled) f.gap -= FARMER.stumbleLoss;
  if (events.mud) f.gap -= FARMER.mudLoss;
  if (events.decoy) {
    f.state = 'investigate';
    f.stateTimer = FARMER.pauseAfterDecoy;
    f.alert = '?';
    f.gap += f.enraged ? FARMER.decoyGainEnraged : FARMER.decoyGain;
    if (f.gap > FARMER.gapMax) f.gap = FARMER.gapMax;
    return;
  }
  if (events.hid) {
    f.state = 'search';
    f.stateTimer = 1.6;
    f.alert = '?';
    f.gap += FARMER.hideGain;
    if (f.gap > FARMER.gapMax) f.gap = FARMER.gapMax;
    return;
  }

  if (f.enraged) {
    f.state = 'enraged';
    f.gap -= FARMER.enragedDecay * dt;
    f.alert = '!';
  } else if (events.runningClean) {
    // Greased Biscuit pulls away twice as fast.
    f.gap += FARMER.regenPerSec * (events.gravyBoost ? 2 : 1) * dt;
    f.alert = null;
  }
  if (f.gap > FARMER.gapMax) f.gap = FARMER.gapMax;
}

export function farmerEnrage(f) {
  if (f.enraged) return;
  f.enraged = true;
  if (f.state === 'chase') f.state = 'enraged';
}

export function farmerCaught(f) {
  return f.gap <= 0;
}
