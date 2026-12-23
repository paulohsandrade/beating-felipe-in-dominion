# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.0.11; BACKLOG 29 done; 30-32 queued)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 30 (speed up `sim/`), then 31 (engine base plans), then 32 (turn-1 picker benchmark).
Route: planner (Opus) for 30, user choice; sonnet for 31-32
Read first: BACKLOG 30-32; `sim/engine.js`, `sim/evolve.js`, `sim/bots.js`; DECISIONS 2026-12-23.
Do: 1) measure games/s now; 2) `planner` plans the speed-up; 3) apply; 4) `node sim/sim.js --check`; 5) same-seed `--match` rates before vs after.
Done when: 30's check passes (games/s reported, `node sim/sim.js --check` OK).
Do NOT: edit `dominion-advisor.js` before 32 is measured, or `loader.user.js`.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 31: Engine-Lab + Engine-Village offline. 32: benchmark, then integrate.
- BACKLOG 20: bot game and review of ADVISOR lines; any Felipe log is gold.

## Now
- `sim/evolve.js` (on `dev`): B engine 80% vs BM+support, `node sim/evolve.js --show B --seed 11`. Winning lists in `sim/out/` (gitignored, local only).
- v1.0.11 on `dev` (TUNE block, tune.js; same play as v1.0.10); v1.0.10 on `dev` (not yet on `main`; /finish merges): Engine OFF, Witch kingdom = BM+Witch; sim bots `felipe`/`felipew`, frozen `v109`. Sim only, no live game. v1.0.8: panel position clamp (not tested in a game). Simulator `sim/` complete (all 26 cards, bots, `--match`, `--replay`, `report.js`); `node sim/sim.js --check` OK. Real lost kingdom is the report baseline: advisor 14% vs BM there.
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
