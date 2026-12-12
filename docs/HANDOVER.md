# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-12 (v0.5.0 on main, v0.6.0 on dev; next: BACKLOG 18b)

## Next step (read ONLY this section when /next runs)
Goal: Sentry ranking and a conditional 2nd Witch (BACKLOG 18b, plan step 2).
Route: sonnet+quick
Read first: `docs/PLAN_STRATEGY_V2.md` section 1; `docs/STRATEGY.md` sections 1-2; in `dominion-advisor.js` grep `PLANS`, `choosePlan`, `pickOne`.
Do: STRATEGY rules first, then code; `node --check`; bump VERSION; commit on `dev`.
Done when: rules are in STRATEGY and `node --check` passes.
Do NOT: build the simulator or our engine plan here; click for the user.
Ask me before: releasing to `main`.

## After that (one line each, max 3)
- 18c/18d: simulator `sim/sim.js`, then test the counters (approved 2026-12-12).
- Live check of 18a: in a bot game the "His deck:" line appears and Militia switches (needs v0.6.0 on `main`).
- Play Felipe and save logs ("log" button); BACKLOG 15 analyses them.

## Now
- v0.6.0 on `dev` only (18a, not checked live): reads his engine from the log, favours Militia against village/Lab engines.
- v0.5.0 on `main`: game-log saver + "log" button; v0.4.0 choice advice, Gardens defense, support card. Both not checked live.
- v0.3.0 and earlier: verified by owner in bot games (won all).
- Felipe won 3 casual games with draw/trash engines (+actions, +cards, +buys, Chapel); owner's Big Money deck clogged with green. No logs (v0.5.0 was not running).

- Research: `docs/RESEARCH_STRATEGY.md`; dominionstrategy wiki blocks automated reading (owner saves pages into `wiki pages/`, not committed).

## Gotchas
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None.
