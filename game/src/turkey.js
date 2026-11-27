// Biscuit the turkey: jump, duck-slide, stumble, hide in a haystack.
// Pure logic (no DOM): the same code runs in the browser and in tests.
import { GROUND_Y, PHYSICS, TURKEY_X } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - PHYSICS.standHeight, // top of the hitbox
    vy: 0,
    grounded: true,
    ducking: false,
    hidden: false,
    hideTimer: 0,
    invulnerable: 0,
    coyote: 0,
    jumpBuffer: 0,
    runCycle: 0, // leg animation phase
    stumbleTimer: 0,
  };
}

export function turkeyHeight(t) {
  return t.ducking ? PHYSICS.duckHeight : PHYSICS.standHeight;
}

export function turkeyBox(t) {
  const h = turkeyHeight(t);
  return { x: t.x, y: t.y, w: PHYSICS.width, h };
}

export function updateTurkey(t, input, dt, speed) {
  if (t.hidden) {
    t.hideTimer -= dt;
    if (t.hideTimer <= 0) t.hidden = false;
    return;
  }
  if (input.jumpPressed) t.jumpBuffer = PHYSICS.jumpBuffer;
  else t.jumpBuffer = Math.max(0, t.jumpBuffer - dt);

  t.ducking = input.duckHeld && t.grounded;

  // Ducking on the ground is a slide: snap down at once, so the head
  // clears a swinging blade the same step the player ducks.
  if (t.ducking && t.grounded) t.y = GROUND_Y - PHYSICS.duckHeight;

  if (t.grounded) t.coyote = PHYSICS.coyoteTime;
  else t.coyote = Math.max(0, t.coyote - dt);

  if (t.jumpBuffer > 0 && (t.grounded || t.coyote > 0) && !t.ducking) {
    t.vy = -PHYSICS.jumpVelocity;
    t.grounded = false;
    t.coyote = 0;
    t.jumpBuffer = 0;
    t.ducking = false;
  }

  t.vy += PHYSICS.gravity * dt;
  t.y += t.vy * dt;
  const floorY = GROUND_Y - turkeyHeight(t);
  if (t.y >= floorY) {
    if (!t.grounded && t.vy > 500) t.landedHard = true;
    t.y = floorY;
    t.vy = 0;
    t.grounded = true;
  } else {
    t.grounded = false;
  }

  t.runCycle += dt * (speed / 40);
  t.invulnerable = Math.max(0, t.invulnerable - dt);
  t.stumbleTimer = Math.max(0, t.stumbleTimer - dt);
}

export function turkeyStumble(t) {
  t.stumbleTimer = 0.45;
  t.invulnerable = PHYSICS.invulnerableTime;
}

export function turkeyHide(t) {
  t.hidden = true;
  t.hideTimer = PHYSICS.hideTime;
  t.vy = 0;
  t.y = GROUND_Y - PHYSICS.standHeight;
  t.grounded = true;
  t.ducking = false;
}
