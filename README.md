# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Ci3hu1/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Ci3hu1/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash — Biscuit's Last Thanksgiving.** A turkey escape game that
runs in a desktop browser from static files, no network needed. Biscuit the
turkey runs 1600 metres from the farmyard to the forest gate before the oven
timer runs out, with Farmer Bram right behind him. Jump the fences,
pumpkins, hay bales, corn walls, oven grates, rolling pins, rakes and
spring traps; duck the swinging carving knife — and watch for the
kitchen combo, a knife hung just past a jump obstacle, where the jump's
timing has to be right; drink a gravy boat (GRAVY!) to grease Biscuit:
the farmer slips, the gap regenerates twice as fast, and Biscuit glows
gold for 6 seconds. Spend a gobble decoy (G, or click) to freeze the
farmer staring at the wrong haystack; hide inside a haystack (E) while he
runs past — but hiding stops the run while the oven keeps ticking.

The run's signature is the **oven timer**: dinner is a countdown, not a
score. When it hits zero the dinner bell tolls and the farmer sprints, so
every run ends in a race against the oven itself. Four stages grow harder
from the farmyard to the kitchen — the speed ramps from 395 to 603 px/s
and the carving knife swings faster the further Biscuit runs; the forest
gate is a final sprint with the farmer enraged. Corn and pumpkin pie pay
score, golden feathers refill decoys, gravy boats grease Biscuit for 6 s,
a ghost run (never stumbled) pays ×1.5, and the escape screen grades the
run S/A/B/C.

## v2 (28 Nov 2026)

- Harder + fairer: speed ramp 395→603 px/s (v1: 380→524), knife swing
  quickens with distance, two new hazards (rake, spring trap), and a
  kitchen combo — a knife hung just past a jump obstacle, a readable
  pattern the fixed-timing autopilot sometimes mistimes. Measured: the
  autopilot now stumbles once on seeds 7 and 14 and still escapes; 80/80
  seeds 1–80 escape.
- New visible mechanic: the gravy boat. Drink it and Biscuit glows gold,
  leaves a golden trail, the farmer slips (+15 m gap, 2× regen), and the
  HUD shows a GRAVY countdown chip.
- Richer scenes: a foreground parallax layer (grass, leaves, pumpkins),
  mid-ground pumpkins and fences in the farmyard; the cover screenshot is
  now staged from genuine gameplay only (no forced farmer gap).
- Tests: 18/18 pass (`node --test tests/test.js`), incl. the new
  difficulty, gravy and hazard tests.

## Run it

```sh
node serve.ts
# open http://localhost:8080 — SPACE jump, DOWN duck, G decoy, E hide, P pause, M mute
```

## Tests

```sh
node --test tests/
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=cc7tcnw6&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
