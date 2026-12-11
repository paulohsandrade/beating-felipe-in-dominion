# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-11 (v0.5.0 on main; strategy v2 plan written, BACKLOG 18; next: BACKLOG 16)

## Next step (read ONLY this section when /next runs)
Goal: When Felipe builds an engine, the advisor favours Militia (attacks hurt engines most); BACKLOG 16.
Model: sonnet - small, defined rule change.
Read first: `CLAUDE.md`; `docs/STRATEGY.md` sections 1 and 7; in `dominion-advisor.js` grep `choosePlan` and the opponent tracker.
Do:
1. STRATEGY: new rule - if the opponent tracker has seen him gain Village, Chapel or Laboratory, Militia ranks right after Witch (above Smithy/Library); with an existing plan, add 1 Militia as the support card if none yet.
2. Code it the same way (strategy section stays DOM-free); panel plan line says "(vs engine)".
3. `node --check dominion-advisor.js`, bump VERSION to 0.6.0, commit on `dev`.
4. Owner plays one bot game (also closes BACKLOG 13: check choice line, support card, log button downloads from turn 1).
Done when: STRATEGY + code have the rule, plan line switches in a bot game; BACKLOG 16 (and 13) [x].
Do NOT: guess Felipe's hand or deck order; click for the user; start the engine plan (17) here.
Ask me before: changing other existing STRATEGY rules.

## After that (one line each, max 3)
- BACKLOG 18 (extends 17): `docs/PLAN_STRATEGY_V2.md` (engines + simulator); waits for owner answers, see Open questions. Original 17: our own engine plan (Village/Festival + draw + Chapel); planner session first, big.
- Play Felipe again with v0.6.0 and save logs ("log" button); BACKLOG 15 analyses them.
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.

## Now
- v0.5.0 on `main`: game-log saver + "log" button; v0.4.0 choice advice, Gardens defense, support card. Both not checked live.
- v0.3.0 and earlier: verified by owner in bot games (won all).
- Felipe won 3 casual games with draw/trash engines (+actions, +cards, +buys, Chapel); owner's Big Money deck clogged with green. No logs (v0.5.0 was not running).

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- Q1: build a simulator `sim/sim.js` (reverses 2026-12-10 "no simulator")? Q2: may STRATEGY rules (greening, Chapel, Militia rank) change if the simulator backs it? Owner postponed 2026-12-11. Live-check list is in Next step.
