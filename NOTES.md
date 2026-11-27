# Notes — Gobble Dash (turkey-run-game-01, "Make the best turkey escape game")

- Prize: $250 total; places 1–20 pay $50 / $35 / $25 / $10 ×7 / $7 ×10. Free entry.
- Entries close: 2026-11-29T02:00:00Z (09:00 WIB 29 Nov 2026). Results due 15 Dec 2026.
- Field: 0 live entries at discovery (09:24 WIB 27 Nov). Blind rounds (4 rounds, next cutoff 21:00 WIB 27 Nov): live scores/rank are hidden until rounds publish, so the top entries could NOT be studied — this entry was built on the requirements and the judge's stated criteria, on first principles from our own game entries (heist v1's 34% bottom-8% lesson: screenshots first, HUD on canvas, attract mode, fair play).
- Entry: "Gobble Dash — Biscuit's Last Thanksgiving". Biscuit the turkey runs 1600 m from the farmyard to the forest gate before the oven timer runs out, Farmer Bram chasing behind. Jump fences/pumpkins/bales/corn walls/grates/pins, duck the swinging carving knife, gobble decoys (G/click), hide in haystacks (E). 4 stages, 3 feather-lives, oven timer + dinner bell, grades S/A/B/C. Static files under game/, 4 real browser screenshots under screenshots/, dossier via vendor/makefun-game.ts (kit copy, unchanged).
- Build: written in-session by the builder agent (this session), 27 Nov 2026.
- Live score: none yet — blind rounds, no live score to read. Check after round 1 (21:00 WIB 27 Nov) at GET /api/competitions/turkey-run-game-01/rounds.

## Verification

- Tests: `node --test tests/` — 12/12 pass, incl. autopilot escapes on seeds 7/41/123 (grade S, 0 stumbles, ~31 s timer left) and a no-decoy/no-hide escape.
- main.ts e2e: run under plain Node 24 with MAKEFUN_OUTPUT_DIR — two runs write identical output (see tests).
- Live play: headless Chromium (Playwright cache), all requests localhost, 0 console errors.
- Screenshots (all < 256 KiB): 1-cover.jpg (kitchen chase, farmer close, knife swinging), 2-title.jpg (title + attract mode), 3-farmyard.jpg (mid-jump, corn in the air), 4-escaped.jpg (ESCAPED grade S screen).

## Submission

- NOT SUBMITTED — build + kit check only, per task. Parent run presents for Joni's 'Setuju' before any submit.
