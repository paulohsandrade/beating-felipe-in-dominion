# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.3.0 on main; next: live check vs bots)

## Next step (read ONLY this section when /next runs)
Goal: Play one full game vs bots with v0.3.0 and confirm reader, play advice and opponent tracker (closes BACKLOG 5, 7, 9).
Model: sonnet - live check with Claude in Chrome; fixes are small.
Read first: `CLAUDE.md`; HANDOVER "Gotchas"; `docs/STRATEGY.md` section 7 only if a tracker line looks wrong.
Do:
1. User opens dominion.games in Claude's Chrome tab group, logs in, starts a game vs a bot (reload so the loader fetches v0.3.0).
2. Each few turns compare panel vs page: "<bot>: X VP" matches the page score (no "(log N)" mismatch), attacks list right, Militia discard and play advice sensible; near the end the danger/2-Provinces warnings appear.
3. Fix any wrong log wording in `dominion-advisor.js` (reader section), `node --check`, bump patch VERSION, commit on `dev`; write verified wording into `docs/SITE_FACTS.md`.
Done when: one full bot game with no wrong panel numbers; BACKLOG 5, 7, 9 marked [x].
Do NOT: guess Felipe's hand or deck order; put DOM code in the strategy section; click for the user.
Ask me before: changing existing STRATEGY rules.

## After that (one line each, max 3)
- Practice games vs bots; fix bad advice in STRATEGY + code (BACKLOG 8).

## Now
- v0.3.0 on `main`: adds opponent line (his VP, attacks), endgame danger warnings, Curse/Militia notes, 1 Moat at $2 vs Witch/Militia. Offline test OK; not yet checked live.
- BACKLOG 5, 7, 9: code done, live check pending.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None (live-check list is in Next step).
