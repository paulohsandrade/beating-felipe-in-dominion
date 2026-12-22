# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-22 (v1.0.2 on `dev`; 2nd bot game next; BACKLOG 20)

## Next step (read ONLY this section when /next runs)
Goal: 2nd live check (v1.0.2) in a bot game, then release (BACKLOG 20, 21). Last game vs Lord Rattington was lost (v1.0.0); fixes are in v1.0.2.
Route: sonnet+quick
Read first: `docs/STRATEGY.md` (64 lines); `grep -n VERSION dominion-advisor.js`.
Do: 1) Owner plays a bot game with Tampermonkey pointing at `dev` (or after release to `main`); tell them to watch: mode name in the "Plan:" line, Chapel/Sentry early, terminals vs villages, "His deck" line, Province timing. 2) Fix bad advice, STRATEGY first. 3) Owner downloads logs with "log".
Done when: a bot game is checked and logs are saved in the project folder.
Do NOT: click for the user; edit `loader.user.js`.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- Play Felipe (owner) and save the logs.
- 15: analyse Felipe's logs, calibrate the [guess] numbers (STRATEGY 2a, 2c).

## Now
- v1.0.2 on `dev` (2026-12-22, 844be2e), NOT on `main` until /finish merges: fixes from a lost live game (Remodel Copper->Cellar, Remodel counted as terminal, Market stacking, Witch priority, empty pile read as 1, Engine needs Chapel/Sentry). Node-checked only. Earlier v1.0.0: fresh architecture. Two modes: Engine (trash + draw + villages) and Big Money + Support. Old opponent-engine detection, Gardens rush, Chapel-Lab and Moat rules removed. Verified only by `node --check` and a few sample buys in Node; nothing live.
- Old docs: `docs/archive/STRATEGY-v0.7.md`, `docs/archive/PLAN_STRATEGY_V2.md`. `docs/RESEARCH_STRATEGY.md` mostly compares against Big Money, not good humans.
- Felipe won 3 casual games with draw/trash engines; no logs.

## Gotchas
- Known quirk: Artisan may say gain X and put X back (legal, odd) - fix only if it confuses.
- CSP did not block the loader. Console "sentry.io ERR_BLOCKED_BY_CLIENT" is harmless (ad blocker).
- Remote `main` had a GitHub PR merge commit; merge `origin/main` into `dev` before fast-forwarding `main`.
- Kingdom will be random, so both modes must work.
- dominion.games custom tables are unrated.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games in that tab.
- 2026-12-22: panel was off-screen after reload (saved position); fixed by `localStorage.removeItem("domAdvisor.pos")` in Console. TODO: clamp saved position to the window (BACKLOG 22).
- Not implemented (deferred): "go back to building if the deck stops hitting $8" needs hand history.

## Open questions
- None.
