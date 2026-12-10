# BACKLOG (priority order; /finish proposes the top items as next steps)
1. [x] DONE 2026-12-10 (v0.0.1). Repo setup + loader smoke test: `git init`, `dev` + `main`, push to the existing GitHub repo; `loader.user.js` adapted from kittens-auto (match `https://dominion.games/*`); a "hello" `dominion-advisor.js` that shows an empty panel - small - proves the site does not block the loader (CSP risk).
2. [x] DONE 2026-12-10 (all 6 readable from DOM, see SITE_FACTS). Site check in a game vs bots: where kingdom, hand, coins, supply counts, game log and VP totals live (DOM or JS objects), and whether VP is visible at all; write findings to docs/SITE_FACTS.md - medium - decides whether "no typing" works.
3. [x] DONE 2026-12-10 (v0.0.2, `CARDS` in dominion-advisor.js). Base-set card data (26 kingdom + basic cards: cost, types, VP, +actions/+cards/+buys/+coins, attack) - small - independent of 1-2.
4. [x] DONE 2026-12-10 (v0.0.3). Strategy section: kingdom -> plan, state -> recommended buy, per docs/STRATEGY.md - medium - independent of 1-2.
5. [ ] CODE DONE 2026-12-10 (3c4e5f9, v0.0.4), live check vs bots pending. Auto-read panel: fill the state from the page (per SITE_FACTS) and show the advice; manual input only for anything item 2 found unreadable - big - the core of the prank.
6. [ ] README DONE (3c4e5f9); release 0.1.0 waits for owner OK + live check. README install steps + release 0.1.0 to `main` - small.
7. [ ] CODE DONE 2026-12-10 (ce4aba4, v0.0.5), live check vs bots pending. Play-order advice (which action to play, Militia discards) - small.
8. Practice games vs bots; note bad advice and fix STRATEGY + code - ongoing.
