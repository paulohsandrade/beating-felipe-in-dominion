# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.1.1 on main; waiting for a live Chapel + Laboratory game)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 20: review the owner's live v1.1.1 game on a Chapel + Laboratory kingdom.
Route: sonnet
Read first: the log the owner attaches; BACKLOG 20.
Do: 1) check buys against STRATEGY; 2) check no `>>> ADVISOR` line appears after my turn ends; 3) note the result in BACKLOG.
Ask me before: changing a buy rule or releasing to `main` outside /finish.
Done when: problems listed or "none", and BACKLOG updated.
Do NOT: edit `loader.user.js`; run `sim/runner.js`/`sim/evolve.js` searches (owner runs them).

## After that (one line each, max 3)
- BACKLOG 26: better engine only if it beats `felipe` AND BM+support.

## Now
- v1.1.1 (not yet played live): penultimate Province bought when behind or tied; panel silent after my turn; bought cards come off the coins. Gate 56.4% vs v1.1.0 (4000 games).
- Live v1.1.0 game lost 30-39 to a Smithy + Witch bot; no list for that kingdom, so the list pick is still unvalidated live. A Smithy after the Witch did not help in the sim.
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
