# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Ci3hu1/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Ci3hu1/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash — Biscuit's Last Thanksgiving.** A turkey escape game that
runs in a desktop browser from static files, no network needed. Biscuit the
turkey runs 1600 metres from the farmyard to the forest gate before the oven
timer runs out, with Farmer Bram right behind him. Jump the fences,
pumpkins, hay bales, corn walls, oven grates and rolling pins; duck the
swinging carving knife; spend a gobble decoy (G, or click) to freeze the
farmer staring at the wrong haystack; hide inside a haystack (E) while he
runs past — but hiding stops the run while the oven keeps ticking.

The run's signature is the **oven timer**: dinner is a countdown, not a
score. When it hits zero the dinner bell tolls and the farmer sprints, so
every run ends in a race against the oven itself. Four stages grow harder
from the farmyard to the kitchen; the forest gate is a final sprint with
the farmer enraged. Corn and pumpkin pie pay score, golden feathers refill
decoys, a ghost run (never stumbled) pays ×1.5, and the escape screen
grades the run S/A/B/C.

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
