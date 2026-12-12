# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-12 (v0.6.1 on main; next: BACKLOG 18e)

## Next step (read ONLY this section when /next runs)
Goal: our own engine plan in STRATEGY and code (BACKLOG 18e, big: split first, do only part 1).
Route: sonnet+quick
Read first: `docs/PLAN_STRATEGY_V2.md` sections 1-2; `docs/STRATEGY.md` sections 1-2; in `dominion-advisor.js` grep `PLANS`, `choosePlan`, `pickOne`, `targetCopies`.
Do: split 18e in BACKLOG; STRATEGY rules first, then code; `node --check dominion-advisor.js`; bump VERSION; commit on `dev`.
Done when: part 1's rules are in STRATEGY and `node --check` passes (18e as a whole: owner wins a bot game with it).
Do NOT: build a simulator; click for the user.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- Live check in a bot game (owner plays): "His deck:" line + Militia switch (closes 18a), Sentry buy (18b).
- Play Felipe and save logs ("log" button); BACKLOG 15 analyses them.
- 18f: release 0.7.0 after 18e.

## Now
- v0.6.1 on `main` (18b, not checked live): buys one Sentry; 2nd Witch only if he has no Chapel/Sentry and 4+ Curses are left.
- v0.6.0 (18a, not checked live): reads his engine from the log, favours Militia against village/Lab engines. No simulator (owner).
- v0.5.0: game-log saver + "log" button; v0.4.0 choice advice, Gardens defense, support card (live check of v0.4.0 confirmed by owner).
- v0.3.0 and earlier: verified by owner in bot games (won all).
- Felipe won 3 casual games with draw/trash engines (+actions, +cards, +buys, Chapel); owner's Big Money deck clogged with green. No logs (v0.5.0 was not running).
- Research: `docs/RESEARCH_STRATEGY.md`; dominionstrategy wiki blocks automated reading (owner saves pages into `wiki pages/`, git-ignored).

## Gotchas
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None.
