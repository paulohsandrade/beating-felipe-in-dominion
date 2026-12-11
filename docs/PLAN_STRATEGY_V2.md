# PLAN - strategy v2: respect real humans (BACKLOG 16, 17)
Summary: keep BM+X where it is strong (Witch, Smithy, Council Room), add ONE engine plan behind strict kingdom triggers, add score-gap greening, and prove it with a tiny headless simulator (needs user OK: DECISIONS says "no simulator"). Bots on dominion.games are too weak to tell plans apart.

## 1. Plan choice (STRATEGY 1, first match wins)
1. Witch in kingdom -> Double Witch (as now). Curses wreck engines; his Chapel only partly saves him.
2. **Engine** if ALL: village (Village or Festival) + draw (Smithy, Council Room or Laboratory) + trasher (Chapel; Sentry counts as weak) + buy (Market, Festival or Council Room). Library counts as draw only with Festival (Village + Library is anti-synergy).
3. **Chapel-Lab** if Chapel + Laboratory but rule 2 fails: thin to ~8 cards, then Lab/Gold/Market, Province at $8.
4. Else BM+X as today (Smithy > Library > Council Room > Militia > ...). Opponent tracker (BACKLOG 16): he gains Village/Chapel/Lab -> Militia moves above Smithy/Library; Library becomes best vs HIS Militia.
Triggers 2-3 are hypotheses: keep each only if the simulator shows it beats Smithy-BM / the current plan >= 55% in its kingdoms.

## 2. Engine buy rules (numbers)
Counts: V = villages (Village, Festival), T = terminal draws (Smithy, Council Room, Library), L = Labs, B = +buy cards, M = money (Copper 1, Silver 2, Gold 3, Market 1, Festival 2).
- Opening: $4/$3 or $3/$4 -> Chapel + Silver; $5/$2 -> Lab (or Witch-less best $5) + Chapel. Militia in kingdom: Chapel + Militia allowed.
- "Ready" = deck draws itself: 5 + L + 2*min(T, V+1) + 1 (Council Room 3) >= deck cards, and M >= 8.
- Not ready: $8+ Gold if M < 8, else Lab; $6-7 Gold if M < 8 else Lab/Market; $5 Lab (Market if B = 0); $4 Smithy if T <= V, else Silver; $3 Village if V < T, else Silver; $2 nothing (Moat only per section 7).
- Limits: T <= V + 1 (one unsupported terminal); first +buy card by deck 12; second when ready.
- Ready: $16 + 2 buys = 2 Provinces; $13 = Province + Duchy; $8 Province; leftover buy $5 Duchy if P <= 5, $2 Estate if P <= 2.
- Never Estate/Duchy while not ready, except section 3 endgame rules (unchanged, always win).

## 3. Greening and score gap (all plans; G = my VP - his VP, P = Provinces left)
- Keep BM thresholds (Province if Money >= 16; Duchy at $6-7 if P <= 4; at $5 if P <= 5; Estate if P <= 2).
- New: G >= 6 and P <= 3 -> any $5+ buys VP (shorten the game while ahead).
- New: G <= -12 and P <= 4 -> do not take Duchies over Gold unless he can end it in 2 turns (P <= 2): a lost race needs Provinces.
- New: he owns an engine (tracker) -> Province at Money >= 14 (tempo beats his slow start).

## 4. Play order additions (STRATEGY 4)
- Lab/Market first, then a village ONLY if a terminal waits, then terminal draw while actions >= 2 or no village left in hand, payload terminal (Militia/Witch) with the last action.
- Festival before Library (smaller hand, Library draws more).
- Chapel: trash Estates/Curses always; Coppers while M after trashing >= 6 (engine/Chapel-Lab) or >= 7 (BM). Max 4. Stop trashing Coppers once deck has 2 Golds or Golds+Markets+Festivals >= 3. With $5+ in hand and a wanted $5 card, trash only junk not needed for the buy.
- Throne Room: on Lab/Market/Smithy only if an action remains for the draw.

## 5. Simulator (sim/sim.js, node, no dependencies, not loaded by Tampermonkey)
- Loads dominion-advisor.js text, slices from "// ---------- card data" to "// ---------- state reader", runs it with node `vm`: same pickOne/recommendPlay/recommendChoice as the panel, no copy.
- Minimal 2-player game: Copper..Province, Curse, Village, Festival, Smithy, Laboratory, Market, Council Room, Library, Militia, Witch, Chapel, Moat, Moneylender. End on Provinces or 3 piles; turn cap 40.
- `node sim/sim.js <kingdom> <planA> <planB> [games=1000]` prints ONE line: win %, ties, avg turns. Alternate first player.
- Sanity: Smithy-BM beats plain BM ~70%+; Double Witch beats Smithy-BM.

## 6. Steps (one chat each, Sonnet unless noted)
0. BACKLOG 16 as in HANDOVER (unchanged).
1. sim skeleton + treasures/VP + Smithy; sanity line. Done when `node sim/sim.js` prints Smithy-BM vs BM.
2. sim: remaining cards + Militia discards + Witch curses; table of current plans on 6 test kingdoms -> `docs/SIM_RESULTS.md` (<= 30 lines). quick (Haiku) can run the matrix.
3. STRATEGY: write sections 1-4 above (new section 8 "Engine"); code nothing.
4. Code engine + Chapel-Lab plans (choosePlan, pickOne engine branch, Chapel rule). `node --check`.
5. Sim engine plans vs Smithy-BM/Witch-BM/current plan; drop or tune any trigger under 55%. Update STRATEGY + SIM_RESULTS.
6. Score-gap rules (section 3) + play-order tweaks; sim again; keep only what does not lose win %.
7. VERSION 0.7.0, `node --check`, owner plays 1 bot game, then Felipe (save logs).
If a step's check fails twice: stop, write the question in HANDOVER.

## Questions for the owner
- Q1: OK to build the simulator (reverses DECISIONS 2026-12-10 "no simulator")? Without it, steps 1-2, 5-6 drop and triggers stay untested guesses.
- Q2: OK to change existing STRATEGY rules (section 3 greening, Chapel rule, Militia rank) if the sim backs them?
