# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.1.0 released, live check next)

## Next step (read ONLY this section when /next runs)
Goal: Live check v0.1.0 in a game vs bots and fix what the panel reads wrong (BACKLOG 5, 7, 8).
Model: sonnet - small fixes guided by what the page actually shows.
Read first: `CLAUDE.md`; `docs/SITE_FACTS.md`; in `dominion-advisor.js` only the state-reader section (grep section markers).
Do:
1. Owner opens a game vs bots in the Claude in Chrome tab group (owner logs in). Read panel + page with read_page/javascript_tool; click nothing.
2. Check: which player box is "me"; log wording for buys/gains/trash/Militia ("plays", "discards"); bottom row = hand (not played cards); Actions counter only on my turn; empty pile shows 0; deck count stays right in a long game.
3. Fix the reader, write verified facts to SITE_FACTS, `node --check`, bump VERSION, commit on `dev`.
Done when: a full game vs bots shows correct deck/VP/hand and sensible buy + play advice every turn.
Do NOT: put DOM code in the strategy section; add manual input; click for the user.
Ask me before: changing STRATEGY.md rules; adding manual input.

## After that (one line each, max 3)
- Practice games vs bots; fix bad advice in STRATEGY + code (BACKLOG 8).

## Now
- v0.1.0 live on `main`: panel reads kingdom/supply/coins/buys/VP/log/hand and shows plan, buy, play and Militia discards.
- README has install steps. Nothing checked in a live game yet.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None (live-check list is in Next step).
