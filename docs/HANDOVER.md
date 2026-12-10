# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (site check done; SITE_FACTS written)

## Next step (read ONLY this section when /next runs)
Goal: Add base-set card data to `dominion-advisor.js` (BACKLOG 3).
Model: sonnet - defined data entry, no design choices.
Read first: `CLAUDE.md`; BACKLOG item 3; `dominion-advisor.js`. Nothing else.
Do:
1. Add a "card data" section at the top of `dominion-advisor.js`: the 26 base-set 2nd-edition kingdom cards + Copper/Silver/Gold/Estate/Duchy/Province/Curse, each with cost, types, VP, +actions/+cards/+buys/+coins, attack flag. Names exactly as the site shows them (e.g. "Council Room").
2. `node --check dominion-advisor.js`; bump VERSION; commit on `dev`.
Done when: data has 33 entries, syntax check passes, committed.
Do NOT: touch `loader.user.js`; add DOM code to the data/strategy sections; add dependencies.
Ask me before: anything outside the card data.

## After that (one line each, max 3)
- Strategy section per docs/STRATEGY.md (BACKLOG 4).
- Auto-read panel from the DOM per docs/SITE_FACTS.md; recheck hand/coins during a real turn (BACKLOG 5).
- README install steps + release 0.1.0 (BACKLOG 6).

## Now
- v0.0.1 live on `main`: loader loads `dominion-advisor.js`; hello panel shows top-right in a game vs bots.
- `docs/SITE_FACTS.md`: all 6 game items readable from the DOM (no JS state object needed).
- Strategy rules in `docs/STRATEGY.md`; no strategy code yet.

## Gotchas
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is the site's error tracker blocked by an ad blocker: harmless.
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.

## Open questions
- None.
