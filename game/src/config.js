// Gobble Dash — configuration: every tuning number lives here.
// Biscuit the turkey runs 1600 m from the farmyard to the forest gate
// before the oven timer runs out, while Farmer Bram closes in behind.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const TURKEY_X = 300;
export const PX_PER_M = 50; // 50 px of world = 1 m of distance

export const GOAL_M = 1600;
export const OVEN_TIMER_S = 210; // dinner bell rings at 0; then the farmer is enraged
export const FEATHERS_START = 3;
export const DECOYS_START = 3;
export const DECOYS_MAX = 5;

// Stages by distance (m). The run gets harder farmyard -> kitchen.
export const STAGES = [
  { id: 'farmyard', name: 'FARMYARD', from: 0, to: 400, sky: ['#ffd98a', '#ff9e5e'], ground: '#b97a3a' },
  { id: 'cornfield', name: 'CORNFIELD', from: 400, to: 900, sky: ['#ffe6a3', '#f2a541'], ground: '#a86f2c' },
  { id: 'kitchen', name: 'THE KITCHEN', from: 900, to: 1450, sky: ['#e8b06a', '#8a4b2d'], ground: '#6e3f22' },
  { id: 'forest', name: 'FOREST GATE', from: 1450, to: 1600, sky: ['#f7c46b', '#5d7a4a'], ground: '#4d5c33' },
];

// Player physics (px, seconds).
export const PHYSICS = {
  gravity: 2200,
  jumpVelocity: 950,
  duckHeight: 34,
  standHeight: 64,
  width: 56,
  coyoteTime: 0.12,
  jumpBuffer: 0.12,
  invulnerableTime: 1.2,
  hideTime: 2.5,
};

// Speed curve (px/s): the world scrolls, Biscuit stays near TURKEY_X.
// v2: a steeper ramp — the run gets genuinely faster, so late-stage
// timing windows tighten and a good run can still stumble.
export const SPEED = { base: 395, perMetre: 0.13, max: 690, mudFactor: 0.45 };

// The farmer behind Biscuit, in metres of gap. 0 = caught.
export const FARMER = {
  gapStart: 60,
  gapMax: 90,
  regenPerSec: 2.0, // clean running pulls away
  stumbleLoss: 25, // metres lost per hit
  mudLoss: 8,
  decoyGain: 35, // metres won by a gobble decoy
  decoyGainEnraged: 15,
  hideGain: 40,
  enragedDecay: 2.5, // metres/s lost while the farmer is enraged
  pauseAfterDecoy: 2.5, // seconds the farmer stands and looks
};

// Obstacles. kind, height (px), width (px), the verb that beats it.
export const OBSTACLES = {
  fence: { h: 72, w: 26, verb: 'jump', stages: ['farmyard', 'cornfield'] },
  pumpkin: { h: 54, w: 62, verb: 'jump', stages: ['farmyard', 'cornfield', 'forest'] },
  bale: { h: 92, w: 78, verb: 'jump', stages: ['cornfield'] },
  cornwall: { h: 122, w: 30, verb: 'jump', stages: ['cornfield'] },
  knife: { h: 150, w: 30, verb: 'duck', stages: ['kitchen'], swing: true },
  grate: { h: 26, w: 130, verb: 'jump', stages: ['kitchen'], floor: true },
  pin: { h: 34, w: 84, verb: 'jump', stages: ['kitchen'] },
  mud: { h: 10, w: 150, verb: 'jump', stages: ['farmyard', 'cornfield'], floor: true, soft: true },
  // v2 hazards: a rake left tines-up in the yard, and a spring trap the
  // farmer sets on the run — both jumped, never ducked under.
  rake: { h: 58, w: 76, verb: 'jump', stages: ['farmyard', 'cornfield', 'forest'] },
  trap: { h: 16, w: 96, verb: 'jump', stages: ['farmyard', 'cornfield', 'kitchen'], floor: true },
};

// Pickups.
export const PICKUPS = {
  corn: { score: 50, w: 34, h: 44 },
  pie: { score: 100, w: 40, h: 30 },
  feather: { score: 25, w: 30, h: 40 }, // golden feather: +1 decoy
  gravy: { score: 150, w: 44, h: 36 }, // gravy boat: greases Biscuit (see powerups.js)
};

// Gravy power-up: while it lasts Biscuit is greased — the farmer slips,
// the gap regenerates twice as fast, and Biscuit glows gold.
export const GRAVY_DURATION_S = 6;
export const GRAVY_GAP_BONUS = 15;

// Scoring.
export const SCORE = {
  perMetre: 10,
  timeBonusPerSec: 20, // leftover oven timer at the gate
  ghostMultiplier: 1.5, // escaped without a single stumble
};

export function stageAt(distanceM) {
  for (const s of STAGES) if (distanceM >= s.from && distanceM < s.to) return s;
  return STAGES[STAGES.length - 1];
}

export function speedAt(distanceM) {
  return Math.min(SPEED.max, SPEED.base + distanceM * SPEED.perMetre);
}

export function gradeFor(feathersLeft, timeLeftS, stumbled) {
  if (feathersLeft >= 3 && timeLeftS > 30) return 'S';
  if (feathersLeft >= 2) return 'A';
  if (feathersLeft >= 1) return 'B';
  return 'C';
}
