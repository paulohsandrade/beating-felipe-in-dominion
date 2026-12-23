# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v2.1.0 on dev, not released)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 20: review the owner's next games (bot test, then Felipe).
Route: sonnet+quick
Read first: the attached log; its "rollout" advice lines.
Do: confirm coins match Market/+$ turns, no freeze and no read error; `node sim/replay.js <log>`; fix what broke (panel button "rollout" off = fallback).
Done when: a real game shows the rollout line with no freeze.
Do NOT: edit `loader.user.js`; click or play in the game for the user.
Ask me before: releasing to `main`.

## After that (one line each, max 3)
- Owner, optional: `node sim/rollout.js --test --games 1000 --ms 1800 --workers 10` (~40 min) to measure the panel rollout.
- Optional: a bot game playing Harbinger, Throne Room, Vassal, Bureaucrat, Artisan, Mine to confirm log wording.

## Now
- v2.1.0 (dev only): big Monte Carlo box; panel button strong/medium/weak (weaker = 3rd/4th best buy on some turns). Panel not seen in a game. Gate vs origin/main 49.9% (mirror), so FAIL; release needs the owner's waiver.
- Owner wants no more strength work; Felipe looks intermediate (2 logs; recalibrate after 3-5 more).
- v2.0.1 (on main, gate 56.1% +-3.1 vs v2.0.0, 79.3% vs felipe): coins count "gets +$N" lines (Market etc.). Log #187513580 (won 38-31 vs bot) showed it missing Provinces; not yet tried live.
- S5: engine now lives in `dominion-advisor.js` (`sim/engine.js` re-exports it); panel rollout with on/off button. 100 games per opponent: +9.5 / +10.5 / +8.0 (+-10) over rules only (vs v112, bms, felipe). Panel tested on a fake page from saved logs (0.3-1.3 s, slices <= 17 ms), not in a real game.
- v2.0.0 on main: `liveState` rebuilds my zones from the log (14 games, 0 count mismatches; screen hand lags a refresh); the rollout runs only when they match. No open PR for code.
- Plan lists (v1.1.2): vs felipe+Bandit still losing (41%).
- Engine OFF since v1.0.10. Open doubts (BACKLOG 20): `$8 -> Gold if money < 16`, Sentry play.

## Gotchas
- Local `main` is stale (releases push `dev:main`): use `--gate origin/main`.
- With an unchanged advisor the gate is a mirror (~50%) and cannot PASS.
- Merge `origin/main` into `dev` before fast-forwarding `main`.
- `sim/DomBots.xml` stays untracked.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games there.
- Panel off-screen: `localStorage.removeItem("domAdvisor.pos")` in Console.
- Kingdom is random; dominion.games custom tables are unrated.

## Open questions
- Release v2.1.0 to `main` despite GATE FAIL (mirror)?
