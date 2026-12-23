# Engine mode rules (OFF since v1.0.10; moved from docs/STRATEGY.md)

## 2. Engine mode
Terminal = an Action with no +Action (Smithy, Council Room, Library, Militia, Witch, Moneylender, Remodel...). Trashers (Chapel, Remodel, Moneylender) do not count as terminals (v1.0.1). Villages = Village + Festival.
**Golden rule:** buy a new terminal only if terminals = 0 OR terminals < villages. If terminals >= villages, a village comes first.

### 2a. Thin the deck (first)
- Chapel: buy with $2-$4 while deck <= 16 (with $5+ only if the kingdom has no Laboratory/Sentry). Limit 1.
- Sentry: limit 1 with a Chapel in the kingdom, else 2. Moneylender and Remodel only if no Chapel: limit 1 each, early (deck <= 16).
- Chapel trashes up to 4: Curses, Estates (not late), then Coppers while the deck keeps >= $3 of treasure money ($4 if no Silver/Gold/Market/Festival yet) [guess].
- Sentry trashes the same way. Play Chapel before other terminals while there is junk in hand.

### 2b. Buys (first match; section 4 overrides)
1. $8+: Province if the deck turns (2c) or Provinces left <= 4. Duchy instead if section 4 forbids the Province.
2. $5-$7: Duchy if (the deck turns and P <= 5) or P <= 4.
2b'. Witch war (v1.0.1): Witch in the kingdom, no Chapel, $5+, 3+ Curses left: Witch before any Market/Festival/Lab. 1st Witch always; 2nd only with a village. 
3. Trasher of 2a.
4. More terminals than villages and $5: Festival.
5. Laboratory / Market: Market first when there is no +Buy yet (and 1 Lab owned), else Market when Markets < Labs / 2 (rounded up), else Laboratory. No copy limit, EXCEPT: with no real draw card owned (Lab, Smithy, Council Room, Library, Witch) and a terminal draw available, only 1 Market; the draw card comes first (v1.0.1).
6. Terminal draw if the golden rule allows: Council Room first while there is no +Buy, then Smithy, then Library (max 1).
7. Village (Festival at $5) when terminals >= villages and a terminal draw is in the kingdom (max 5 villages).
8. Cellar ($2-$4): 1 (2 if no Chapel) once you own a draw card or a village.
9. $2+ and P <= 2: Estate.
10. $8: Gold. $6-$7: Gold. $3-$5: Silver. Else nothing. Never Copper or Curse.
Militia is only an optional terminal. Witch: see 2b'.

### 2c. "The deck turns"
reach = 5 + Labs + 2 x min(Smithy + Council Room + Library, villages + 1).
Turns when reach >= deck size - (2 + 2 x Provinces owned) AND money (treasures + 2 per Festival + 1 per Market) >= 8 [guess]. No "$16 of treasure" needed.

