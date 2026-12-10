# STRATEGY - rules the advisor implements (base set 2E, 2 players)
Summary: pick one "Big Money + X" plan from the kingdom, then follow fixed buy/play rules. Rules follow published Big Money bots (Smithy-BM, Double Witch, "Big Money Ultimate"); no simulator (see DECISIONS). Tune only if practice games vs bots show a rule giving bad advice.

## Base set 2E kingdom cards
Cellar, Chapel, Moat, Harbinger, Merchant, Vassal, Village, Workshop, Bureaucrat, Gardens, Militia, Moneylender, Poacher, Remodel, Smithy, Throne Room, Bandit, Council Room, Festival, Laboratory, Library, Market, Mine, Sentry, Witch, Artisan.

## 1. Choose a plan (first card in this list that is in the kingdom wins)
Ranked by how well "Big Money + that card" does in known bot results.
| Rank | Card (cost) | Max copies | Kind |
|---|---|---|---|
| 1 | Witch ($5) | 2 | terminal attack |
| 2 | Smithy ($4) | 2 | terminal draw |
| 3 | Library ($5) | 2 | terminal draw |
| 4 | Council Room ($5) | 2 | terminal draw |
| 5 | Militia ($4) | 2 | terminal attack |
| 6 | Laboratory ($5) | 4 | non-terminal |
| 7 | Bandit ($5) | 2 | terminal attack |
| 8 | Market ($5) | 4 | non-terminal |
| 9 | Moneylender ($4) | 1 | terminal |
| - | none of these | - | plain Big Money |
Not in v1: engines (Village chains), Workshop/Gardens rush, Chapel strategies.

## 2. Buy rules (check top to bottom, take the first that applies)
"P" = Provinces left. "Money" = total coin value of all treasures you own (Copper 1, Silver 2, Gold 3). "X" = the plan's card.
1. $8+: Province if Money >= 16, else Gold.
2. $6-$7: Duchy if P <= 4, else Gold.
3. $5: Duchy if P <= 5.
4. X if you can afford it and own fewer than the target: 1 copy at first; for terminals, the 2nd copy once your deck has 16+ cards; non-terminals: 1 more per 5 cards in deck, up to max. Never above max.
5. $3-$5 (no rule above matched): Estate if P <= 2, else Silver.
6. $2: Estate if P <= 2, else nothing.
7. Never buy Copper or Curse.

## 3. Endgame rules (override section 2)
- **Win now:** if buying the last Province (or a card that empties a 3rd pile) leaves you ahead on points, buy it.
- **Penultimate Province Rule:** do not buy the second-to-last Province if Felipe could then take the last one and win; buy a Duchy instead.
- When P <= 2 and you are behind, buy the most VP you can afford.
- Never take the last Province if it leaves you behind or tied (it ends the game); buy a Duchy instead.
- Rule 4 counts (as coded): terminals 1 copy, 2 at 16+ cards; non-terminals max(1, deck size / 5 rounded down), capped at max.

## 4. Play rules (action phase)
- Play non-terminals (+Action: Laboratory, Market, Festival, Village, Cellar...) before terminals.
- One action, several terminals: Witch > Militia > Smithy/Library/Council Room > others.
- Militia hit: discard Curses, then Victory cards, then Coppers; keep the highest-coin hand.
- Treasures: play all.

## 5. State the advisor needs (minimum; read from the page, no typing)
- Kingdom (once per game).
- Your coins available this turn (from treasures in hand + action effects).
- Your deck: total cards, Money, Golds, copies of X.
- Supply: Provinces left, Duchies left, number of empty piles.
- Both players' VP totals.
Not needed: Felipe's deck contents, draw-pile order.
