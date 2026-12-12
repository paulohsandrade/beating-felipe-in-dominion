# BACKLOG (priority order; /finish proposes the top items as next steps)
1. [x] DONE 2026-12-10 (v0.0.1). Repo setup + loader smoke test: `git init`, `dev` + `main`, push to the existing GitHub repo; `loader.user.js` adapted from kittens-auto (match `https://dominion.games/*`); a "hello" `dominion-advisor.js` that shows an empty panel - small - proves the site does not block the loader (CSP risk).
2. [x] DONE 2026-12-10 (all 6 readable from DOM, see SITE_FACTS). Site check in a game vs bots: where kingdom, hand, coins, supply counts, game log and VP totals live (DOM or JS objects), and whether VP is visible at all; write findings to docs/SITE_FACTS.md - medium - decides whether "no typing" works.
3. [x] DONE 2026-12-10 (v0.0.2, `CARDS` in dominion-advisor.js). Base-set card data (26 kingdom + basic cards: cost, types, VP, +actions/+cards/+buys/+coins, attack) - small - independent of 1-2.
4. [x] DONE 2026-12-10 (v0.0.3). Strategy section: kingdom -> plan, state -> recommended buy, per docs/STRATEGY.md - medium - independent of 1-2.
5. [x] DONE 2026-12-10 (3c4e5f9, v0.0.4; verified by owner in bot games). Auto-read panel: fill the state from the page (per SITE_FACTS) and show the advice; manual input only for anything item 2 found unreadable - big - the core of the prank.
6. [x] DONE 2026-12-10 (v0.1.0 on main, 20dbc2a). README install steps + release 0.1.0 to `main` - small.
7. [x] DONE 2026-12-10 (ce4aba4, v0.0.5; verified by owner in bot games). Play-order advice (which action to play, Militia discards) - small.
8. [x] DONE 2026-12-10 (owner won all practice games vs bots). Practice games vs bots; note bad advice and fix STRATEGY + code - ongoing.
9. [x] DONE 2026-12-10 (52fe5ab, v0.3.0; verified by owner in bot games). Opponent tracker (light) - medium. Read the game log for Felipe's buys/gains: (a) his VP and Provinces left -> endgame advice (Duchy timing, penultimate-Province rule, "you can end it and win"); (b) his attacks (Militia, Witch, Bureaucrat...) -> adjust plan (Moat/Library value, Curse warning). No hand/deck-order guessing. Rules go into docs/STRATEGY.md first. Done when: panel shows his VP + attacks in a game vs bots and STRATEGY has the endgame rules.
10. [x] DONE 2026-12-10 (d1625bd, v0.4.0). Choice-card advice (recommendChoice) - medium.
11. [x] DONE 2026-12-10 (f3ae0a3, v0.4.0). Detect opponent Gardens rush and adapt buys - medium.
12. [x] DONE 2026-12-10 (f8225fc, v0.4.0). Plan support card (choosePlan pairing table) - small.
13. [x] DONE 2026-12-12 (owner confirmed live check of v0.4.0 in a bot game).
14. [x] DONE 2026-12-10 (v0.5.0). Save each game's full log in the browser (last 30 games) + "log" button to download them - small. Live check: after a game, "log" downloads a .txt with all lines from turn 1.
15. [ ] Analyse Felipe's saved game logs: list his combos and add counter-rules to STRATEGY + code - medium. Needs: downloaded logs file in the project folder.
16. [x] Merged into 18a (owner 2026-12-12).
17. [x] Merged into 18e (owner 2026-12-12).
18. Strategy v2, split 2026-12-12 (`docs/PLAN_STRATEGY_V2.md`; owner said "build 18": Q1 simulator and Q2 rule changes approved):
18a. [ ] Opponent engine detection + panel line + Militia against village/Lab engines - small. Done when: the line appears and Militia switches in a bot game.
18b. [ ] Sentry ranking + conditional 2nd Witch, STRATEGY then code - small. Done when: rules in STRATEGY and `node --check` passes.
18c. [ ] Simulator `sim/sim.js` + money/Smithy/Witch opponents - medium. Done when: one command prints win % of plan A vs plan B.
18d. [ ] Scripted engine opponents; test the plan section 4 counters - medium. Done when: each counter has a win % and is kept only if >= 5 points better.
18e. [ ] Our own engine plan (plan sections 1-2), STRATEGY + code - big. Done when: simulator backs it and owner wins a bot game with it.
18f. [ ] Release 0.7.0; owner plays a bot game, then Felipe, saves logs - small. Done when: v0.7.0 on `main` and logs saved.
