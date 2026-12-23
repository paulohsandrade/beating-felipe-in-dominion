# Simulator baseline (v2.0 S0)

Summary (2026-12-23): v1.1.2 on the 20 fixed kingdoms (`sim/suite.js`). Win %: BM+support 50.2, felipe 74.8, felipew 74.5, v1.1.2 49.9. The picker leaves BM+support in only 1 of 20 kingdoms (W1); `felipe` is weak, so S1 needs stronger opponents. 10 hidden kingdoms not run.

Repeat: `node sim/sim.js --suite --games 1000 --seed 1` (about 10 s on 10 workers; same seed = same table).

```
suite: picker win % | 1000 games per cell, seed 1
kingdom       bms   felipe  felipew     v112    worst
E1           50.1     62.6     61.2     50.1     50.1
E2           49.5     66.5     66.5     49.5     49.5
E3           49.5     77.0     77.0     49.5     49.5
E4           52.1     77.0     77.0     52.1     52.1
E5           50.8     64.9     64.9     50.8     50.8
E6           49.1     73.0     73.0     49.1     49.1
E7           52.1     67.9     65.7     52.1     52.1
E8           50.1     74.8     74.8     50.1     50.1
E9           49.2     78.0     78.0     49.2     49.2
E10          50.8     61.2     61.2     50.8     50.8
W1           56.4     58.9     57.4     49.9     49.9
W2           49.6     88.2     88.2     49.6     49.6
W3           49.4     90.1     90.1     49.4     49.4
W4           46.9     90.1     90.1     46.9     46.9
W5           49.6     88.2     88.2     49.6     49.6
R1           50.1     74.8     74.8     50.1     50.1
R2           49.8     77.5     77.5     49.8     49.8
R3           50.1     62.9     61.2     50.1     50.1
R4           50.8     72.8     72.8     50.8     50.8
R5           48.3     90.3     90.3     48.3     48.3
AVERAGE      50.2     74.8     74.5     49.9     49.9
worst opponent: v112 (49.9%) | worst cell: W4 vs bms (46.9%) | errors 0
```

## DomBots (v2.0 S1, 2026-12-23)
Repeat: `node sim/sim.js --dombots --games 1000 --seed 1` (needs the untracked `sim/DomBots.xml`); hand checks: `node sim/dombots.js`.
20 base-only bots converted (4 are 3-4 player variants). Play/choices come from the frozen v1.1.2 advisor, not from DominionSim; meaning of getTotalMoney/Terminal/Cycler is assumed (header of `sim/dombots.js`).
- vs BM+support (random kingdoms with the bot's cards), above 50%: Workshop/Gardens 77.7, Witch 60.0, Bureaucrat/Gardens 57.6, First Game 55.6. The other 16 are below (engines: Council Room/Militia 31.0, Burning Skull 7.5).
- Felipe-strong per suite kingdom (bot win % vs v112): E1 Smithy 55.3, E2 Militia 44.3, E3 Smithy 51.3, E4 Smithy 53.4, E5 Council Room 51.4, E6 Workshop/Gardens 73.4, E7 Smithy 53.4, E8 Smithy 55.3, E9 Smithy 52.2, E10 Council Room 55.5, W1 Smithy 48.2, W2 Workshop/Gardens 78.8, W3 Witch 60.2, W4 Witch 56.8, W5 Witch 64.2, R1 Smithy 55.3, R2 Workshop/Gardens 64.0, R3 Smithy 55.3, R4 Council Room 55.5, R5 Witch 57.8.
