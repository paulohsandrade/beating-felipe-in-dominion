# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-22 (v1.0.10; BACKLOG 22, 24, 25 done)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 26c/27 (26a,26b done: v1.0.10 Engine OFF, sim bots felipe/felipew; 26a done, v1.0.9: Witch kingdom = never Engine, big win). Next: `--plans` report for the remaining gaps (Engine without Witch is still untested vs BM on Chapel/Lab kingdoms). 25 is done: `node sim/report.js --games 1000` (advisor 67% vs BM, 53% vs Smithy, 43% vs Witch; only 13% vs BM on the real lost kingdom (14%; 4% vs BM+Smithy) = engine plan is weak).
Route: sonnet (planner only if Sonnet cannot find why the engine loses)
Read first: BACKLOG 26; `sim/report.js`, `sim/sim.js` (`--replay <seed> advisor bm [--kingdom ..]` prints a game log).
Done when: each fix is in STRATEGY + code and the report improves on fresh seeds (`--seed 2`).
Do NOT: edit `loader.user.js`; tune bots just to hit numbers.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 27: TUNE constants + sim/tune.js; 28: release gate.
- Older: play a bot game on v1.0.6+ and review ADVISOR lines (BACKLOG 20); 15 Felipe logs.

## Now
- v1.0.8 on `dev`/`main`: panel position clamp (not tested in a game). Simulator `sim/` complete (all 26 cards, bots, `--match`, `--replay`, `report.js`); `node sim/sim.js --check` OK. Real lost kingdom is the report baseline: advisor 14% vs BM there.
- v1.0.6 (9fd2f7b): Engine only with Laboratory; no Sentry play with nothing to draw. Open doubts (BACKLOG 20): `$8 -> Gold if money < 16`, 'buy whole deck', Sentry play; no bot-game log reviewed yet on v1.0.6+.
- Old docs: `docs/archive/`. Felipe is a strong player: won 3 games with draw/trash engines; no logs.

## Gotchas
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is harmless (ad blocker).
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so both modes must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.
- 2026-12-22: panel was off-screen after reload (saved position); fixed by `localStorage.removeItem("domAdvisor.pos")` in Console. TODO: clamp saved position to the window (BACKLOG 22).
- Not implemented (deferred): "go back to building if the deck stops hitting $8" needs hand history.

## Open questions
- None.
