# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.1.2 on main; v2.0 S0 and S1 done, S2 waits for the owner)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 39 (v2.0 S2, rollout experiment), after the owner answers the Gardens question in Open questions.
Route: planner (opus) for the S2 design; sonnet for a Gardens test
Read first: `docs/plans/v2.0-architecture.md` (S2); `docs/SIM_BASELINE.md` (DomBots).
Do: 1) ask the owner: test Workshop/Gardens in the advisor first, or go to S2; 2) Gardens: confirm on a fresh seed (`node sim/sim.js --match "db:Workshop/Gardens" v112 --games 4000 --seed 2`), adopt only if it beats the current pick by 3+ points; 3) S2: follow the plan.
Done when: Gardens test has a yes/no result, or S2 pass/stop criterion is answered.
Do NOT: edit `loader.user.js`; trust the 77.7% before a fresh seed.
Ask me before: releasing to `main` outside /finish. Runs over 1-2 min: give the owner the PowerShell command.

## After that (one line each, max 3)
- BACKLOG 20: review the owner's live v1.1.2 game (Chapel + Laboratory + Market) when a log is attached.
- BACKLOG 40: v2.0 S3-S5, only if 39 passes.

## Now
- v2.0 plan approved (`docs/plans/v2.0-architecture.md`, BACKLOG 37-40). S0 and S1 done: `sim/sim.js --suite` / `--dombots`, `sim/dombots.js`, `docs/SIM_BASELINE.md`.
- v1.1.2 (not yet played live): Engine-Lab buys Labs after 1 Market + 1 Gold; Province from $16. Sim: 61% vs v1.1.1 list, vs felipe 49% -> 56%, vs felipe+Bandit 37% -> 41% (still losing). Gate 56.1% vs v1.1.1 (1000 games).
- S1: Workshop/Gardens bot beats BM+support 77.7% (one seed); Witch 60%, engines under 50%. DomBots play cards with v1.1.2 rules; `sim/DomBots.xml` stays untracked.
- Live v1.1.1 game (Chapel/Lab/Market/Bandit) lost to Lord Rattington: first Lab at turn 12.
- v1.1.0: turn-1 picker (STRATEGY 1b). Sim `advisor` bot = BM+support; `picker` bot = what the panel does (used by the gate).
- Gate: `--gate origin/main --games 4000`. With an unchanged advisor it is a mirror (~50%) and cannot PASS; it is meant for advisor changes.
- Engine OFF (v1.0.10); v1.0.8 panel clamp not tested in a game.
- Open doubts from v1.0.6 (BACKLOG 20): `$8 -> Gold if money < 16`, Sentry play.
- Old docs: `docs/archive/`. Felipe is a strong player: won 3 games with draw/trash engines; no logs.

## Gotchas
- Local `main` is stale (releases push `dev:main`): `--gate main` compares with an old advisor.
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is harmless (ad blocker).
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- `explainBuy` is loaded in `sim/load.js` with a cheap copy instead of its JSON clone; a new `JSON.` use in that section turns the shortcut off (slower, still correct).
- Kingdom will be random, so both modes must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.
- 2026-12-22: panel was off-screen after reload (saved position); fixed by `localStorage.removeItem("domAdvisor.pos")` in Console; clamp added in v1.0.8.

## Open questions
- Test the Workshop/Gardens tactic in the advisor before S2? (S1 numbers in `docs/SIM_BASELINE.md`)
