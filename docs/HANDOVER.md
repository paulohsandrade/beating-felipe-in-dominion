# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.2.0 on main; next: opponent tracker)

## Next step (read ONLY this section when /next runs)
Goal: Light opponent tracker (BACKLOG 9): read Felipe's buys/gains from the log to show his VP, Provinces left and his attacks, and use them in endgame + plan advice.
Model: sonnet - defined feature; log reading already exists.
Read first: `CLAUDE.md`; `docs/SITE_FACTS.md` (log wording); `docs/STRATEGY.md` endgame section; in `dominion-advisor.js` grep the log-reading code and `recommendBuy`.
Do:
1. Write the new rules in STRATEGY.md first: Duchy timing vs his score, penultimate-Province rule, "end it now and win", reaction to his Militia/Witch/Bureaucrat (Moat/Library value, Curse warning).
2. Reader: count his gains (buys, Witch Curses given, trashes from log) -> his VP + attack list. Strategy: pure functions take them as input.
3. Panel: one short line "Felipe: X VP, attacks: ...". `node --check`, bump VERSION to 0.3.0, commit on `dev`.
Done when: in a game vs bots the panel shows the bot's VP matching the page's score and advice changes in the endgame.
Do NOT: guess his hand or deck order (user decision); put DOM code in the strategy section; click for the user.
Ask me before: changing existing STRATEGY rules (adding the new ones is OK).

## After that (one line each, max 3)
- Practice games vs bots; fix bad advice in STRATEGY + code (BACKLOG 8).
- Close BACKLOG 5 and 7 once a full game confirms reader + play advice.

## Now
- v0.2.0 live on `main`: reads the game from the page, advises buy/play/Militia discards only on my turn, explains every line ("?" toggle). One bot game won.
- BACKLOG 9 (opponent tracker) planned, not started.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None (live-check list is in Next step).
