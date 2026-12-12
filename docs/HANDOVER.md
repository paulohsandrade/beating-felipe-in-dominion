# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-12 (v0.5.0 on main; strategy v2 plan rewritten from research; next: BACKLOG 16 / plan step 1)

## Next step (read ONLY this section when /next runs)
Goal: The advisor reads Felipe's deck from the log, shows what engine he is building and favours Militia against it (BACKLOG 16, plan step 1).
Route: sonnet+quick
Read first: `docs/PLAN_STRATEGY_V2.md` sections 3 and 4; `docs/STRATEGY.md` sections 1 and 7; in `dominion-advisor.js` grep `opponentInfo`, `opponentNotes`, `choosePlan`.
Do:
1. STRATEGY: add the engine types of plan section 3 and the rule: village or Lab engine -> Militia ranks right after Witch; add 1 Militia as support if none.
2. Code it (strategy section stays DOM-free); one panel line naming his engine type.
3. `node --check dominion-advisor.js`, VERSION 0.6.0, commit on `dev`.
4. Owner plays one bot game (also closes BACKLOG 13).
Done when: the panel shows the engine line and Militia switches in a bot game.
Do NOT: guess his hand or deck order; click for the user; build the simulator or our own engine plan here.
Ask me before: changing other existing STRATEGY rules.

## After that (one line each, max 3)
- Plan step 2: Sentry ranking + conditional 2nd Witch (BACKLOG 18).
- Plan steps 3-5: simulator, counters, our engine plan (BACKLOG 18; needs Q1).
- Play Felipe with v0.6.0 and save logs ("log" button); BACKLOG 15 analyses them.

## Now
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
- Q1: build a simulator `sim/sim.js` (reverses 2026-12-10 "no simulator")? Q2: may STRATEGY rules (greening, Chapel, Militia rank) change if the simulator backs it? Owner postponed 2026-12-11. Live-check list is in Next step.
