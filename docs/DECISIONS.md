# DECISIONS (binding user decisions, newest first; never edit old entries, add a new one that replaces them)
## Summary (max 12 lines: the decisions in force right now)
- No unit tests: verification is a syntax check plus trying it in a game vs bots.
- Delivery: Tampermonkey userscript hosted on GitHub, loaded by a fixed loader so updates are instant on page reload - same setup as kittens-auto.
- Purpose: a prank - beat Felipe in one private game; no rated/online-ladder use.
- Base set only, no expansions; 2 players.
- Felipe is a STRONG player (builds advanced engines with the base set, beat the owner every time), NOT casual. The bar is "beat a strong human"; v2.0 may use Monte Carlo buy rollouts (2026-12-23, see Log).
- Tool only reads/shows information the player can already see; it recommends, the user plays.
- Built in Claude Code on the PC.
- No typing during the game: advisor reads state from the page; manual input only as fallback.
- Repo stays public under its current name. Kingdom random; no fixed game date (practice vs bots first).
- v1.0.0 fresh start (2026-12-22): two modes only (Engine, Big Money + Support); no rules reacting to Felipe's deck until we have his logs. Replaces "counter Felipe's engines" and the Big Money core.
- Simulator `sim/` is WANTED (2026-12-22, replaces every earlier "no simulator"): random 10-card kingdoms from all 26 cards; opponents = published bots + the best current advisor version (stand-in for Felipe); rule changes on `dev` need no asking, releases to `main` go via /finish. Strategy details are Claude's call.

## Log
- 2026-12-23 - v1.1.3 released to `main` with GATE FAIL (user): advice rules unchanged, so the gate is a mirror (49.9% +-3.2 vs origin/main, 0 errors). For this release only.
- 2026-12-23 - v2.0 plan approved (user, `docs/plans/v2.0-architecture.md`): Monte Carlo buy rollouts allowed, in ~10 ms slices, at most 2 s per turn, rule advice shown at once and changed only on a clear lead, no Web Worker. The opponent's deck/discard may be rebuilt from the visible log and fed to simulations with random hands; no hidden information is read. Replaces "rejected: Monte Carlo" and "no guessing his hand or deck order" (2026-12-10) and the 300 ms / no-rollout limit beyond the turn-1 pick (which stays < 300 ms; still no evolution in the browser). Order: S0 + S1 first; the owner reviews S1 numbers before S2. Benchmarks over 1-2 minutes: give the owner the PowerShell command with `--workers`.
- 2026-12-22 - Simulator approved (user): BACKLOG 23-28 (plan: planner, 2026-12-22). Replaces "No simulator" (2026-12-10, 2026-12-12). Kingdoms random from all 26 base cards each game. Self-play alone is not a score (about 50% by construction): measure against several bots; the "Felipe stand-in" opponent is the best advisor version we have at the time, not a casual bot. Default weights: equal, with the Felipe stand-in counted double. Rules may change on `dev` when the simulator backs it.
- 2026-12-22 - Correction (user): Felipe is NOT a casual player; he builds advanced engines with the base set and beat the owner every time. Replaces the "beat a casual player" wording in CLAUDE.md and DECISIONS.
- 2026-12-22 - Fresh start for v1.0.0 (user): Felipe wins with fast draw/trash engines, Big Money lost every time; old patches (Chapel-Lab, opponent engine detection, Gardens rush, Moat rule) removed. Engine mode: terminals only when 0 or < villages; Chapel keeps >= $3 money ($4 without +$ cards); Cellar allowed; Witch/Militia optional in Engine mode, priority in Big Money.
- 2026-12-10 - No unit tests for this project (user: "we will probably not need them"). Verification = `node --check dominion-advisor.js` + a game vs bots. Replaces the `node --test` rule.
- 2026-12-10 - Repo stays public as "beating-felipe-in-dominion" - Felipe has no GitHub and won't look.
- 2026-12-10 - Goal: no typing during the game; read the page; site check comes before the panel.
- 2026-12-10 - No simulator - rejected: no open code to build on; use published bot rules.
- 2026-12-10 - Strategy thresholds and plan ranking delegated to Claude.
- 2026-12-10 - Kingdom will be random; game date open, after practice vs bots.
- 2026-12-10 - HANDOVER 'Next step' lists 5 steps on purpose (/next auto lays them out for parallel work).
- 2026-12-10 - Tampermonkey userscript on GitHub with a loader for instant updates, like kittens-auto - replaces the earlier "companion page (A) vs Chrome extension (B)" options.
- 2026-12-10 - Built in Claude Code; the first session only set up the docs.
- 2026-12-10 - Advice does not need to be perfect, just enough to beat an average player - rejected: Monte Carlo / tree-search engine for v1.
- 2026-12-10 - Base set only, no expansions - matches how the user plays with Felipe.
- 2026-12-10 - Use only in a private game vs Felipe as a prank, not in rated matches - user has no interest in rated play.
- 2026-12-10 - /finish always merges its PR into main (fast-forward dev -> main after node --check).
- 2026-12-10 - STRATEGY clarifications OK: $5 with no rule -> Silver; never take the last Province if it leaves you behind/tied; rule-4 copy counts as coded.
- 2026-12-10 - /next auto mode rules copied from petsafe-anestesia (CLAUDE.md).
- 2026-12-10 - Released 0.1.0 before a live check (owner chose speed).
- 2026-12-10 - Opponent tracker stays light: track Felipe's VP, Provinces left and his attack cards only; no guessing his hand or deck order.
- 2026-12-10: No "hide panel" key (owner dropped it).
- 2026-12-12 - Strategy must be based on researched base-set meta, not invented plans; the advisor should try to identify the engine the opponent is building and counter it.
- 2026-12-12: Owner said to build BACKLOG 18: a simulator `sim/sim.js` is allowed (replaces the 2026-12-10 "no simulator") and STRATEGY rules may change when research or the simulator backs it.
- 2026-12-12 (later, replaces the line above on the simulator): no simulator. STRATEGY rules may still change when research or real games support it.

- 2026-12-22: release gate `node sim/sim.js --gate main` must PASS before merging dev -> main (added to CLAUDE.md).
- 2026-12-23: no from-scratch evolution and no multi-threading in the browser. Engine plans are trained offline (Engine-Lab, Engine-Village) and picked at turn 1 by a short simulation (< 300 ms). Engine rule to test: trasher early, keep Golds/money, hold Province until deck money ~$18-21 (or P <= 4). Measured only on kingdom B vs BM+support.
- 2026-12-23 - Long sim searches (`sim/runner.js`, `sim/evolve.js`) are run by the owner in their own PowerShell (BACKLOG 31, 32): never run them unless they explicitly ask for an overnight run; give the exact command and wait for `sim/out/best-*.json`.
- 2026-12-23: Engine-Village is dropped; only validated plans are used (Engine-Lab, the money+buy lists, BM+support).
- 2026-12-23: Penultimate Province: hold it (Duchy) only if ahead and still ahead after Felipe takes the last one; behind or tied with $8+, always buy the Province.
- 2026-12-23: Engine-Lab buys Laboratories earlier (user request). The asked Silver cap of 2 and a Bandit-specific rule were not adopted: both measured worse in the sim.
- 2026-12-23: owner chose v2.0 S2 (rollout) now; the Gardens test is set aside. Rollout may replace the advisor's buy only if S2 passes (plan docs/plans/v2.0-architecture.md).
- 2026-12-23: benchmarks of about 1h30 are too long; the owner gets a lean run of a few minutes first, and the full run only to confirm.
