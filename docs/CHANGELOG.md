# CHANGELOG (finished work, newest first; one line per change)
## Summary (max 12 lines: what the project can do now)
- v1.0.6 (2026-12-22, 9fd2f7b, on main): Engine only with Laboratory (Chapel+Smithy+Village lost 2 live games with no money); no Sentry play with nothing to draw; "log" button saves the panel's advice (`>>> ADVISOR` lines) and downloads only the current/last game (Shift+click = all).
- v1.0.5 (2026-12-22, ebcc33f): money before the 3rd Village/Smithy once 2 draw cards + 2 villages; no Duchy at $5-7 while deck money < $8 (unless P <= 2). v1.0.4 (da763af): money first when the deck draws itself; Chapel keeps $5+ money; no Chapel/Cellar without a target; no Smithy/Library/Lab/Cellar with nothing left to draw. Fixes from live games; Node-checked only.
- v1.0.3 (2026-12-22, 44cfa2a): fix "buy nothing" bug: an unreadable pile counter was read as an empty pile (log is now the main supply source); safety fallback Silver with $3+; pickOne errors caught.
- v1.0.2 (2026-12-22, 844be2e): Engine mode needs Chapel/Sentry (or Lab + village); Remodel/Moneylender never before the main draw card. v1.0.1 (76de3d7): Remodel only worthwhile trades, trashers not terminals, Witch first, no Market stacking before a draw card, empty piles read from the log. Fixes from a lost game vs a bot.
- v1.0.0 (2026-12-22, dev, live check pending): fresh architecture: Engine mode (trash + draw + villages, terminals <= villages rule, deck-turns check) and Big Money + Support fallback; removed opponent-engine detection, Gardens rush, Chapel-Lab, Moat rule. Old rules in docs/archive/.
- v0.7.0 (2026-12-12): release of the engine work (0.6.x) for the owner's live check; BACKLOG 18f.
- v0.6.4 (2600884): engine building rules (village before extra terminals, $5 piece over Gold, one attack, late Provinces), BACKLOG 18e3. Sample buys OK; live check pending.
- v0.6.1: buys one Sentry; 2nd Witch only if Felipe has no Chapel/Sentry and 4+ Curses are left (unverified live).
- v0.6.0: reads Felipe's engine from the log ("His deck" line) and favours Militia against village/Lab engines (unverified live). Simulator dropped.
- v0.5.0: saves the full log of each game (last 30) in the browser; "log" button in the panel header downloads them as a .txt to study Felipe's combos (unverified live).
- v0.4.0: advice for choice cards (Chapel, Cellar, Remodel, Mine, Workshop, Artisan, Poacher, Sentry, Harbinger, Vassal, Library); Gardens-rush defense (warning, earlier points, deny Gardens); plan gets one support card (e.g. Witch + Lab). Bot-verified v0.3.0 (owner won all practice games). v0.4.0 unverified live.
- v0.3.0: opponent tracker: Felipe's VP (page score, log count as check), his attacks, endgame danger warnings, Curse/Militia notes, 1 Moat at $2 vs Witch/Militia (unverified live).
- v0.2.0: play/buy advice only on my turn (no flicker during opponent's turn); every advice line explains why, plus card and plan tips ("?" button hides them). First bot game won (v0.1.2).
- v0.1.0: panel reads the game from the page and advises buy, play order and Militia discards (unverified live).
- v0.0.1: Tampermonkey loader fetches dominion-advisor.js from GitHub main; a movable "hello" panel shows on dominion.games (verified vs bots).
- Docs set up: goal, scope, delivery (Tampermonkey + GitHub loader), strategy rules (docs/STRATEGY.md), backlog.

## Log
- 2026-12-12 - v0.6.3 (96fe4f8): engine plan choice and buy list in STRATEGY and code (BACKLOG 18e2). Sample kingdoms OK; live check pending.
- 2026-12-12 - v0.6.2: Chapel + Laboratory plan in STRATEGY and code (BACKLOG 18e1). Sample buys OK; live check pending.
- 2026-12-12 - v0.6.1 (5171817): STRATEGY rule 3a (one Sentry) and "2nd Witch" condition in code; BACKLOG 18b done. Six sample buys OK.
- 2026-12-12 - `wiki pages/` added to .gitignore; CLAUDE.md autonomous-mode section moved outside the claude-kit block. No code change.
- 2026-12-12 - Base-set strategy research (docs/RESEARCH_STRATEGY.md) and strategy v2 plan rewritten with opponent-engine detection and counters. No code change.
- 2026-12-11 - Owner: advisor loses to real humans; planner wrote docs/PLAN_STRATEGY_V2.md (engine plans + simulator), BACKLOG 18 (blocked on 2 owner answers). No code change.
- 2026-12-10 - docs (2568151, 7fa605c): Felipe beat owner 3x with draw/trash engines (no logs); BACKLOG 16 (anti-engine attacks) and 17 (our own engine plan) added.
- 2026-12-10 - v0.5.0 (e4b3e3a): `saveLog`/`downloadLogs` + "log" header button; BACKLOG 14 done, 15 added (analyse Felipe logs).
- 2026-12-10 - v0.3.0 (52fe5ab): `deckVP`, `opponentInfo`, `opponentNotes`; page VP falls back to log VP if hidden; Moat rule in `pickOne`; STRATEGY section 7 + rule 6 note. Existing rules unchanged.
- 2026-12-10 - Backlog item 9 added: light opponent tracker (his VP/Provinces left -> endgame advice; his attacks -> plan tweaks). Docs only, no code.
- 2026-12-10 - v0.2.0: `isMyTurn` (last "Turn N -" log header) freezes play/buy advice during the opponent's turn (Militia discard still shown); `explainBuy` + play `why` reasons, `TIPS` per card, `PLAN_WHY` per plan; "?" toggle in panel header. Rules unchanged.
- 2026-12-10 - v0.1.0 released to main: auto-read panel (state reader, plan + buy), play-order + Militia discard advice (STRATEGY 'Play order'), README install steps; /next auto rules in CLAUDE.md. Not yet checked in a live game.
- 2026-12-10 - v0.0.3: strategy section - `choosePlan(kingdom)` (9 plans + Big Money) and `recommendBuy(state)` (buy + endgame rules, multi-buy); 16 node -e cases OK.
- 2026-12-10 - v0.0.2: `CARDS` data for all 33 base-set cards (cost, types, VP, +actions/cards/buys/coins, attack, notes); exported for Node.
- 2026-12-10 - Site check: docs/SITE_FACTS.md - kingdom, supply counts, hand, coins/actions/buys, log and both VP readable from the DOM (hand/coins seen pre-game only).
- 2026-12-10 - Dropped unit tests: verification is now `node --check` + a game vs bots (CLAUDE.md, DECISIONS).
- 2026-12-10 - v0.0.1: loader.user.js (GM_xmlhttpRequest, CSP-safe) + hello panel; runs in page context on dominion.games.
- 2026-12-10 - Docs critique: concrete buy rules and ranked plans in STRATEGY, site check moved up, simulator dropped, no-typing goal.
- 2026-12-10 - Switched the plan to a Tampermonkey userscript with a GitHub loader (kittens-auto setup); added .gitattributes from kittens-auto.
- 2026-12-10 - Filled in CLAUDE.md, HANDOVER, BACKLOG, DECISIONS; added docs/STRATEGY.md with base-set plan/buy/play/endgame rules.
