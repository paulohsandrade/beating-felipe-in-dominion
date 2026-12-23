# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.0.11; BACKLOG 31 done, 32 next)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 32: benchmark a turn-1 picker between BM+support and Engine-Lab (time and win rate).
Route: sonnet+quick
Read first: BACKLOG 32; `sim/evolve.js` (`genomeBot`, `winRate`).
Do: 1) small script in `sim/` that simulates ~200 games per candidate and picks one; 2) time it on kingdoms A, B, C + 2 random; 3) score the picked plan on 10000 fresh games; 4) `node sim/sim.js --check`.
Done when: total ms (target < 300) and the picked plan's win rate are reported.
Do NOT: edit `dominion-advisor.js` before 32 is measured, or `loader.user.js`; run `sim/runner.js` or `sim/evolve.js` searches (the OWNER runs them: give the exact command and wait for `sim/out/best-<name>.json`, DECISIONS 2026-12-23).
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- Integrate the picker in `dominion-advisor.js` if 32 meets the target (STRATEGY first).
- BACKLOG 20: bot game and review of ADVISOR lines; any Felipe log is gold.

## Now
- Engine-Lab 80.1% vs BM+support on Chapel/Lab/Market/Festival, ~55% on other Lab kingdoms; village engines lose in the sim (its bot plays simply).
- In the sim the `advisor` bot IS BM+support (Engine OFF).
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
