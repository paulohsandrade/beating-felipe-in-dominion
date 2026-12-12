# STRATEGY notes (archived from docs/STRATEGY.md, 2026-12)

## Base set 2E kingdom cards (moved from STRATEGY.md section "Base set 2E kingdom cards")
Cellar, Chapel, Moat, Harbinger, Merchant, Vassal, Village, Workshop, Bureaucrat, Gardens, Militia, Moneylender, Poacher, Remodel, Smithy, Throne Room, Bandit, Council Room, Festival, Laboratory, Library, Market, Mine, Sentry, Witch, Artisan.

## Text moved out of STRATEGY.md on 2026-12-12 (wording kept; rules stay in STRATEGY.md)
- Summary (old): "pick one "Big Money + X" plan, then follow fixed buy/play rules, based on published Big Money bots (Smithy-BM, Double Witch, "Big Money Ultimate"); no simulator (see DECISIONS). Tune only after bad advice in games vs bots."
- Section 1 "Against his engine" (old): "(section 7 says village or Lab engine, and Militia is in the kingdom): Militia ranks right after Witch. No Witch in the kingdom: Militia is the plan card (support as in its row below). Witch plan: also own 1 Militia (rule 4a)."
- Support table, "Why" column (old, one row each):
  - Witch, Smithy, Council Room, Militia, Bandit: "non-terminal, never collides"
  - Library: "Festival: money without hand cards, so Library draws more; Lab shrinks Library's draw"
  - Laboratory, Market: "one terminal to thin Coppers; never collides"
  - Moneylender: "non-terminal money"
- Section 1 (old) "Not used: Village + terminal draw (engine; too slow)." and "Not in v1: engines (Village chains), Workshop/Gardens rush, Chapel strategies (we only defend against his rush: section 7)."
- Section 2 heading (old): "(check top to bottom, take the first that applies)"; rule 5 (old): "(no rule above matched)" is kept in STRATEGY.md.
- Section 4 heading (old): "(action phase; one card at a time, re-check after each play)".
- Section 4 Choice cards heading (old): "### Choice cards (what to pick when the card asks)".
- Section 6 (old): "Play/buy advice on my turn; on Felipe's turn the plan explanation (and Militia discards)." and "Each advice line has a plain-language reason and a card tip, to teach the game ("?" hides them)."
- Section 7 (old) parentheticals: "(section 3's Penultimate Province Rule does the buying)"; Gardens "(each is 2+ points for him)".
- Section 0 (old) line: "The 26 cards: card data in `dominion-advisor.js`; list in `docs/archive/STRATEGY-notes.md`." (heading "## Base set 2E kingdom cards" removed; pointer kept in the header block.)
- Section 1 table "Kind" column (old, by rank): Witch terminal attack; Smithy terminal draw; Library terminal draw; Council Room terminal draw; Militia terminal attack; Laboratory non-terminal; Bandit terminal attack; Market non-terminal; Moneylender terminal.
- Section 3 (old) "Rule 4 counts (as coded):"; section 7 (old) "Duchy timing stays by Provinces left (section 2); his score drives section 3."; section 5 (old) "(minimum; read from the page, no typing)" kept in STRATEGY.md.

## 5. State the advisor needs (minimum; read from the page, no typing)
- Kingdom (once per game).
- Your coins this turn (treasures in hand + action effects).
- Your deck: cards, Money, Golds, copies of X.
- Supply: Provinces left, Duchies left, empty piles.
- Both players' VP totals.
Not needed: Felipe's deck contents, draw-pile order.

## 6. Display
- Play/buy advice on my turn; on Felipe's turn the plan explanation and Militia discards.
- Each advice line: plain-language reason and card tip ("?" hides them).


## Text moved out of STRATEGY.md on 2026-12-12 (trim to 1450 words; wording kept)
- Summary (old, part): "No simulator (see DECISIONS)."
- Section 1 (old, after support table): "Not used: Village + terminal draw."
