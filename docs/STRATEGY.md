# STRATEGY v1.0 - rules the advisor implements (base set 2E, 2 players)
Old v0.7 rules: `docs/archive/STRATEGY-v0.7.md`. No rule reacts to Felipe's deck (no logs of him yet); only our state, the kingdom and the endgame. [guess] = untested number, calibrate with real logs.

## 1. Choose the mode (once, from the kingdom)
Trashers: Chapel, Sentry, Moneylender, Remodel. Draw: Laboratory, Smithy, Council Room, Library. Village: Village, Festival.
- **ENGINE** if there is a draw card AND ((a trasher AND (a village OR Laboratory)) OR (Laboratory AND (Market OR Festival))).
- Else **BIG MONEY + SUPPORT**.

## 2. Engine mode
Terminal = an Action with no +Action (Smithy, Council Room, Library, Militia, Witch, Moneylender, Remodel...). Chapel does not count. Villages = Village + Festival.
**Golden rule:** buy a new terminal only if terminals = 0 OR terminals < villages. If terminals >= villages, a village comes first.

### 2a. Thin the deck (first)
- Chapel: buy with $2-$4 while deck <= 16 (with $5+ only if the kingdom has no Laboratory/Sentry). Limit 1.
- Sentry: limit 1 with a Chapel in the kingdom, else 2. Moneylender and Remodel only if no Chapel: limit 1 each, early (deck <= 16).
- Chapel trashes up to 4: Curses, Estates (not late), then Coppers while the deck keeps >= $3 of treasure money ($4 if no Silver/Gold/Market/Festival yet) [guess].
- Sentry trashes the same way. Play Chapel before other terminals while there is junk in hand.

### 2b. Buys (first match; section 4 overrides)
1. $8+: Province if the deck turns (2c) or Provinces left <= 4. Duchy instead if section 4 forbids the Province.
2. $5-$7: Duchy if (the deck turns and P <= 5) or P <= 4.
3. Trasher of 2a.
4. More terminals than villages and $5: Festival.
5. Laboratory / Market: Market first when there is no +Buy yet (and 1 Lab owned), else Market when Markets < Labs / 2 (rounded up), else Laboratory. No copy limit.
6. Terminal draw if the golden rule allows: Council Room first while there is no +Buy, then Smithy, then Library (max 1).
7. Village (Festival at $5) when terminals >= villages and a terminal draw is in the kingdom (max 5 villages).
8. Cellar ($2-$4): 1 (2 if no Chapel) once you own a draw card or a village.
9. $2+ and P <= 2: Estate.
10. $8: Gold. $6-$7: Gold. $3-$5: Silver. Else nothing. Never Copper or Curse.
Witch and Militia are only optional terminals (no priority in engine mode).

### 2c. "The deck turns"
reach = 5 + Labs + 2 x min(Smithy + Council Room + Library, villages + 1).
Turns when reach >= deck size - (2 + 2 x Provinces owned) AND money (treasures + 2 per Festival + 1 per Market) >= 8 [guess]. No "$16 of treasure" needed.

## 3. Big Money + Support (kingdoms with no engine)
- Plan card = first present: Witch (max 2), Smithy (2), Library (2), Council Room (2), Militia (2), Laboratory (4), Bandit (2), Market (4), Moneylender (1). Terminals: 1 copy, 2nd at 16+ cards. Non-terminals: 1 per 5 cards, up to max.
- Support (1 card, after the plan card): Witch/Smithy/Council Room/Militia/Bandit: Laboratory, Market, Festival (2). Library: Festival, Market (2). Laboratory/Market: Moneylender (1). Moneylender: Festival (2).
- Sentry in kingdom: buy exactly 1 with $5 (Witch plan: after the 1st Witch).
- $8+: Province if treasure money >= 16, else Gold. $6-$7: Gold (Duchy if P <= 4). $5: Duchy if P <= 5, else Sentry / plan card / support. $3-$4: plan card, support, else Silver. P <= 2: Estate with $2+.

## 4. Endgame (both modes; overrides sections 2-3)
- Win now: the last Province, or a card that empties a 3rd pile, if it leaves us ahead: buy it.
- Penultimate Province: with P = 2 and not ahead, do not buy a Province (Felipe takes the last); Duchy.
- Never the last Province if it leaves us behind or tied; Duchy.
- P <= 2 and behind: the most VP affordable ($8 Province, $5 Duchy, $2 Estate).

## 5. Play order
1. Non-terminals: Laboratory, Market, Sentry, Poacher, Merchant, Harbinger, Festival, Village, Cellar.
2. Engine mode: Chapel next if hand has Curse/Estate/Copper. Throne Room on the best target.
3. Terminals (with an action left): 2+ actions: draw first (Smithy, Council Room, Moat, Library last). 1 action: Witch > Militia > Smithy/Library/Council Room > Bandit > Moneylender (only with a Copper).
4. Then all treasures. Militia hit: keep the 3 cards worth most money (Curses, Victory, Coppers go first).

## 6. Choice cards
"Late" = P <= 4.
- Chapel/Sentry: see 2a.
- Cellar: discard Curses, Victory cards, unplayable terminals.
- Remodel: late Gold -> Province, Silver -> Duchy; Curse -> $2 card (Moat/Cellar); not late Estate -> plan card up to $4 if wanted, else Silver. Never a Province.
- Mine: Silver -> Gold, else Copper -> Silver. Workshop: late Estate; else plan card up to $4, else Silver.
- Artisan: late Duchy; else plan card up to $5; else Laboratory/Market; else Silver. Put back: an unplayable Action, else a treasure that keeps the same buy, else Victory/Curse.
- Poacher, Harbinger, Vassal, Library, Throne Room: generic (as in the panel text).

## 7. Panel (information only, never changes a buy)
Mode, buy/play advice with reasons, Felipe's VP and attacks, his deck list (non-Copper/Estate cards), endgame warnings (P = 1 and he wins with it; P = 2 and we are not ahead).
