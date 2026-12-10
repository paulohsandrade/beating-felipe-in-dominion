# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (v0.0.2 card data done)

## Next step (read ONLY this section when /next runs)
Goal: Add the strategy section to `dominion-advisor.js`: kingdom -> plan, game state -> recommended buy (BACKLOG 4).
Model: sonnet - rules are already written in docs/STRATEGY.md; implement them as given.
Read first: `CLAUDE.md`; BACKLOG item 4; `docs/STRATEGY.md`; the `CARDS` section of `dominion-advisor.js`.
Do:
1. After `CARDS`, add pure functions (no DOM): `choosePlan(kingdomNames)` and `recommendBuy(state)` where state = { plan, coins, buys, deck counts, supply counts, my VP, opponent VP }. Follow STRATEGY.md rule by rule.
2. Export them with `CARDS`; check a few cases with `node -e` (e.g. Smithy kingdom, 8 coins -> Province).
3. `node --check dominion-advisor.js`; bump VERSION; commit on `dev`.
Done when: all 9 plans in STRATEGY.md are handled, the node -e checks give the expected buys, committed.
Do NOT: add DOM code to the strategy section; invent rules not in STRATEGY.md (change STRATEGY.md first, in the same commit); add unit test files.
Ask me before: changing a rule in STRATEGY.md.

## After that (one line each, max 3)
- Auto-read panel from the DOM per docs/SITE_FACTS.md; recheck hand/coins during a real turn (BACKLOG 5).
- README install steps + release 0.1.0 (BACKLOG 6).

## Now
- v0.0.1 live on `main`: loader loads `dominion-advisor.js`; hello panel shows top-right in a game vs bots.
- `docs/SITE_FACTS.md`: all 6 game items readable from the DOM (no JS state object needed).
- v0.0.2: `CARDS` (33 base-set cards) at the top of `dominion-advisor.js`, exported for Node.
- Strategy rules in `docs/STRATEGY.md`; no strategy code yet.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None.
