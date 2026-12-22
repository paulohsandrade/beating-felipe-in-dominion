# PLAN - strategy v2 (BACKLOG 16, 17, 18)
Summary: rewritten 2026-12-12 from docs/RESEARCH_STRATEGY.md. Four parts: better plan choice (Sentry, conditional 2nd Witch, engine without requiring Chapel), reading the opponent's engine from the log, a counter for each kind, and a simulator to check numbers. [src] = supported by research; [guess] = ours, must be tested.

**2026-12-12: simulator dropped by the owner. Ignore section 5, steps 3-4 and Q1; [guess] rules are checked in real games.**

## 1. Our plan (first match wins)
1. Witch in kingdom -> Witch + money. 2nd Witch only if he has no Chapel/Sentry and Curses >= 4 [guess; 2 Witches best vs money, src].
2. Sentry is a top $5 buy [src]: first $5 when there is no Witch; alongside 1 Witch when there is (Witch first) [guess].
3. Engine if village (Village/Festival) + draw (Smithy/Council Room/Lab) + payload (Militia, Witch, Market, Festival, or +Buy) [src: village + draw + payload]. Chapel or Sentry raises priority; without either, require +Buy and an attack [guess].
4. Chapel + Laboratory, no engine -> Chapel-Lab [src: 66% vs Big Money].
5. Otherwise money + 1 action, as today.

## 2. Engine rules
- Terminal before its village while building; villages >= terminals later [src].
- Prefer a $5 engine piece to Gold unless money < 8 [src + guess on 8].
- One attack early [src]. No Province until the deck draws itself, then green only [src].
- Keep today's endgame rules (always win / never hand him the game).

## 3. What is he building? (deckFromLog already gives his full deck)
Check after each of his gains; first match, shown as one panel line.
| Type | Signal in his deck [guess: numbers] |
|---|---|
| Gardens rush | existing rule |
| Village engine | villages >= 2 and terminal draw >= 2 |
| Lab engine | Laboratory >= 3 |
| Thin deck | Chapel or Sentry and he trashed >= 4 cards (early warning of any engine) |
| Sentry-Vassal | Sentry + Vassal >= 2 |
| Money | none of the above after 8 gains |
"Ready" (dangerous) = 5 + Labs + 2*usable terminal draws >= his deck size.

## 4. Counters (only what the kingdom offers)
- Any engine: take Witch if available, curses wreck a deck that cannot trash them fast [src]; against a thin deck stop at 1 Witch [guess].
- Village engine: Militia early and every turn [src: attacks slow engines; guess: how much]. Contest villages: buy them when he would win the split and we can use them [src: splits decide mirrors].
- Lab engine: contest Labs; Militia [guess].
- Thin deck: Militia hurts less if he draws back (Smithy/Library); Bandit hits his few Golds [guess].
- Engine not ready: stay with money, Province at $8; a slow engine loses to money [src].
- Engine ready: green sooner (Province at money >= 14, Duchy at P <= 5) and use our lead to end on Provinces or 3 piles [src: watch 3-pile; guess: numbers].
- Moat / Library vs his Militia and Witch: existing section 7.

## 5. Simulator (sim/sim.js, node, no dependencies; needs Q1)
- Requires dominion-advisor.js (it already exports the strategy functions). Prints one line: win % of plan A vs plan B.
- Include scripted opponents that build each engine of section 3, so counters are tested against engines, not only money.
- Keep a rule only if it gains >= 5 points of win %.

## 6. Steps (one chat each)
1. Opponent detection (section 3) + panel line + Militia-first vs engine (BACKLOG 16). No simulator needed. Done: line appears in a bot game.
2. Sentry ranking + conditional 2nd Witch (STRATEGY, then code).
3. Simulator skeleton + money/Smithy/Witch.
4. Scripted engine opponents; test section 4 counters.
5. Engine plan (sections 1-2) in STRATEGY + code; keep what the simulator backs.
6. Release 0.7.0; owner plays a bot game, then Felipe; save logs (BACKLOG 15 tunes section 3 numbers).

## Questions for the owner
- Q1: build the simulator? (reverses 2026-12-10 "no simulator"). Without it, [guess] rules stay untested.
- Q2: may existing STRATEGY rules change when research or the simulator backs it?
