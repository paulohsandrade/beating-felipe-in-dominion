# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.0.1 loader + hello panel verified on dominion.games)

## Next step (read ONLY this section when /next runs)
Goal: Find where dominion.games keeps kingdom, hand, coins, supply counts, game log and VP, and write it to docs/SITE_FACTS.md (BACKLOG 2).
Model: sonnet - inspection with the browser; no design choices.
Read first: `CLAUDE.md`; BACKLOG item 2. Nothing else.
Do:
1. Ask the user to open a game vs bots on dominion.games in Chrome (loader installed), then use Claude in Chrome tools (read_page, javascript_tool) on that tab.
2. Look for game JS objects first (globals on `window`, Angular scope - the client is `dominion-webclient`), then DOM: kingdom pile names + counts, hand cards, coins/actions/buys, game log lines, both players' VP.
3. Write findings (exact selectors / JS paths, what is NOT readable) to docs/SITE_FACTS.md; commit on `dev`.
Done when: SITE_FACTS.md says, for each of the 6 items, how to read it or that it is unreadable.
Do NOT: click game buttons or play moves; add advice code yet.
Ask me before: anything that acts in the game.

## After that (one line each, max 3)
- Card data + strategy + `node --test` tests per docs/STRATEGY.md (BACKLOG 3-4; does not need the site).
- Auto-read panel showing buy advice without typing (BACKLOG 5).
- README install steps + release 0.1.0 (BACKLOG 6).

## Now
- v0.0.1 live on `main`: `loader.user.js` (installed by user) loads `dominion-advisor.js`; movable, collapsible hello panel shows in a game vs bots.
- Script runs in page context (console source is the webclient), so game JS objects should be reachable.
- Strategy rules in `docs/STRATEGY.md`; no strategy code yet.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- "No typing" depends on the site check: if VP or kingdom are unreadable, count VP from the game log.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.

## Open questions
- None.
