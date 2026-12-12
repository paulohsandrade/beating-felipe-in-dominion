# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-12 (v0.6.2 on main; next: BACKLOG 18e2)

## Next step (read ONLY this section when /next runs)
Goal: engine plan choice and buys - village + draw + payload (BACKLOG 18e2).
Route: sonnet+quick
Read first: `docs/PLAN_STRATEGY_V2.md` sections 1-2; `docs/STRATEGY.md` sections 1-2; in `dominion-advisor.js` grep `CHAPEL_LAB`, `choosePlan`, `pickOne`, `targetCopies`.
Do: 1) STRATEGY rules first. 2) Code. 3) `node --check dominion-advisor.js` + sample buys. 4) bump VERSION, commit on `dev`.
Done when: rules in STRATEGY, `node --check` passes and a sample kingdom picks the engine.
Do NOT: build a simulator; click for the user; do 18e3.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- 18e3: engine building rules (villages first, $5 piece over Gold, one attack, late Provinces).
- Live check in a bot game (owner plays): "His deck:" line + Militia switch (18a), Sentry buy (18b), Chapel-Lab plan (18e1).
- 18f: release 0.7.0; play Felipe and save logs ("log" button) for BACKLOG 15.

## Now
- v0.6.2 on `main` (18e1, not checked live): Chapel + Laboratory plan (Chapel early, up to 4 Labs, Province at money >= 12).
- v0.6.1 (18b, not checked live): buys one Sentry; 2nd Witch only if he has no Chapel/Sentry and 4+ Curses are left.
- v0.6.0 (18a, not checked live): reads his engine from the log, favours Militia against village/Lab engines.
- v0.5.0: game-log saver + "log" button; v0.4.0 choice advice (live check confirmed by owner).
- v0.3.0 and earlier: verified by owner in bot games (won all).
- Felipe won 3 casual games with draw/trash engines; no logs (v0.5.0 was not running).
- Research: `docs/RESEARCH_STRATEGY.md`; the dominionstrategy wiki blocks automated reading (owner saves pages into `wiki pages/`, git-ignored).

## Gotchas
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is harmless (ad blocker).
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None.
