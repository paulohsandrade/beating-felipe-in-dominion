# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-10 (docs critiqued and revised; first commit)

## Next step (read ONLY this section when /next runs)
Goal: Tampermonkey loads a "hello" panel on dominion.games from GitHub (proves the site does not block the loader).
Model: sonnet - small, defined setup task.
Read first: `CLAUDE.md`; `D:\claude-projects\kittens-auto\loader.user.js` + its README "Install" section.
Do:
1. On branch `dev`: copy kittens-auto's loader to `loader.user.js`; change name/namespace/OWNER (`paulohsandrade`)/REPO (`beating-felipe-in-dominion`)/FILE (`dominion-advisor.js`), `@match https://dominion.games/*`.
2. `dominion-advisor.js`: `const VERSION = '0.0.1'`, `window.__domAdvisorLoaded` guard, a small movable panel saying "Dominion advisor v0.0.1".
3. Commit, fast-forward `main` to `dev`, push both (loader reads `main`).
4. User installs the loader and opens a game vs bots; check the browser console for CSP errors. If blocked: switch to `GM_xmlhttpRequest` + `@connect raw.githubusercontent.com`, run via `unsafeWindow`.
Done when: the panel appears on dominion.games in a game vs bots.
Do NOT: add strategy or page-reading code yet; add dependencies.
Ask me before: nothing expected.

## After that (one line each, max 3)
- Site check vs bots: where kingdom, hand, coins, supply, log, VP live -> docs/SITE_FACTS.md (BACKLOG 2).
- Card data + strategy + `node --test` tests per docs/STRATEGY.md (BACKLOG 3-4; does not need the site, can run in parallel).
- Auto-read panel showing buy advice without typing (BACKLOG 5).

## Now
- Docs only; repo initialised, branches `main` (empty start) and `dev` (docs). No code yet.
- Strategy rules made concrete in `docs/STRATEGY.md`.

## Gotchas
- dominion.games may have a Content Security Policy blocking the loader (see Next step 4).
- "No typing" depends on the site check: if VP or kingdom are unreadable, count VP from the game log.
- Kingdom will be random, so all 9 plans in STRATEGY must work.
- dominion.games custom tables are unrated.

## Open questions
- None.
