# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-12 (v0.6.3 on main; next: BACKLOG 18e3)

## Next step (read ONLY this section when /next runs)
Goal: engine building rules - villages before terminals, $5 piece over Gold, one early attack, late Provinces (BACKLOG 18e3).
Route: sonnet+quick
Read first: `docs/PLAN_STRATEGY_V2.md` section 2; `docs/STRATEGY.md` sections 1-3; in `dominion-advisor.js` grep `enginePlan`, `rule 4c`, `provinceOk`.
Do: 1) STRATEGY rules first. 2) Code. 3) `node --check dominion-advisor.js` + sample buys (engine kingdom: Village, Smithy, Militia, Market, Chapel). 4) bump VERSION, commit on `dev`.
Done when: rules in STRATEGY, `node --check` passes and sample buys match them.
Do NOT: build a simulator; click for the user; break the endgame rules (section 3).
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- Live check in a bot game (owner plays): engine plan (18e2), Chapel-Lab (18e1), Sentry (18b), "His deck:" line + Militia (18a).
- 18f: release 0.7.0; play Felipe and save logs ("log" button).
- 15: analyse Felipe's saved logs.

## Now
- v0.6.3 on `main` (18e2, not checked live): engine plan (village + draw + payload) with buy list (rule 4c). Sample kingdoms OK.
- v0.6.2 (18e1) Chapel + Laboratory; v0.6.1 (18b) one Sentry, conditional 2nd Witch; v0.6.0 (18a) reads his engine, Militia. None checked live.
- v0.5.0 log saver; v0.4.0 choice advice (live check confirmed). v0.3.0 and earlier verified by owner in bot games (won all).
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
