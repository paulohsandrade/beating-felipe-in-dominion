# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-22 (v1.0.11; BACKLOG 22, 24-28 done)

## Next step (read ONLY this section when /next runs)
Goal: play a bot game on dev and review ADVISOR lines (BACKLOG 20); 26c optional. Gate is in CLAUDE.md release steps.
Route: sonnet
Read first: BACKLOG 20; HANDOVER Gotchas.
Done when: ADVISOR lines from one bot game reviewed; doubts noted in BACKLOG 20.
Do NOT: edit `loader.user.js`.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 27 done: `sim/tune.js` ran (leave-one-out + 3 fresh seed ranges): tuned constants LOSE out of sample (-0.9 pts, 2SE 0.8) -> no reliable improvement, defaults kept. `TUNE` object now in the strategy section.
- 26c (optional): better engine, only if it beats `felipe` + BM+support. 28 done: `--gate main` (PASS 57.4% vs v109, 80% vs felipe).
- Play a bot game on v1.0.10 and review ADVISOR lines (BACKLOG 20); any Felipe log is gold (real Felipe likely stronger than the `felipe` bot).

## Now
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
