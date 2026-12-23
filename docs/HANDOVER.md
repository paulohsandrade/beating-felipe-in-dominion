# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.1.0 on main; 1 live game reviewed, 33/34 open)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 33: the panel must give no advice (and no doubled coins) during the opponent's turn.
Route: sonnet+quick
Read first: BACKLOG 33; `dominion-advisor.js` grep `isMyTurn|coinsThisTurn|noteAdvice`; log `Desktop\dominion-log-2026-12-23-11-28.txt` turns 2 and 7.
Do: 1) confirm the cause; 2) fix, add the case to `sim/sim.js --check`; 3) `node --check dominion-advisor.js`, `node sim/sim.js --check`, `--gate main --games 4000`; 4) bump VERSION.
Done when: check covers the case and passes, gate PASS.
Do NOT: edit `loader.user.js`; run `sim/runner.js`/`sim/evolve.js` searches (owner runs them).
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- BACKLOG 34: Witch kingdoms, test Smithy support / 2nd Witch in the sim.
- Another live game on a kingdom with a buy list (STRATEGY 1b) to validate the pick.

## Now
- Live v1.1.0 game lost 30-39 to a Smithy + Witch bot; that kingdom had no list, so the list pick is still unvalidated live.
- v1.1.0: turn-1 picker (STRATEGY 1b). Sim `advisor` bot = BM+support; `picker` bot = what the panel does (used by the gate).
- Gate: run `--gate main --games 4000`; 1000 games is too noisy (identical play can read 47-51%).
- Engine OFF (v1.0.10); v1.0.8 panel clamp not tested in a game.
- Open doubts from v1.0.6 (BACKLOG 20): `$8 -> Gold if money < 16`, Sentry play.
- Old docs: `docs/archive/`. Felipe is a strong player: won 3 games with draw/trash engines; no logs.

## Gotchas
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is harmless (ad blocker).
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- `explainBuy` is loaded in `sim/load.js` with a cheap copy instead of its JSON clone; a new `JSON.` use in that section turns the shortcut off (slower, still correct).
- Kingdom will be random, so both modes must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.
- 2026-12-22: panel was off-screen after reload (saved position); fixed by `localStorage.removeItem("domAdvisor.pos")` in Console; clamp added in v1.0.8.

## Open questions
- None.
