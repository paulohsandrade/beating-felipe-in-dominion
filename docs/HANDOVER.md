# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.1.0 on main; turn-1 plan picker, BACKLOG 32 done)

## Next step (read ONLY this section when /next runs)
Goal: final validation game by the owner with v1.1.0 (live, vs a bot) before facing Felipe.
Route: sonnet+quick
Read first: BACKLOG 20.
Do: review the downloaded log ("log" button): Plan line, win rate, list buys/trashes; fix what is wrong (STRATEGY first).
Done when: one live game log reviewed with no wrong advice.
Do NOT: edit `loader.user.js`; run `sim/runner.js`/`sim/evolve.js` searches (owner runs them).
Ask me before: releasing to `main` outside /finish.

## Now
- Engine-Lab 80.1% vs BM+support on Chapel/Lab/Market/Festival, ~55% on other Lab kingdoms; village engines lose in the sim (its bot plays simply).
- v1.1.0: turn-1 picker (STRATEGY 1b). Sim `advisor` bot = BM+support; `picker` bot = what the panel does (used by the gate).
- Gate: run `--gate main --games 4000`; 1000 games is too noisy (identical play can read 47-51%).
- `sim/out/` is gitignored, local only. `sim/runner.js` only plays vs the advisor.
- v1.0.11 (TUNE block; same play as v1.0.10): Engine OFF, Witch kingdom = BM+Witch; sim bots `felipe`/`felipew`, frozen `v109`. v1.0.8 panel position clamp not tested in a game. Real lost kingdom is the report baseline: advisor 14% vs BM there.
- v1.0.6 (9fd2f7b) open doubts (BACKLOG 20): `$8 -> Gold if money < 16`, 'buy whole deck', Sentry play; no bot-game log reviewed yet.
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
- Not implemented (deferred): "go back to building if the deck stops hitting $8" needs hand history.

## Open questions
- None.
