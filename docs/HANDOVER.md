# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.4.0 on main; next: one bot game to check it)

## Next step (read ONLY this section when /next runs)
Goal: Check v0.4.0 in one game vs a bot (closes BACKLOG 13).
Model: sonnet - live check; fixes are small.
Read first: `CLAUDE.md`; HANDOVER "Gotchas"; `docs/STRATEGY.md` sections 1, 4 (Choice cards), 7 (Gardens rush) only if a line looks wrong.
Do:
1. Owner reloads dominion.games (loader fetches v0.4.0; panel shows the version) and plays a bot game, ideally with a Chapel/Remodel/Cellar kingdom.
2. Owner reports any wrong or odd line: blue choice line under "Play", plan line "(support: ...)", buys.
3. Fix in STRATEGY + `dominion-advisor.js`, `node --check dominion-advisor.js`, bump patch VERSION, commit on `dev`.
Done when: one bot game with no wrong advice; BACKLOG 13 [x].
Do NOT: guess Felipe's hand or deck order; put DOM code in the strategy section; click for the user.
Ask me before: changing existing STRATEGY rules.

## After that (one line each, max 3)
- Play the prank game vs Felipe.
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.

## Now
- v0.4.0 on `main`: choice-card advice, Gardens-rush defense, plan support card. Built by 3 parallel agents in worktrees, merged into dev; syntax + node sanity test OK; not checked live.
- v0.3.0 and earlier: verified by owner in bot games (won all).

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None (live-check list is in Next step).
