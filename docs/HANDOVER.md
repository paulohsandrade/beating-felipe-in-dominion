# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v2.0.0 released to main)

## Next step (read ONLY this section when /next runs)
Goal: check the owner's first v2.0.0 games (bot test, then Felipe).
Route: sonnet+quick
Read first: the attached log; its "rollout" advice lines.
Do: confirm no freeze and no read error; `node sim/replay.js <log>`; fix what broke (panel button "rollout" off = fallback).
Done when: a real game shows the rollout line with no freeze.
Do NOT: edit `loader.user.js`; click or play in the game for the user.
Ask me before: releasing to `main`.

## After that (one line each, max 3)
- BACKLOG 20: review the owner's next live game when a log is attached (check the rollout lines).
- Optional: a bot game playing Harbinger, Throne Room, Vassal, Bureaucrat, Artisan, Mine to confirm log wording.

## Now
- S4: Throne Room picks its target first (55.3% +-0.8 head-to-head with forced Throne Room buys; suite unchanged). Sampled draw-pile ordering tried: no gain, rejected.
- S5: engine now lives in `dominion-advisor.js` (`sim/engine.js` re-exports it); panel rollout with on/off button. 100 games per opponent: +9.5 / +10.5 / +8.0 (+-10) over rules only (vs v112, bms, felipe). Panel tested on a fake page from saved logs (0.3-1.3 s, slices <= 17 ms), not in a real game.
- New log #187512509: only Chapel and Library were played; other S3 card wordings still unconfirmed.
- S3 done (v1.1.3, released 2026-12-23 with owner OK): `liveState` rebuilds my zones from the log; `node sim/replay.js <logs>` on 13 games, 0 count mismatches; screen hand agrees 367/379 (lags a refresh). Rules do not use it yet. Fix: last card of "a, b, and c" lines was not counted.
- S0-S2 done: S2 rollout passed (vs v112 62.1%, felipe 83.5%). Numbers in CHANGELOG and `docs/SIM_BASELINE.md`.
- v1.1.2 (on main, not played live): Engine-Lab buys Labs earlier, Province from $16; vs felipe+Bandit still losing (41%).
- Engine OFF since v1.0.10. Open doubts (BACKLOG 20): `$8 -> Gold if money < 16`, Sentry play.
- Felipe is a strong player: won 3 games with draw/trash engines; no logs.

## Gotchas
- Local `main` is stale (releases push `dev:main`): use `--gate origin/main`.
- With an unchanged advisor the gate is a mirror (~50%) and cannot PASS.
- Merge `origin/main` into `dev` before fast-forwarding `main`.
- `sim/DomBots.xml` stays untracked.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games there.
- Panel off-screen: `localStorage.removeItem("domAdvisor.pos")` in Console.
- Kingdom is random; dominion.games custom tables are unrated.

## Open questions
- None (Gardens test set aside; owner chose S2 on 2026-12-23).
