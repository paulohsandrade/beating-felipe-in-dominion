# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.0.3 strategy section done)

## Next step (read ONLY this section when /next runs)
Goal: Auto-read panel - fill the strategy state from the page and show the recommended buy (BACKLOG 5).
Model: sonnet - reading spots are already listed in docs/SITE_FACTS.md.
Read first: `CLAUDE.md`; BACKLOG item 5; `docs/SITE_FACTS.md`; in `dominion-advisor.js` only the `recommendBuy` state comment and the panel section.
Do:
1. Add a state-reader section (after strategy, before panel): read kingdom, coins, buys, supply counts, empty piles, both VP from the DOM; track my deck (total, money, copies of X) from the game log.
2. Panel: show plan + recommended buy, refresh on DOM changes (MutationObserver, throttled).
3. `node --check dominion-advisor.js`; bump VERSION; commit on `dev`; owner checks in a game vs bots (Claude in Chrome, owner logs in).
Done when: in a game vs bots the panel shows the plan and a sensible buy each turn.
Do NOT: put DOM code in the strategy section; add typing/manual input unless a value is unreadable; click anything for the user.
Ask me before: adding manual input fields; changing STRATEGY.md rules.

## After that (one line each, max 3)
- README install steps + release 0.1.0 (BACKLOG 6).
- Play-order advice (BACKLOG 7).

## Now
- v0.0.1 live on `main`: loader loads `dominion-advisor.js`; panel shows in a game vs bots.
- `docs/SITE_FACTS.md`: all 6 game items readable from the DOM.
- v0.0.3: `CARDS` + strategy (`choosePlan`, `recommendBuy`, `targetCopies`) in `dominion-advisor.js`, exported for Node; panel still says "hello".

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- /next auto (2026-12-10): items 5, 6 (README), 7 coded, not checked live. Release 0.1.0 to `main`: waiting for owner OK. Live-check list: which player box is 'me'; log wording for buys/gains/Militia; bottom row = hand; Actions counter only on my turn; empty pile shows 0.
