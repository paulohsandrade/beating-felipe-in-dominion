# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.5.0 on main: game-log saver; next: one bot game to check v0.4.0 + v0.5.0)

## Next step (read ONLY this section when /next runs)
Goal: Check v0.4.0 advice and the v0.5.0 log saver in one game vs a bot (closes BACKLOG 13; confirms 14).
Model: sonnet - live check; fixes are small.
Read first: `CLAUDE.md`; HANDOVER "Gotchas"; `docs/STRATEGY.md` sections 1, 4, 7 only if a line looks wrong.
Do:
1. Owner reloads dominion.games (panel shows v0.5.0) and plays a bot game, ideally with Chapel/Remodel/Cellar.
2. Owner reports wrong lines (blue choice line, "(support: ...)", buys).
3. After the game, owner clicks "log" in the panel header; check the .txt starts at turn 1 (if early turns are missing, the site trims `.log-line` elements: fix `saveLog` to merge new lines instead of replacing).
4. Fix in STRATEGY + `dominion-advisor.js`, `node --check dominion-advisor.js`, bump patch VERSION, commit on `dev`.
Done when: one bot game with no wrong advice and a complete log file; BACKLOG 13 [x].
Do NOT: guess Felipe's hand or deck order; put DOM code in the strategy section; click for the user.
Ask me before: changing existing STRATEGY rules.

## After that (one line each, max 3)
- BACKLOG 16 (anti-engine attacks, small) then 17 (our own engine plan, big): Felipe won 3 casual games with draw/trash engines; logs may be in the panel's "log" button.
- Owner plays Felipe (casual games), downloads logs; BACKLOG 15: analyse his combos, add counter-rules.
- Play the prank game vs Felipe.
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.

## Now
- v0.5.0 on `main`: saves each game's full log in localStorage (`domAdvisor.logs`, last 30 games); "log" header button downloads a .txt. Not checked live.
- v0.4.0: choice-card advice, Gardens-rush defense, plan support card; not checked live.
- v0.3.0 and earlier: verified by owner in bot games (won all).
- Owner reports Felipe beats him with combos in casual games; logs are the way to study them.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None (live-check list is in Next step).
