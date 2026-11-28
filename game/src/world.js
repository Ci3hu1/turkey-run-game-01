// The run itself: spawning, scrolling, collisions, pickups, haystack hides,
// the oven timer and the finish line. Pure logic — no DOM — so the same
// code runs in the browser and in the headless tests.
import {
  GROUND_Y, VIEW_W, GOAL_M, OVEN_TIMER_S, FEATHERS_START, DECOYS_START,
  DECOYS_MAX, PHYSICS, SPEED, OBSTACLES, PICKUPS, SCORE, stageAt, speedAt,
} from './config.js';
import { createRandom, pick } from './random.js';
import { createTurkey, updateTurkey, turkeyBox, turkeyStumble, turkeyHide } from './turkey.js';
import { createFarmer, farmerUpdate, farmerEnrage, farmerCaught } from './farmer.js';
import { gravyActive, collectGravy, updateGravy, maybeSpawnGravy } from './powerups.js';

const SPAWN_X = VIEW_W + 120;

export function createWorld(seed) {
  return {
    seed,
    rng: createRandom(seed),
    time: 0,
    distancePx: 0,
    timer: OVEN_TIMER_S,
    bellRung: false,
    turkey: createTurkey(),
    farmer: createFarmer(),
    obstacles: [],
    pickups: [],
    haystacks: [],
    particles: [],
    feathers: FEATHERS_START,
    decoys: DECOYS_START,
    score: 0,
    pickupScore: 0,
    corn: 0,
    pies: 0,
    stumbled: 0,
    over: false,
    outcome: null, // 'escaped' | 'caught'
    grade: null,
    timeBonus: 0,
    lastFeatherM: 0,
    lastPieM: 0,
    lastGravyM: 0,
    gravyTimer: 0,
    gravyEaten: 0,
    mudSlow: false,
    events: [],
  };
}

export function distanceM(w) {
  return w.distancePx / 50;
}

function kindsFor(stageId) {
  if (stageId === 'farmyard') return ['fence', 'pumpkin', 'mud', 'rake', 'fence', 'trap', 'pumpkin'];
  if (stageId === 'cornfield') return ['bale', 'cornwall', 'fence', 'pumpkin', 'mud', 'rake', 'trap'];
  if (stageId === 'kitchen') return ['knife', 'grate', 'pin', 'knife', 'trap', 'grate'];
  return ['pumpkin', 'fence', 'rake', 'pumpkin'];
}

function spawnObstacle(w, x) {
  const stage = stageAt(distanceM(w));
  const kind = pick(w.rng, kindsFor(stage.id));
  const cfg = OBSTACLES[kind];
  w.obstacles.push({
    kind, x, w: cfg.w, h: cfg.h, verb: cfg.verb,
    floor: !!cfg.floor, soft: !!cfg.soft, rolls: !!cfg.rolls,
    phase: w.rng() * Math.PI * 2, hit: false, mudApplied: false,
  });
  // A haystack (hide spot) sometimes follows an obstacle in the fields.
  if ((stage.id === 'farmyard' || stage.id === 'cornfield') && w.rng() < 0.3) {
    w.haystacks.push({ x: x + 280, w: 96 });
  }
  // Kitchen combo (v2): a swinging knife hung just past a jump
  // obstacle. Biscuit is still in the air over it, and ducking is
  // impossible mid-jump — so the jump's timing has to be right, and at
  // high speed the window is tight enough to cost a stumble sometimes.
  if (stage.id === 'kitchen' && kind !== 'knife' && w.rng() < 0.08) {
    w.obstacles.push({
      kind: 'knife', x: x + cfg.w + 190 + w.rng() * 80, w: 30, h: 150,
      verb: 'duck', floor: false, soft: false, rolls: false,
      phase: w.rng() * Math.PI * 2, hit: false, mudApplied: false,
    });
  }
  // Corn arc after most obstacles; golden feather and pie on a schedule.
  const dm = distanceM(w);
  if (w.rng() < 0.6) {
    const high = w.rng() < 0.4;
    for (let i = 0; i < 3; i += 1) {
      w.pickups.push({
        kind: 'corn', x: x + 90 + i * 44,
        y: high ? GROUND_Y - 150 : GROUND_Y - 46,
        w: PICKUPS.corn.w, h: PICKUPS.corn.h, taken: false,
      });
    }
  }
  if (dm - w.lastFeatherM > 420) {
    w.lastFeatherM = dm;
    w.pickups.push({ kind: 'feather', x: x + 220, y: GROUND_Y - 170, w: 30, h: 40, taken: false });
  }
  if (dm - w.lastPieM > 650) {
    w.lastPieM = dm;
    w.pickups.push({ kind: 'pie', x: x + 340, y: GROUND_Y - 150, w: 40, h: 30, taken: false });
  }
  maybeSpawnGravy(w, x + 430, dm);
}

function maybeSpawn(w) {
  const last = w.obstacles[w.obstacles.length - 1];
  if (w.obstacles.length > 0 && last.x >= VIEW_W) return;
  const gap = Math.max(460, speedAt(distanceM(w)) * 1.05) + w.rng() * 220;
  const x = Math.max(SPAWN_X, (last ? last.x + last.w : VIEW_W) + gap);
  spawnObstacle(w, x);
}

// The carving knife swings faster the further Biscuit has run: the
// kitchen's timing window tightens with distance. distanceM defaults to
// 0 (the v1 rate) so a bare call keeps the old behaviour.
export function knifeCycleRate(distanceM = 0) {
  return 0.9 + Math.min(0.5, (distanceM / GOAL_M) * 0.5);
}

function knifeDanger(ob, time, distanceM = 0) {
  // The blade swings down for part of each cycle: standing under it then hurts.
  const cycle = ((time * knifeCycleRate(distanceM) + ob.phase) % (Math.PI * 2)) / (Math.PI * 2);
  return cycle > 0.35;
}

export function knifeBox(ob, time, distanceM = 0) {
  // Danger band at neck height while the blade is down.
  return { x: ob.x, y: GROUND_Y - 78, w: ob.w, h: 20, down: knifeDanger(ob, time, distanceM) };
}

export function knifeIsDown(ob, time, distanceM = 0) {
  return knifeDanger(ob, time, distanceM);
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updateWorld(w, input, dt) {
  if (w.over) return;
  w.time += dt;
  w.events = [];
  const t = w.turkey;
  const f = w.farmer;
  const dm = distanceM(w);
  const stage = stageAt(dm);

  // The oven timer only ticks while the run is live.
  w.timer -= dt;
  updateGravy(w, dt);
  if (w.timer <= 0 && !w.bellRung) {
    w.bellRung = true;
    w.timer = 0;
    farmerEnrage(f);
    w.events.push('bell');
  }
  if (stage.id === 'forest' && !f.enraged) {
    farmerEnrage(f);
    w.events.push('bell');
  }

  // Hiding freezes the world: Biscuit is not running, the clock still ticks.
  const speed = t.hidden ? 0 : speedAt(dm) * (w.mudSlow ? SPEED.mudFactor : 1);
  w.mudSlow = false;

  updateTurkey(t, input, dt, speed);
  if (t.landedHard) { t.landedHard = false; w.events.push('land'); }

  // Decoy (G or click) and hide (E near a haystack).
  let decoyEvent = false;
  let hidEvent = false;
  if ((input.decoyPressed || input.clickDecoy) && w.decoys > 0 && !t.hidden) {
    w.decoys -= 1;
    decoyEvent = true;
    w.events.push('gobble');
  }
  const nearHay = w.haystacks.find((h) => Math.abs(h.x - t.x) < 110);
  if (input.hidePressed && nearHay && t.grounded && !t.hidden) {
    turkeyHide(t);
    hidEvent = true;
    w.events.push('hide');
  }

  // Scroll the world.
  const dx = speed * dt;
  w.distancePx += dx;
  for (const ob of w.obstacles) {
    ob.x -= dx;
  }
  for (const p of w.pickups) p.x -= dx;
  for (const h of w.haystacks) h.x -= dx;
  w.obstacles = w.obstacles.filter((o) => o.x + o.w > -80);
  w.pickups = w.pickups.filter((p) => p.x + p.w > -80 && !p.taken);
  w.haystacks = w.haystacks.filter((h) => h.x + h.w > -80);
  maybeSpawn(w);

  // Collisions.
  const box = turkeyBox(t);
  let stumbled = false;
  for (const ob of w.obstacles) {
    if (ob.hit) continue;
    if (ob.kind === 'knife') {
      const kb = knifeBox(ob, w.time, dm);
      if (kb.down && overlap(box, kb)) {
        ob.hit = true;
        stumbled = true;
      }
      continue;
    }
    if (ob.soft) {
      // Mud: slows Biscuit and lets the farmer gain, but never stumbles.
      if (overlap(box, { x: ob.x, y: GROUND_Y - 12, w: ob.w, h: 12 }) && t.grounded) {
        w.mudSlow = true;
        if (!ob.mudApplied) { ob.mudApplied = true; w.events.push('mud'); }
      }
      continue;
    }
    const obBox = { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
    if (overlap(box, obBox)) {
      ob.hit = true;
      stumbled = true;
    }
  }
  if (stumbled && t.invulnerable <= 0 && !t.hidden) {
    w.feathers -= 1;
    w.stumbled += 1;
    turkeyStumble(t);
    w.events.push('stumble');
    burst(w, t.x + 30, GROUND_Y - 40, '#e8b06a', 10);
  }

  // Pickups.
  for (const p of w.pickups) {
    if (p.taken) continue;
    if (overlap(box, { x: p.x, y: p.y, w: p.w, h: p.h })) {
      p.taken = true;
      if (p.kind === 'corn') { w.pickupScore += PICKUPS.corn.score; w.corn += 1; w.events.push('pickup'); }
      if (p.kind === 'pie') { w.pickupScore += PICKUPS.pie.score; w.pies += 1; w.events.push('pickup'); }
      if (p.kind === 'feather') {
        w.pickupScore += PICKUPS.feather.score;
        w.decoys = Math.min(DECOYS_MAX, w.decoys + 1);
        w.events.push('feather');
      }
      if (p.kind === 'gravy') {
        // The farmer slips on the grease: a chunk of gap at once, and
        // the gap then regenerates twice as fast while it lasts.
        const bonus = collectGravy(w);
        w.farmer.gap = Math.min(90, w.farmer.gap + bonus);
        w.events.push('pickup');
        burst(w, p.x + 22, p.y + 18, '#ffd94a', 10);
      }
      burst(w, p.x + 15, p.y + 15, '#ffd94a', 6);
    }
  }

  // Greased Biscuit leaves a golden trail.
  if (gravyActive(w) && w.rng() < 0.35) {
    w.particles.push({
      x: t.x + 8, y: GROUND_Y - 20 - w.rng() * 40,
      vx: -60, vy: -20, life: 0.5, age: 0, color: '#ffd94a', size: 4,
    });
  }

  // The farmer behind.
  farmerUpdate(f, dt, {
    stumbled: w.events.includes('stumble'),
    mud: w.events.includes('mud'),
    decoy: decoyEvent,
    hid: hidEvent,
    runningClean: !w.events.includes('stumble') && !t.hidden,
    gravyBoost: gravyActive(w),
  });

  // Score: distance pay plus pickups.
  w.score = Math.floor(distanceM(w)) * SCORE.perMetre + w.pickupScore;

  // Caught?
  if (farmerCaught(f) || w.feathers <= 0) {
    w.over = true;
    w.outcome = 'caught';
    w.events.push('caught');
    return;
  }
  // Escaped!
  if (distanceM(w) >= GOAL_M) {
    w.over = true;
    w.outcome = 'escaped';
    const timeBonus = Math.floor(w.timer) * SCORE.timeBonusPerSec;
    let total = Math.floor(GOAL_M) * SCORE.perMetre + w.pickupScore + timeBonus;
    if (w.stumbled === 0) total = Math.floor(total * SCORE.ghostMultiplier);
    w.score = total;
    w.timeBonus = timeBonus;
    w.events.push('escaped');
  }
}

function burst(w, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    w.particles.push({
      x, y, vx: (w.rng() - 0.5) * 260, vy: -w.rng() * 220 - 40,
      life: 0.5 + w.rng() * 0.3, age: 0, color, size: 3 + w.rng() * 4,
    });
  }
}

export function updateParticles(w, dt) {
  for (const p of w.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 900 * dt;
  }
  w.particles = w.particles.filter((p) => p.age < p.life);
}

export function nearHaystack(w) {
  return w.haystacks.some((h) => Math.abs(h.x - w.turkey.x) < 110);
}
