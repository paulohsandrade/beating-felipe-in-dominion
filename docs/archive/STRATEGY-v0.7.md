# STRATEGY - rules the advisor implements (base set 2E, 2 players)
Card data: `dominion-advisor.js`; old notes: `docs/archive/STRATEGY-notes.md`.

## 1. Choose a plan (first in this list that is in the kingdom)
1. Witch ($5), max 2 (see "2nd Witch")
2. Smithy ($4), max 2
3. Library ($5), max 2
4. Council Room ($5), max 2
5. Militia ($4), max 2
6. Laboratory ($5), max 4
7. Bandit ($5), max 2
8. Market ($5), max 4
9. Moneylender ($4), max 1
- None of these.

**Against his engine** (village or Lab, Militia in kingdom): Militia ranks right after Witch. No Witch: Militia is the plan card (its support row below). Witch plan: also own 1 Militia (rule 4a).

**Engine** (no Witch; comes before Chapel + Laboratory and the table): needs a village (Village, else Festival), a draw card (first of Smithy, Council Room, Laboratory) and a payload (Militia, Market, Festival or a +Buy card). Without Chapel or Sentry it also needs +Buy (Market, Festival, Council Room) and an attack (Militia, Bandit) [guess]. Buys: rule 4c. With Chapel: rules 1a and 2a apply, no Sentry.

**Chapel + Laboratory** (both in kingdom, no Witch, no engine): beats every row below Witch. Laboratory, max 4, all wanted from the start; support Market or Festival (2); no Sentry. His-engine Militia rule still wins. Buy rules 1a and 2a.

**2nd Witch** only if he owns no Chapel and no Sentry and 4+ Curses are left in supply; otherwise 1.

**Sentry** (if in kingdom): every plan, Big Money too, buys exactly 1 (rule 3a).

**Support card (one):** first of the row in the kingdom (rule 4b).
- Witch, Smithy, Council Room, Militia, Bandit: Laboratory, Market, Festival (2)
- Library: Festival, Market (2)
- Laboratory, Market: Moneylender (1)
- Moneylender: Festival (2)


## 2. Buy rules (first match)
"P" = Provinces left. "Money" = coin total of your treasures. "X" = the plan's card.
1. $8+: Province if Money >= 16, else Gold.
1a. Chapel-Lab plan: Money >= 12 is enough for Province (thin deck) [guess].
2. $6-$7: Duchy if P <= 4, else Gold.
2a. Chapel-Lab plan: with $2-$4, own no Chapel and deck <= 16 cards: buy Chapel.
3. $5: Duchy if P <= 5.
3a. Sentry: if you own none and have $5, buy it. Witch plan: only after your 1st Witch (unless no Witch left).
4. X if affordable and below target: 1 copy at first; terminals: 2nd copy once the deck has 16+ cards; non-terminals: 1 more per 5 deck cards. Never above max.
4a. Witch plan against his engine: if you own no Militia and can afford it, buy 1.
4b. Support card if X is at its target, affordable and below its max.
4c. Engine plan (replaces 4-4b; 1 and 2 change as below): buy the first affordable card still missing from this list: attack (Militia, else Bandit), draw, village, draw, extra (Market, else Festival), village, draw, extra [guess: numbers]. Buy a Village only while you own more terminal Actions than villages; buy a terminal only while terminals <= villages (no limit if no village is left in supply). Only one attack.
- Engine at $8+: Province only if the deck draws itself (5 + Labs + 2 x usable terminal draws (at most villages + 1) >= deck size), or no list piece is left to buy, or P <= 4; else as at $6-7.
- Engine at $6+ with Money >= 8 and P > 4: a missing $5 list piece before Gold; else Gold.
5. $3-$5 (no rule above matched): Estate if P <= 2, else Silver.
6. $2: Estate if P <= 2; else Moat if section 7 says so; else nothing.
7. Never buy Copper or Curse.

## 3. Endgame rules (override section 2)
- **Win now:** if buying the last Province (or a card emptying a 3rd pile) leaves you ahead on points, buy it.
- **Penultimate Province Rule:** don't buy the second-to-last Province if Felipe could then take the last and win; buy a Duchy.
- P <= 2 and behind: buy the most VP you can afford.
- Never take the last Province if it leaves you behind or tied (it ends the game); buy a Duchy.
- Rule 4 counts: terminals 1, or 2 at 16+ cards; non-terminals max(1, deck size / 5 rounded down), capped at max.

## 4. Play order (action phase; re-check after each play)
1. Non-terminals first: cantrips (Laboratory, Market, Sentry, Poacher, Merchant, Harbinger), then villages (Festival, Village), then Cellar (discard Victory/Curse, draw that many).
2. Throne Room, if another Action is in hand: on the best target (Laboratory/Market > Witch > Smithy/Council Room > Militia > Library > others).
3. Terminals (only with an action left):
   - 2+ actions left: terminal draw first (Smithy, Council Room, Moat; Library last, draws to 7), then others.
   - 1 action left: the single best terminal: Witch > Militia > Smithy/Library/Council Room > Bandit > Moneylender (only with a Copper in hand) > others. Chapel/Remodel/Workshop etc. last.
4. No action left or no Action in hand: nothing to play. Play all treasures.

### Militia hit (discard down to 3)
Keep the 3 cards worth most money this turn: discard Curses, then Victory cards, then Coppers, then the weakest. Values: treasures = coins; Witch/Council Room 3.5, Smithy/Library/Bandit 3, Militia 2.5, Laboratory/Market/Festival 2, Moneylender 2 (with a Copper kept), others 1; only one terminal counts unless a village is kept.

### Choice cards
"Late" = 4 or fewer Provinces left. "Plan card wanted" = plan card in supply, affordable, and fewer copies than rule 4 asks.
- Chapel: trash Curses, then Estates (not late), then Coppers (at most 3, only while the deck keeps $7+ money). Max 4 cards.
- Cellar: discard Curses, Victory cards, and unplayable terminals (keep the best one).
- Remodel: late: Gold -> Province, else Silver -> Duchy, else Curse -> Estate. Not late: Curse -> a $2 card (Moat/Cellar if in supply), Estate -> plan card up to $4 if wanted, else Silver. Never remodel a Province. Nothing good: Copper -> a $2 card.
- Mine: Silver -> Gold, else Copper -> Silver (to hand).
- Workshop: late (3 or fewer Provinces): Estate. Else plan card up to $4 if wanted, else Silver.
- Artisan: gain to hand: late Duchy; else plan card up to $5 if wanted; else Laboratory/Market if in supply; else Silver. Put back: unplayable Action; else a treasure whose loss keeps the same buy ($8/$6/$5/$3); else Victory/Curse; else cheapest card.
- Poacher: discard Curses/Victory, then the weakest (Militia-hit values). 
- Sentry (generic): trash Curses, Estates (not late), Coppers (while deck keeps $7+); discard other Victory; put back the rest, best on top.
- Harbinger (generic): put your best discarded card on top: Gold > plan card > Silver. Skip if junk.
- Vassal (generic): if it discards an Action, play it.
- Library (generic): set aside drawn Actions unless you have an action left.
- Throne Room: target as in rule 2; a choice-card target applies its choice rule twice.

## 7. Opponent tracker (no guessing his hand)
- His deck = gains and trashes in the log. VP: page score when shown, else log count (shown as a check).
- His attacks = attack cards he owns.
- Endgame warnings (info, both turns): P = 1 and he would be ahead after the last Province -> "he wins if he takes it". P = 2 and you are not ahead -> "if you take one, he can end it".
- **Moat vs attacks:** he owns Witch or Militia, Moat in kingdom, you own none -> buy 1 Moat with $2 (rule 6).
- **His engine** (after each gain, first match, one panel line). Village engine: Village + Festival >= 2 and Smithy + Council Room + Library >= 2. Lab engine: Laboratory >= 3. Thin deck: owns Chapel or Sentry and trashed >= 4 cards. Sentry-Vassal: Sentry and Vassal >= 2. Money: none of these after 8 gains. Only Village/Lab changes buys.
- **Engine ready** (same line): 5 + Labs + 2 x usable terminal draws (at most villages + 1) >= his deck size.
- **Gardens rush:** he owns >= 2 Gardens, or >= 3 Workshops, or 1+ Gardens with 20+ cards -> panel warning "He is rushing Gardens: the game may end on piles, take points sooner". While he rushes (checked after section 3, before section 2):
  - "Piles threatened" = empty piles + piles with 1-3 cards left >= 2.
  - $8: Province (no "money >= 16" wait), unless section 3 forbids it.
  - $5-7: Duchy if piles are threatened or Provinces <= 6.
  - $4: Gardens to deny him if piles are threatened or he has 20+ cards.
  - $2-4: Estate if piles are threatened.
  - Never take the last card of a pile when 2 piles are empty unless it leaves you ahead (game ends).
- Attack notes: Witch: your Curses, Moat. Militia: Moat, Library. Bureaucrat/Bandit: minor.


## Archived from STRATEGY.md on 2026-12-23 (Engine-off evidence)
- **ENGINE is OFF (v1.0.10, `ENGINE_ON=false`)**: in the sim, Big Money + support beat the Engine plan 62% (random kingdoms) and beat the Felipe stand-in (Chapel+Lab bot, `felipe`) 79% vs 69%; Chapel/Lab kingdom: Engine 7% vs Felipe, BM+support 61%. Rules below stay for a future better engine.
- (old) ENGINE only with Laboratory in the kingdom: Laboratory AND a draw card AND (Chapel or Sentry OR a village) (v1.0.6). No Laboratory (e.g. Chapel+Smithy+Village) = Big Money + plan card: the engine version bought Villages/Smithies with no money and lost.
- **Witch in the kingdom = never Engine** (v1.0.9): Big Money + Witch beat the Engine plan 91% vs 13% against BM on the real lost kingdom (sim, 400 games).
- Keep Silver 4: in the sim a cap of 2 starves the deck (0.2% vs v1.1.1). No separate Bandit rule: Markets before Gold lost (sim).
- Engine-Village is not used (it loses).
