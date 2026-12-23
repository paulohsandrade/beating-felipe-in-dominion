# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-22 (v1.0.8; BACKLOG 22, 24 done)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 26 - "wrong plan" report; fix top gaps. 25 is done: `node sim/report.js --games 1000` (advisor 67% vs BM, 53% vs Smithy, 43% vs Witch; only 13% vs BM on the real lost kingdom (14%; 4% vs BM+Smithy) = engine plan is weak).
Route: sonnet (planner only if Sonnet cannot find why the engine loses)
Read first: BACKLOG 26; `sim/report.js`, `sim/sim.js` (`--replay <seed> advisor bm [--kingdom ..]` prints a game log).
Done when: each fix is in STRATEGY + code and the report improves on fresh seeds (`--seed 2`).
Do NOT: edit `loader.user.js`; tune bots just to hit numbers.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 25: advisor vs bots with reports; Felipe stand-in = best current advisor (Felipe is STRONG, not casual).
- 26: "wrong plan" report and fix top 3 gaps (Witch ignored, money after Chapel, Engine without +Buy).
- Older: play a bot game on v1.0.6+ and review ADVISOR lines (BACKLOG 20); 15 Felipe logs.

## Now
- v1.0.8 on `dev`/`main`: panel position clamp (not tested in a game). Simulator slice 24a in `sim/` (4d0016b): 10 cards, `node sim/sim.js --check` OK; 24b (other 16 cards) and 24c (BM+Witch, advisor bot, win-rate targets) open.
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
