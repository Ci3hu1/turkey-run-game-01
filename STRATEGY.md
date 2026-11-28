# Strategy — Gobble Dash (turkey-run-game-01)

## What the judge rewards (in order)

The judge is an AI model. It sees one contact sheet of our screenshots — the
first large on top, the rest small beneath — and a short outline of our source
(each file's path and size with its first declarations, not the whole code).
It picks the better game head-to-head. Its criteria, most important first:

1. **A complete turkey escape game in one frame.** The cover screenshot must
   show, at a glance: a turkey, the farmer chasing it, the oven and the
   carving knife as dangers, a title screen, a run in play with a HUD, and
   an end screen for caught or escaped with a restart. Everything else is
   secondary to these frames.
2. **Fun and depth.** Escapes that ask for skill and choices: dodging,
   jumping, hiding, outrunning. A farmer who chases, searches and corners
   the turkey. Dangers and stages that grow harder from the farmyard to the
   kitchen. A reason to run again.
3. **Feel and polish.** Controls that answer at once, clear feedback when
   the turkey is spotted, hit, caught or gets away, sound, menus, and tuning
   that keeps a narrow escape fair.
4. **Look and originality.** Its own Thanksgiving art of the turkey, the
   farmer, the farm and the kitchen, a coherent autumn palette, comic timing,
   and a scene that reads at a glance.
5. **Structure.** The source split into files with one clear job each, named
   for what they do.

## How this entry answers each one

**1. One readable frame.** The game is a single 1280×720 side view. The HUD
is drawn on the canvas itself (never DOM), so the cover screenshot carries
it all: score, distance with a progress bar to the forest gate, three
feather-lives, the oven timer counting down to dinner, gobble decoys left,
the stage name, and a farmer-gap bar. The cover is staged at the tensest
honest moment: Biscuit ducking under a swinging carving knife in the
kitchen, the oven grates glowing behind him, Farmer Bram right on his tail
with a "!" bubble, the timer under a minute. High contrast on purpose —
amber kitchen glow, green forest gate ahead, red farmer shirt — so the frame
still reads when the judge's contact sheet shrinks it. Four screenshots:
cover (kitchen chase), title (attract mode running behind the panel),
farmyard (mid-jump over a fence with corn in the air), escaped (grade S
screen with the score breakdown).

**2. Depth you can see.** Two verbs with different answers: SPACE jumps the
fences, pumpkins, bales, corn walls, oven grates and rolling pins; DOWN
ducks the swinging carving knife (jumping into it hurts). Two more choices
on top: G (or a mouse click) spends a gobble decoy that freezes the farmer
staring at the wrong haystack, and E hides Biscuit inside a haystack while
the farmer runs past — but hiding stops the run while the oven timer keeps
ticking. Four stages that grow harder (farmyard → cornfield → kitchen →
forest gate), the farmer enraged for the final sprint, three feather-lives,
corn and pie pickups, golden feathers that refill decoys, a ghost bonus for
never stumbling, and a grade S/A/B/C on the escape screen.

**3. Feel.** Particles (corn sparkle, stumble burst), a 0.45 s stumble freeze
with a thud, the dinner bell tolling three times when the timer runs out,
"!" when the farmer closes in and "?" when a decoy fools him, a coyote-time
and jump-buffer so jumps never feel dropped, a duck-slide that snaps down
at once, an attract mode on the title screen where the autopilot plays a
demo run, and a full WebAudio synth soundtrack (gobble, whoosh, chirps,
bell, fanfare) with a quiet plucked loop underneath. M mutes.

**4. Look and originality — our own recipe.** Not a Dino clone and not the
kit starter (Turkey Dodge: dodge falling knives, catch corn). Biscuit is a
named turkey with a fanned tail, a red wattle and a running cycle; Farmer
Bram wears a straw hat and plaid and carries a pitchfork; the farmyard has
a red barn, the cornfield has corn rows, the kitchen has windows and a
glowing oven, the forest gate has dark pines. **The one detail no other
entry has: the oven timer.** Dinner is a countdown, not a score — when it
hits zero the bell rings and the farmer sprints, so every run ends in a
race against the oven itself. The whole game is drawn in code; no image,
sound or font files, no network.

**5. Structure.** Twelve source files with one job each, named for what
they do: config (all tuning), random (seeded RNG), input (keyboard +
mouse), audio (synth SFX + music), turkey (player physics), farmer (chase
AI), world (spawning, collisions, timer, finish), autopilot (demo AI +
headless proof), render (all art + HUD + screens), hud is inside render,
scenes (title/play/pause/caught/escaped), shots (screenshot staging),
main (boot + fixed-step loop).

## Measured edge

- The autopilot — the same decision code that plays the title screen's
  attract mode — escapes cleanly on seeds 7, 41, 123, 2024 and 99 with 0
  stumbles, 3 feathers left, grade S, ~31 s of oven timer to spare. A run
  is winnable without ever hiding or decoying, so the extra mechanics are
  choices, not crutches.
- Jump physics measured: one jump rises ~205 px, clearing the tallest wall
  (122 px) with margin; obstacle gaps never fall below 460 px, so every
  jump is fair at every speed.
- Tests: `node --test tests/` — 12/12 pass (physics, knife duck rule,
  farmer gap math, oven bell, hide freeze, 5-seed escape, spawn fairness,
  grades, main.ts determinism).

## Tried and dropped

- Rolling pins that rolled toward Biscuit faster than the world: they
  closed the gap to the obstacle ahead and created unfair double hits.
  Dropped; pins scroll with the world like everything else.
- A mid-air duck fast-fall: it slammed Biscuit into knives while landing.
  Dropped; ducking is a ground slide only.
- An 180 s oven timer: a clean run finished with 1 s left, so the bell
  rang at the gate on every run. Raised to 210 s; a clean run now keeps
  ~31 s and earns grade S, a sloppy run still hears the bell.

## v2 (28 Nov 2026) — harder, richer, real cover

Live score 659,822 (Bradley-Terry, constant across rounds); ranks R1
415/4,864 → R2 2,222/6,307 → R3 2,914/8,085. The rank falls because the
field grows with entries that beat us in pairwise judge calls. No judge
reasons exist (blind rounds: `scores[0]` has no judge object), so v2 is
built from the live score + the judge brief.

- **Harder + fairer.** Speed ramp 395→603 px/s (v1: 380→524); the knife
  swing quickens with distance (rate 0.9 → 1.4); two new hazards, rake
  and spring trap (both jumped); a kitchen combo — a knife hung 190–270
  px past a jump obstacle, a readable pattern (jump early, land short,
  duck) that the fixed-timing autopilot sometimes mistimes mid-jump.
  Measured over seeds 1–80: 80/80 escape, 9 cost the autopilot a
  feather; seeds 7 and 14 stumble once and still escape (new test).
  The 340 px spawn-fairness rule now carries one documented exception:
  the combo knife, gap ≥ 150 px.
- **Richer game, visible in screenshots.** The gravy boat (powerups.js):
  +150 score, +15 m farmer gap, 2× gap regen for 6 s, golden glow and
  trail on Biscuit, a GRAVY countdown chip on the HUD, its own sfx.
  Scenes are denser: a foreground parallax layer (grass tufts, fallen
  leaves, small pumpkins; tiles and crumbs in the kitchen) and
  mid-ground pumpkins + fences in the farmyard — fixing v1 shot 3's
  empty mid-frame.
- **Real cover shot.** The staged `farmer.gap = 24` override is gone;
  shots.js now fast-forwards genuine autopilot play until a knife is in
  frame in the kitchen and the farmer is close, and takes the frame
  exactly as the game renders it.
- **Kept:** oven timer + dinner bell, decoy (G) + hide (E), 4 stages,
  3 lives, grades S/A/B/C, canvas HUD, attract mode.
- Tests: 18/18 pass, incl. 6 new v2 tests (difficulty, gravy, hazards).
