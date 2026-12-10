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

**Support card (optional, one).** After the main card, take the first support in its row that is in the kingdom. Buy it (rule 4b) only once X is at its target.
| Main card | Support, first present (max copies) | Why |
|---|---|---|
| Witch, Smithy, Council Room, Militia, Bandit | Laboratory, Market, Festival (2) | non-terminal: never collides with the main card |
| Library | Festival, Market (2) | Festival gives money without cards in hand, so Library draws more; no Lab (it shrinks Library's draw) |
| Laboratory, Market | Moneylender (1) | one terminal to thin Coppers; Labs/Markets never collide with it |
| Moneylender | Festival (2) | non-terminal money |
Not used: Village + terminal draw (needs an engine; too slow for a money deck). Moneylender never as main when a draw card exists (it is ranked last).
Not in v1: engines (Village chains), Workshop/Gardens rush, Chapel strategies. (We only defend against his rush: section 7.)

## 2. Buy rules (check top to bottom, take the first that applies)
"P" = Provinces left. "Money" = total coin value of all treasures you own (Copper 1, Silver 2, Gold 3). "X" = the plan's card.
1. $8+: Province if Money >= 16, else Gold.
2. $6-$7: Duchy if P <= 4, else Gold.
3. $5: Duchy if P <= 5.
4. X if you can afford it and own fewer than the target: 1 copy at first; for terminals, the 2nd copy once your deck has 16+ cards; non-terminals: 1 more per 5 cards in deck, up to max. Never above max.
4b. Support card if X is at its target, you can afford it and own fewer than its max.
5. $3-$5 (no rule above matched): Estate if P <= 2, else Silver.
6. $2: Estate if P <= 2; else Moat if section 7 says so; else nothing.
7. Never buy Copper or Curse.

## 3. Endgame rules (override section 2)
- **Win now:** if buying the last Province (or a card that empties a 3rd pile) leaves you ahead on points, buy it.
- **Penultimate Province Rule:** do not buy the second-to-last Province if Felipe could then take the last one and win; buy a Duchy instead.
- When P <= 2 and you are behind, buy the most VP you can afford.
- Never take the last Province if it leaves you behind or tied (it ends the game); buy a Duchy instead.
- Rule 4 counts (as coded): terminals 1 copy, 2 at 16+ cards; non-terminals max(1, deck size / 5 rounded down), capped at max.

## 4. Play order (action phase; one card at a time, re-check after each play)
1. Non-terminals first (they keep your action): draw cantrips (Laboratory, Market, Sentry, Poacher, Merchant, Harbinger), then villages (Festival, Village), then Cellar (discard Victory/Curse, draw that many).
2. Throne Room, if another Action is in hand: play it on the best target (Laboratory/Market > Witch > Smithy/Council Room > Militia > Library > others).
3. Terminals (only with an action left):
   - 2+ actions left: terminal draw first (Smithy, Council Room, Moat; Library last, it draws to 7), then the others.
   - 1 action left: the single best terminal: Witch > Militia > Smithy/Library/Council Room > Bandit > Moneylender (only with a Copper in hand) > others. Chapel/Remodel/Workshop etc. only if nothing better.
4. No action left or no Action in hand: nothing to play. Treasures: play all.

### Militia hit (discard down to 3)
Keep the 3 cards that give the most money this turn: discard Curses, then Victory cards, then Coppers; then the weakest of the rest. Counting value: treasures by coins; actions roughly Witch/Council Room 3.5, Smithy/Library/Bandit 3, Militia 2.5, Laboratory/Market/Festival 2, Moneylender 2 (with a Copper kept), others 1; only one terminal counts unless a village is kept.

### Choice cards (what to pick when the card asks)
"Late" = 4 or fewer Provinces left. "Plan card wanted" = plan card in supply, affordable, and fewer copies than rule 4 asks.
- Chapel: trash Curses, then Estates (not late), then Coppers - at most 3 Coppers and only while the deck keeps $7+ of money. Max 4 cards.
- Cellar: discard Curses, Victory cards, and terminals you cannot play this turn (keep the best one).
- Remodel: late: Gold -> Province, else Silver -> Duchy, else Curse -> Estate. Not late: Curse -> a $2 card (Moat/Cellar if in supply), Estate -> plan card costing up to $4 if wanted, else Silver. Never remodel a Province. Nothing good: Copper -> a $2 card.
- Mine: Silver -> Gold; else Copper -> Silver (both go to hand).
- Workshop: late (3 or fewer Provinces): Estate. Else plan card costing up to $4 if wanted, else Silver.
- Artisan: gain (to hand): late Duchy; else plan card costing up to $5 if wanted; else Laboratory/Market if in supply; else Silver. Put back: an Action you cannot play this turn; else a treasure whose loss keeps the same buy ($8/$6/$5/$3); else a Victory/Curse card; else the cheapest card.
- Poacher: discard Curses/Victory first, then the weakest card (same values as Militia hit). Nothing to discard with no empty piles.
- Sentry (generic): trash Curses, Estates (not late), Coppers (while the deck keeps $7+); discard other Victory cards; put back the rest, best on top.
- Harbinger (generic): put your best discarded card on top: Gold > plan card > Silver. Skip if only junk.
- Vassal (generic): if it discards an Action, play it.
- Library (generic): set aside Actions you drew unless you still have an action left to play them.
- Throne Room: target as in rule 2; if the target is a choice card, its choice rule applies twice.

## 5. State the advisor needs (minimum; read from the page, no typing)
- Kingdom (once per game).
- Your coins available this turn (from treasures in hand + action effects).
- Your deck: total cards, Money, Golds, copies of X.
- Supply: Provinces left, Duchies left, number of empty piles.
- Both players' VP totals.
Not needed: Felipe's deck contents, draw-pile order.

## 6. Display
- Play/buy advice only on my turn; during Felipe's turn show the plan explanation (and Militia discards).
- Each advice line carries a plain-language reason and a card tip, so the owner learns the game ("?" hides them).

## 7. Opponent tracker (light; no guessing his hand or deck order)
- His deck = his gains and trashes in the log (same wording as mine). His VP from it: Estate 1, Duchy 3, Province 6, Curse -1, Gardens 1 per 10 cards. The page score is used when shown; the log count is the fallback and is shown next to it as a check.
- His attacks = attack cards he owns (Witch, Militia, Bureaucrat, Bandit).
- Endgame warnings (info, both turns): P = 1 and he would be ahead after the last Province -> "he wins if he takes it". P = 2 and you are not ahead -> "if you take one, he can end it" (the Penultimate Province Rule in section 3 does the buying).
- Duchy timing stays by Provinces left (section 2); his score drives the section 3 rules.
- **Moat vs attacks:** he owns Witch or Militia, Moat is in the kingdom, you own no Moat -> buy 1 Moat with $2 (rule 6).
- **Gardens rush:** he owns >= 2 Gardens, or >= 3 Workshops, or 1+ Gardens with 20+ cards -> panel warning "He is rushing Gardens: the game may end on piles, take points sooner". While he rushes (checked after section 3, before section 2):
  - "Piles threatened" = empty piles + piles with 1-3 cards left >= 2.
  - $8: Province (no "money >= 16" wait), unless section 3 forbids it.
  - $5-7: Duchy if piles are threatened or Provinces <= 6.
  - $4: Gardens to deny him if piles are threatened or he has 20+ cards (each Gardens is 2+ points for him).
  - $2-4: Estate if piles are threatened.
  - Never take the last card of a pile when 2 piles are empty unless it leaves you ahead (it ends the game).
- Attack notes: Witch -> show your Curses (-1 VP each) and whether Moat can block it; Militia -> Moat blocks it, Library draws back to 7; Bureaucrat and Bandit -> minor, keep buying money.
