# STRATEGY v1.0 - rules the advisor implements (base set 2E, 2 players)
Old rules: `docs/archive/STRATEGY-v0.7.md`. No rule reacts to Felipe's deck; only our state, the kingdom and the endgame. [guess] = untested number.

## 1. Choose the mode (once, from the kingdom)
Trashers: Chapel, Sentry, Moneylender, Remodel. Draw: Laboratory, Smithy, Council Room, Library. Village: Village, Festival.
- **ENGINE is OFF (v1.0.10, `ENGINE_ON=false`)**: Big Money + support beat the Engine plan in the sim; section 2 stays for a future better engine. Numbers and old mode conditions: `docs/archive/STRATEGY-v0.7.md`.
- **Witch in the kingdom = never Engine** (v1.0.9).
- Remodel/Moneylender are never bought before the main card (Witch, Smithy...) in any mode; Big Money never buys them.
- Else **BIG MONEY + SUPPORT**.

## 1b. Turn-1 plan pick (v1.1.0)
At 10 kingdom cards, a light simulator plays the validated buy lists (cards all in the kingdom) against Big Money + support: 150 games each, seats swapped, a list under 40% after 60 games is dropped. The best list is used only if it wins 53%+ and again 53%+ on fresh shuffles; else Big Money + support (its panel rate is vs plain Big Money). Until it ends, Big Money + support.
Lists (buy up to N, in order; cards: LISTS in the script): Engine-Lab (Chapel, Laboratory, Market), Engine-Lab (Sentry), Money + Sentry + Market, Money + Council Room, Money + Council Room (early).
Engine-Lab (v1.1.2): Market 1, Chapel 1, Gold 1, Laboratory 2, Gold 2, Market 2, Laboratory 5, Gold 3, Market 4, Silver 4; Province from $16 deck money.
List buying: section 4 first; Province at $8 only with deck money >= the list's number (or P <= 4), else Duchy; Duchy/Estate at the list's Provinces-left number; nothing if nothing on the list is affordable (no Silver fallback). Chapel/Sentry trash Curses, early Estates and Coppers while deck money stays >= the list floor; Chapel is played before other terminals.

## 2. Engine mode (OFF)
Rules (still in the code, unused): `docs/archive/STRATEGY-engine.md`.

## 3. Big Money + Support (kingdoms with no engine)
- Plan card = first present: Witch (max 2), Smithy (2), Library (2), Council Room (2), Militia (2), Laboratory (4), Bandit (2), Market (4), Moneylender (1). Terminals: 1 copy, 2nd at 16+ cards. Non-terminals: 1 per 5 cards, up to max.
- Support (1 card, after the plan card): Witch/Smithy/Council Room/Militia/Bandit: Laboratory, Market, Festival (2). Library: Festival, Market (2). Laboratory/Market: Moneylender (1). Moneylender: Festival (2).
- Sentry in kingdom: buy exactly 1 with $5 (Witch plan: after the 1st Witch).
- $8+: Province if treasure money >= 16, else Gold. $6-$7: Gold (Duchy if P <= 4). $5: Duchy if P <= 5, else Sentry / plan card / support. $3-$4: plan card, support, else Silver. P <= 2: Estate with $2+.

## 4. Endgame (both modes; overrides sections 2-3)
- Win now: the last Province, or a card that empties a 3rd pile, if it leaves us ahead: buy it.
- Penultimate Province (v1.1.1, user decision 2026-12-23): hold it (Duchy instead) ONLY if P = 2, we are ahead AND a Duchy keeps us ahead even if Felipe takes the last Province (myVP + 3 > oppVP + 6). Behind or tied with $8+: ALWAYS buy the Province.
- Never the last Province if it leaves us behind or tied; Duchy.
- P <= 2 and behind: the most VP affordable ($8 Province, $5 Duchy, $2 Estate).

## 5. Play order
1. Throne Room target, chosen first (never a useless card): Witch > Laboratory > Council Room > Smithy > Market > Festival > Militia > Bandit > Sentry > Poacher > Merchant > Village > Harbinger > Moneylender.
2. Non-terminals: Laboratory, Market, Sentry, Poacher, Merchant, Harbinger, Festival, Village, Cellar. Keep one copy of the Throne Room target for Throne Room. Then Throne Room on it (so a lone Lab/Market is doubled; a terminal target is doubled after the non-terminals). Engine mode: Chapel next if hand has Curse/Estate/Copper.
3. Terminals (with an action left): 2+ actions: draw first (Smithy, Council Room, Moat, Library last). 1 action: Witch > Militia > Smithy/Library/Council Room > Bandit > Moneylender (only with a Copper).
4. Then all treasures. Militia hit: keep the 3 cards worth most money (Curses, Victory, Coppers go first).

## 6. Choice cards
"Late" = P <= 4.
- Chapel/Sentry: see 2a.
- Cellar: discard Curses, Victory cards, unplayable terminals.
- Remodel (v1.0.1) - ONLY these trades, otherwise do NOT play it (recommendPlay keeps it in hand): Curse -> Estate (late) / Moat; Gold -> Province (P <= 5); late Silver -> Duchy; not late Estate -> plan card up to $4 if wanted, else Smithy if no draw yet, else Silver; not late Silver -> $5 (plan card, Witch, Lab, Market, Festival). NEVER Copper, never a Province. Only exception: Copper -> last Estate/Curse when it empties the 3rd pile and we are ahead.
- Mine: Silver -> Gold, else Copper -> Silver. Workshop: late Estate; else plan card up to $4, else Silver.
- Artisan: late Duchy; else plan card up to $5; else Laboratory/Market; else Silver. Put back: an unplayable Action, else a treasure that keeps the same buy, else Victory/Curse.
- Poacher, Harbinger, Vassal, Library, Throne Room: as in the panel text.

## 7. Panel (information only, never changes a buy)
Mode and its simulated win rate, buy/play advice with reasons, Felipe's VP and attacks, his deck list (non-Copper/Estate cards), endgame warnings (P = 1 and he wins with it; P = 2 and we are not ahead).

## 8. Empty piles (v1.0.1)
A pile with no counter, an `empty` class or 0 left in the log count is supply = 0: no rule may buy, gain or remodel into it. Log remaining = start (Copper 46, Silver 40, Gold 30, Curse 10, Victory/Gardens 8, kingdom 10) minus every gain.

## 9. Rollout check of the buy (v2.0; panel button "rollout", off = rules only)
Runs only at the buy decision (my turn, nothing left to play, screen hand = log hand, log state certain). Candidates: the rules' buy, up to 2 others, and nothing. Simulated games with hidden cards reshuffled: 150 each, then up to 1000 each for the rules' buy and the best rival (max ~1.8 s). It replaces the rules' buy only if it wins 2+ points more AND 2.5+ standard errors. With 2+ buys it names the first card only.

## 10. Weaker levels (v2.1; panel button strong / medium / weak, default strong)
Only the buy changes; plays stay the best. Ranking: the rules' buy, then Province, Gold, Duchy (5 or fewer Provinces), Silver, kingdom cards costing 3+ (dearest first), nothing. Medium: every 7th turn of mine takes #3. Weak: every 4th turn takes #3 or #4, alternating. Win rate vs strong (rules only, 400 games on 2 kingdoms): medium about 33%, weak about 18%. The last Province is never skipped. No rollout on a weak turn.
