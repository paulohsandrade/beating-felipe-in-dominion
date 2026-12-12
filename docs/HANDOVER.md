# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-12 (v0.6.4 on main; next: BACKLOG 18f)

## Next step (read ONLY this section when /next runs)
Goal: release 0.7.0 and get the owner's live check in a bot game (BACKLOG 18f).
Route: sonnet+quick
Read first: `grep -n VERSION dominion-advisor.js`; `docs/BACKLOG.md` items 18a, 18e, 18f.
Do: 1) set VERSION to 0.7.0, `node --check dominion-advisor.js`, commit on `dev`. 2) Tell the owner in plain words what to watch in a bot game (engine plan, Chapel-Lab, Sentry, "His deck:" line + Militia). 3) Fix any bad advice, STRATEGY first. 4) Owner downloads the log with the "log" button.
Done when: v0.7.0 on `main` (via /finish) and logs saved in the project folder.
Do NOT: click for the user; edit `loader.user.js`.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- Play Felipe (owner) and save the logs.
- 15: analyse Felipe's saved logs.

## Now
- v0.6.4 on `main` (18e3, not checked live): engine building rules (rule 4c): village before extra terminals, $5 piece over Gold, one attack, late Provinces.
- v0.6.0-0.6.3 (engine detection + Militia, one Sentry, Chapel + Lab, engine plan): none checked live.
- v0.5.0 log saver; v0.4.0 choice advice (live check confirmed). v0.3.0 and earlier verified in bot games (won all).
- Felipe won 3 casual games with draw/trash engines; no logs.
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
