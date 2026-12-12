# STRATEGY - rules the advisor implements (base set 2E, 2 players)
Summary: pick one "Big Money + X" plan, then follow fixed buy/play rules, based on published Big Money bots (Smithy-BM, Double Witch, "Big Money Ultimate"); no simulator (see DECISIONS). Tune only after bad advice in games vs bots.

## Base set 2E kingdom cards
The 26 cards: card data in `dominion-advisor.js`; list in `docs/archive/STRATEGY-notes.md`.

## 1. Choose a plan (first card in this list that is in the kingdom wins)
Ranked by known "Big Money + card" bot results.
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

**Against his engine** (section 7 says village or Lab engine, and Militia is in the kingdom): Militia ranks right after Witch. No Witch in the kingdom: Militia is the plan card (support as in its row below). Witch plan: also own 1 Militia (rule 4a).

**Support card (optional, one):** the first in the main card's row that is in the kingdom; bought only once X is at its target (rule 4b).
| Main card | Support, first present (max copies) | Why |
|---|---|---|
| Witch, Smithy, Council Room, Militia, Bandit | Laboratory, Market, Festival (2) | non-terminal, never collides |
| Library | Festival, Market (2) | Festival: money without hand cards, so Library draws more; Lab shrinks Library's draw |
| Laboratory, Market | Moneylender (1) | one terminal to thin Coppers; never collides |
| Moneylender | Festival (2) | non-terminal money |
Not used: Village + terminal draw (engine; too slow). Moneylender never main when a draw card exists (ranked last).
Not in v1: engines (Village chains), Workshop/Gardens rush, Chapel strategies (we only defend against his rush: section 7).

## 2. Buy rules (check top to bottom, take the first that applies)
"P" = Provinces left. "Money" = total coin value of all treasures you own (Copper 1, Silver 2, Gold 3). "X" = the plan's card.
1. $8+: Province if Money >= 16, else Gold.
2. $6-$7: Duchy if P <= 4, else Gold.
3. $5: Duchy if P <= 5.
4. X if affordable and below target: 1 copy at first; terminals: 2nd copy once the deck has 16+ cards; non-terminals: 1 more per 5 deck cards. Never above max.
4a. Witch plan against his engine: if you own no Militia and can afford it, buy 1.
4b. Support card if X is at its target, it is affordable and below its max.
5. $3-$5 (no rule above matched): Estate if P <= 2, else Silver.
6. $2: Estate if P <= 2; else Moat if section 7 says so; else nothing.
7. Never buy Copper or Curse.

## 3. Endgame rules (override section 2)
- **Win now:** if buying the last Province (or a card emptying a 3rd pile) leaves you ahead on points, buy it.
- **Penultimate Province Rule:** don't buy the second-to-last Province if Felipe could then take the last and win; buy a Duchy.
- P <= 2 and behind: buy the most VP you can afford.
- Never take the last Province if it leaves you behind or tied (it ends the game); buy a Duchy.
- Rule 4 counts (as coded): terminals 1, or 2 at 16+ cards; non-terminals max(1, deck size / 5 rounded down), capped at max.

## 4. Play order (action phase; one card at a time, re-check after each play)
1. Non-terminals first: cantrips (Laboratory, Market, Sentry, Poacher, Merchant, Harbinger), then villages (Festival, Village), then Cellar (discard Victory/Curse, draw that many).
2. Throne Room, if another Action is in hand: on the best target (Laboratory/Market > Witch > Smithy/Council Room > Militia > Library > others).
3. Terminals (only with an action left):
   - 2+ actions left: terminal draw first (Smithy, Council Room, Moat; Library last, draws to 7), then others.
   - 1 action left: the single best terminal: Witch > Militia > Smithy/Library/Council Room > Bandit > Moneylender (only with a Copper in hand) > others. Chapel/Remodel/Workshop etc. last.
4. No action left or no Action in hand: nothing to play. Play all treasures.

### Militia hit (discard down to 3)
Keep the 3 cards worth most money this turn: discard Curses, then Victory cards, then Coppers, then the weakest. Values: treasures = coins; Witch/Council Room 3.5, Smithy/Library/Bandit 3, Militia 2.5, Laboratory/Market/Festival 2, Moneylender 2 (with a Copper kept), others 1; only one terminal counts unless a village is kept.

### Choice cards (what to pick when the card asks)
"Late" = 4 or fewer Provinces left. "Plan card wanted" = plan card in supply, affordable, and fewer copies than rule 4 asks.
- Chapel: trash Curses, then Estates (not late), then Coppers - at most 3 Coppers, only while the deck keeps $7+ of money. Max 4 cards.
- Cellar: discard Curses, Victory cards, and unplayable terminals (keep the best one).
- Remodel: late: Gold -> Province, else Silver -> Duchy, else Curse -> Estate. Not late: Curse -> a $2 card (Moat/Cellar if in supply), Estate -> plan card up to $4 if wanted, else Silver. Never remodel a Province. Nothing good: Copper -> a $2 card.
- Mine: Silver -> Gold, else Copper -> Silver (to hand).
- Workshop: late (3 or fewer Provinces): Estate. Else plan card up to $4 if wanted, else Silver.
- Artisan: gain (to hand): late Duchy; else plan card up to $5 if wanted; else Laboratory/Market if in supply; else Silver. Put back: an unplayable Action; else a treasure whose loss keeps the same buy ($8/$6/$5/$3); else a Victory/Curse card; else the cheapest card.
- Poacher: discard Curses/Victory, then the weakest (Militia-hit values). Nothing to discard with no empty piles.
- Sentry (generic): trash Curses, Estates (not late), Coppers (while deck keeps $7+); discard other Victory; put back the rest, best on top.
- Harbinger (generic): put your best discarded card on top: Gold > plan card > Silver. Skip if junk.
- Vassal (generic): if it discards an Action, play it.
- Library (generic): set aside drawn Actions unless you have an action left.
- Throne Room: target as in rule 2; a choice-card target applies its choice rule twice.

## 5. State the advisor needs (minimum; read from the page, no typing)
- Kingdom (once per game).
- Your coins this turn (treasures in hand + action effects).
- Your deck: cards, Money, Golds, copies of X.
- Supply: Provinces left, Duchies left, empty piles.
- Both players' VP totals.
Not needed: Felipe's deck contents, draw-pile order.

## 6. Display
- Play/buy advice on my turn; on Felipe's turn the plan explanation (and Militia discards).
- Each advice line has a plain-language reason and a card tip, to teach the game ("?" hides them).

## 7. Opponent tracker (light; no guessing his hand or deck order)
- His deck = his gains and trashes in the log (same wording as mine). His VP: Estate 1, Duchy 3, Province 6, Curse -1, Gardens 1 per 10 cards. Page score used when shown; log count is the fallback, shown beside it as a check.
- His attacks = attack cards he owns (Witch, Militia, Bureaucrat, Bandit).
- Endgame warnings (info, both turns): P = 1 and he would be ahead after the last Province -> "he wins if he takes it". P = 2 and you are not ahead -> "if you take one, he can end it" (section 3's Penultimate Province Rule does the buying).
- Duchy timing stays by Provinces left (section 2); his score drives section 3.
- **Moat vs attacks:** he owns Witch or Militia, Moat is in the kingdom, you own no Moat -> buy 1 Moat with $2 (rule 6).
- **His engine** (checked after each gain, first match, one panel line). Village engine: Village + Festival >= 2 and Smithy + Council Room + Library >= 2. Lab engine: Laboratory >= 3. Thin deck: owns Chapel or Sentry and trashed >= 4 cards. Sentry-Vassal: Sentry and Vassal >= 2. Money: none of these after 8 gains. Village/Lab engine triggers section 1's Militia rule; the other types are information only.
- **Engine ready** (shown on that line): 5 + Labs + 2 x usable terminal draws (at most villages + 1) >= his deck size.
- **Gardens rush:** he owns >= 2 Gardens, or >= 3 Workshops, or 1+ Gardens with 20+ cards -> panel warning "He is rushing Gardens: the game may end on piles, take points sooner". While he rushes (checked after section 3, before section 2):
  - "Piles threatened" = empty piles + piles with 1-3 cards left >= 2.
  - $8: Province (no "money >= 16" wait), unless section 3 forbids it.
  - $5-7: Duchy if piles are threatened or Provinces <= 6.
  - $4: Gardens to deny him if piles are threatened or he has 20+ cards (each is 2+ points for him).
  - $2-4: Estate if piles are threatened.
  - Never take the last card of a pile when 2 piles are empty unless it leaves you ahead (it ends the game).
- Attack notes: Witch -> show your Curses (-1 VP each) and whether Moat blocks it; Militia -> Moat blocks it, Library draws back to 7; Bureaucrat/Bandit -> minor, keep buying money.
