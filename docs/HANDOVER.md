# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v1.1.2 on main; v2.0 S2 code done, confirmation run pending)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 39: read the owner's full rollout run and answer pass/stop.
Route: sonnet
Read first: newest `sim/out/rollout-*.txt`; `docs/plans/v2.0-architecture.md` (S2, S3).
Do: 1) if not run yet, give the owner `node sim/rollout.js --test --games 1000 --conts 1 --final 400 --seed 2 --workers 10` (~40 min); 2) if passed: record in BACKLOG 39, start S3 (live state from the log, `docs/SITE_FACTS.md`); 3) if not: find the opponent that lost and report.
Done when: pass/stop criterion is answered in BACKLOG 39.
Do NOT: edit `loader.user.js` or release anything for S2; run the long test yourself.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- BACKLOG 40: v2.0 S3-S5, only if 39 passes.
- BACKLOG 20: review the owner's live v1.1.2 game (Chapel + Laboratory + Market) when a log is attached.

## Now
- S2: `sim/rollout.js` (runs on `sim/engine.js`). 400 games vs v112: 62.7% +-4.8 (1m runs of 80: ~57 s). Common changes: Gold -> Witch, Duchy <-> Gold/Province.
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
- None (Gardens test set aside; owner chose S2 on 2026-12-23).
