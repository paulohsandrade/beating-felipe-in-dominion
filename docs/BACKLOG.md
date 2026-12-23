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
15. [ ] Analyse Felipe's saved game logs: list his combos and calibrate the [guess] numbers in STRATEGY (2a, 2c) - medium. Needs: downloaded logs file in the project folder.
16. [x] Merged into 18a (owner 2026-12-12).
17. [x] Merged into 18e (owner 2026-12-12).
18. Strategy v2, split 2026-12-12 (`docs/PLAN_STRATEGY_V2.md`; owner said "build 18": rule changes approved; no simulator):
18a. [x] SUPERSEDED 2026-12-22 by v1.0.0 (fresh architecture, see DECISIONS).
18b. [x] DONE 2026-12-12 (5171817, v0.6.1; live check pending): one Sentry, 2nd Witch only without his trasher and with 4+ Curses.
18c. [x] DROPPED 2026-12-12 (owner: no simulator).
18d. [x] DROPPED 2026-12-12 (needed the simulator).
18e. [x] SUPERSEDED 2026-12-22 by v1.0.0 (fresh architecture, see DECISIONS).
18e1. [x] DONE 2026-12-12 (v0.6.2; live check pending): Chapel + Laboratory plan.
18e2. [x] DONE 2026-12-12 (v0.6.3, 96fe4f8; live check pending): engine plan choice and buys (village + draw + payload).
18e3. [x] DONE 2026-12-12 (v0.6.4, 2600884; live check pending). Engine building rules: villages before terminals, $5 piece over Gold, one early attack, Province only when the deck draws itself (plan section 2) - medium. Done when: rules in STRATEGY, sample buys match.
18f. [x] SUPERSEDED 2026-12-22 by v1.0.0 (fresh architecture, see DECISIONS).
19. [x] DONE 2026-12-22 (v1.0.0 on dev): fresh start - STRATEGY.md rewritten (Engine / Big Money modes), opponent-engine detection and Chapel-Lab patches removed. Live check pending.
20. [~] Live checks 2026-12-22 lost to Lord Rattington (v1.0.1-1.0.5 fixes). Log review: Chapel+Smithy+Village engine had no money -> v1.0.6 (9fd2f7b) Engine only with Laboratory; log button now saves ADVISOR lines, downloads current/last game (Shift = all). Next: play a bot game on v1.0.6, send the log, check `>>> ADVISOR` lines; open doubts: `$8 -> Gold if money < 16` (maybe lower to ~12), 'buy whole deck' complaint, Sentry play. Done when: a game's log with ADVISOR lines is reviewed.
21. [ ] Release v1.0.x to `main` after the live check (/finish does the merge).
22. [x] DONE 2026-12-22 (70869b4, v1.0.8; not tested in a game). Clamp the panel saved position to the visible window in dominion-advisor.js. Done when: node --check passes and a bad saved pos still shows the panel.
23. [x] DONE 2026-12-22 (v1.0.7; 4,000 random cases, 0 text differences). Simulator prep (v1.0.7, no behaviour change): add pure `decideChoice(card, hand, ctx)` returning data (Sentry, Library, Harbinger, Vassal, Artisan, Chapel, Cellar, Remodel, Mine...) and make `recommendChoice` format it. Done when: `node --check` passes and `recommendChoice` text is identical before/after on 2,000 random hands (throwaway script).
24. [~] Rules engine, split 2026-12-22. 24a [x] DONE (4d0016b): sim/load.js, rng.js, engine.js, bots.js (BM, BM+N Smithy), sim.js --check; 10 cards (Copper..Province, Curse, Village, Smithy, Market, Laboratory, Festival, Moat auto-block, Merchant, Council Room, Witch, Gardens); 2,000-game no-drift check OK.
   24b [ ] Remaining cards: Workshop, Moneylender, Poacher, Bureaucrat, Militia, Bandit, Vassal, Harbinger, Cellar, Chapel, Remodel, Mine, Artisan, Sentry, Library, Throne Room + Moat as real reaction. Done when: each has one scripted test in --check and the 2,000-game drift check includes them.
   24c [ ] bots.js BM+Witch and an advisor bot (load.js: recommendBuy/recommendPlay/decideChoice). Done when: BM mirror 50% +-2 over 10,000 games, BM+Smithy ~75%, BM+Witch ~92% vs BM (+-8).
25. [ ] Advisor vs opponents with reports (`sim/report.js`; opponents: BM, BM+Smithy, BM+Witch, Chapel/Gold/Lab bot, frozen v1.0.6, and the best current advisor as Felipe stand-in): `node sim/sim.js --games 10000 --seed 1`, `--replay <seed>`, `--kingdom "A,B,..."`; add `sim/out/` to .gitignore. Done when: report prints, a losing seed replays exactly, the 2026-12-22 lost kingdom has a v1.0.6 baseline.
26. [ ] "Wrong plan" report (`--plans --kingdoms 500`: force every plan, compare with choosePlan) and fix the top 3 gaps. Suspects: Witch skipped when Chapel exists, money kept after trashing, Engine with no +Buy, Silver with $5-7 while the deck already draws itself. Done when: each fix is in STRATEGY + code and beats the previous version on fresh seeds.
27. [ ] `TUNE` constants in the strategy section + `sim/tune.js` (random search, then hill-climb; 3 seed ranges; gain must exceed 2 standard errors; leave one opponent out). Done when: winner passes the rule or the report says "no reliable improvement".
28. [ ] Release gate `node sim/sim.js --gate main` (PASS/FAIL vs main). Adding it to CLAUDE.md release steps needs owner approval.

