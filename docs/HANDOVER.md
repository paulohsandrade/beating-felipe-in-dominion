# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.0.11; BACKLOG 30 done, `sim/runner.js` ready; 31 next)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 31: two offline engine base plans, Engine-Lab and Engine-Village, each with its win rate vs BM+support.
Route: sonnet+quick
Read first: BACKLOG 31; `sim/evolve.js`, `sim/runner.js`; DECISIONS 2026-12-23.
Do: 1) write both plans as buy-list genomes (rules in BACKLOG 31); 2) measure each on 10000 games on kingdoms where it applies; 3) long searches are run by the OWNER: give the exact `node sim/runner.js <name> --kingdom X,Y,.. --workers 10` command and wait until they say `sim/out/best-<name>.json` is ready (DECISIONS 2026-12-23; also item 32); 4) `node sim/sim.js --check`.
Done when: each plan has its 10,000-game rate vs BM+support reported.
Do NOT: edit `dominion-advisor.js` before 32 is measured, or `loader.user.js`; run `node sim/evolve.js <A|B|C>` without need (overwrites `sim/out/evolved-*.json`).
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 32: turn-1 plan picker benchmark (< 300 ms), then integrate.
- BACKLOG 20: bot game and review of ADVISOR lines; any Felipe log is gold.

## Now
- `sim/` is ~4x faster (same results). `sim/runner.js` = `evolve.js` search on worker threads: `Gen X/Y | Best | ETA`, checkpoint `sim/out/best-<name>.json` (previous run kept as `.prev.json`, no resume). It only plays vs the advisor.
- `sim/evolve.js`: B engine 80% vs BM+support, `node sim/evolve.js --show B --seed 11`. `sim/out/` is gitignored, local only.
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
