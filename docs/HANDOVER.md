# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-22 (v1.0.10; BACKLOG 22, 24, 25, 26a, 26b done)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 27 - TUNE constants + `sim/tune.js` (opponents: bm, smithy, witch, felipe, felipew; leave one out).
Route: sonnet (planner not needed)
Read first: BACKLOG 27; `sim/sim.js` (--match), `sim/bots.js` (felipeBot), strategy constants in `dominion-advisor.js`.
Done when: winner passes the 2-SE rule on fresh seeds or report says "no reliable improvement".
Do NOT: edit `loader.user.js`; tune against one bot only. Engine stays OFF unless 26c beats `felipe` AND BM+support.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 26c (optional): better engine, only if it beats `felipe` + BM+support; 28: release gate.
- Play a bot game on v1.0.10 and review ADVISOR lines (BACKLOG 20); any Felipe log is gold (real Felipe likely stronger than the `felipe` bot).

## Now
- v1.0.10 on `dev` (not yet on `main`; /finish merges): Engine OFF, Witch kingdom = BM+Witch; sim bots `felipe`/`felipew`, frozen `v109`. Sim only, no live game. v1.0.8: panel position clamp (not tested in a game). Simulator `sim/` complete (all 26 cards, bots, `--match`, `--replay`, `report.js`); `node sim/sim.js --check` OK. Real lost kingdom is the report baseline: advisor 14% vs BM there.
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
