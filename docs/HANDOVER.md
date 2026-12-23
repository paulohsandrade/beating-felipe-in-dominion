# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.1.2 on main; v2.0 plan approved, S0 next)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 37 (v2.0 S0, honest benchmark), then 38 (S1, DomBots conversion).
Route: sonnet
Read first: `docs/plans/v2.0-architecture.md` (S0, S1); BACKLOG 37-38.
Do: 1) add the fixed kingdom suite, worst-opponent report and `--workers` to `sim/sim.js`; 2) freeze v1.1.2; 3) record the baseline.
Done when: same seed gives the same table and the baseline is written down.
Do NOT: edit `loader.user.js` or buy rules; start S2 (owner reviews S1 first).
Ask me before: releasing to `main` outside /finish. Runs over 1-2 min: give the owner the PowerShell command.

## After that (one line each, max 3)
- BACKLOG 20: review the owner's live v1.1.2 game (Chapel + Laboratory + Market) when a log is attached.

## Now
- v2.0 plan approved (`docs/plans/v2.0-architecture.md`, BACKLOG 37-40); no code yet. `sim/sim.js` has no `--workers` (only `runner.js`).
- v1.1.2 (not yet played live): Engine-Lab buys Labs after 1 Market + 1 Gold; Province from $16. Sim: 61% vs v1.1.1 list, vs felipe 49% -> 56%, vs felipe+Bandit 37% -> 41% (still losing). Gate 56.1% vs v1.1.1 (1000 games).
- BACKLOG 36: DominionSim lists (Festival, Laboratory, Village engines) all under 65% vs BM+support; `sim/DomBots.xml` stays untracked.
- Live v1.1.1 game (Chapel/Lab/Market/Bandit) lost to Lord Rattington: first Lab at turn 12.
- v1.1.0: turn-1 picker (STRATEGY 1b). Sim `advisor` bot = BM+support; `picker` bot = what the panel does (used by the gate).
- Gate: prefer `--gate main --games 4000`; 1000 games is noisy.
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
