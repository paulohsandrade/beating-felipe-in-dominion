# HANDOVER - state right now (keep under 450 words; history goes to CHANGELOG)
Updated: 2026-12-23 (v2.0 S3 done, v1.1.3; S4 next)

## Next step (read ONLY this section when /next runs)
Goal: BACKLOG 40, stage S4: play order (fix Throne Room first, then compare the few legal orders by sampling the known draw pile).
Route: sonnet+quick
Read first: `docs/plans/v2.0-architecture.md` (S4); grep `recommendPlay` and `Throne Room` in `dominion-advisor.js`; `liveState` for the draw pile; STRATEGY play rules.
Do: 1) fix Throne Room choice; 2) compare legal orders by sampled draws; 3) `node --check dominion-advisor.js`; 4) give the owner the suite command to run.
Done when: no loss on the suite and a gain on Throne Room/Sentry/Chapel kingdoms; otherwise ship only the Throne Room fix.
Do NOT: turn rollout on in the panel (S5); edit `loader.user.js`; click or play in the game for the user.
Ask me before: releasing to `main` outside /finish.

## After that (one line each, max 3)
- BACKLOG 40: S5 rollout in the browser (run it only when `live` is certain and `synced`).
- BACKLOG 20: review the owner's next live game when a log is attached.
- Optional: owner's bot game with Harbinger, Throne Room, Vassal, Bureaucrat, Artisan, Mine, Library to confirm log wording.

## Now
- S3 done (v1.1.3, released 2026-12-23 with owner OK): `liveState` rebuilds my zones from the log; `node sim/replay.js <logs>` on 13 games, 0 count mismatches; screen hand agrees 367/379 (lags a refresh). Rules do not use it yet. Fix: last card of "a, b, and c" lines was not counted.
- S0-S2 done: S2 rollout passed (vs v112 62.1%, felipe 83.5%). Numbers in CHANGELOG and `docs/SIM_BASELINE.md`.
- v1.1.2 (on main, not played live): Engine-Lab buys Labs earlier, Province from $16; vs felipe+Bandit still losing (41%).
- Engine OFF since v1.0.10. Open doubts (BACKLOG 20): `$8 -> Gold if money < 16`, Sentry play.
- Felipe is a strong player: won 3 games with draw/trash engines; no logs.

## Gotchas
- Local `main` is stale (releases push `dev:main`): use `--gate origin/main`.
- With an unchanged advisor the gate is a mirror (~50%) and cannot PASS.
- Merge `origin/main` into `dev` before fast-forwarding `main`.
- `explainBuy` is loaded in `sim/load.js` with a cheap copy instead of its JSON clone; a new `JSON.` use there turns the shortcut off.
- `sim/DomBots.xml` stays untracked.
- Owner uses Brave; Claude in Chrome only sees tabs in its own tab group, so the user must log in to dominion.games there.
- Panel off-screen: `localStorage.removeItem("domAdvisor.pos")` in Console.
- Kingdom is random; dominion.games custom tables are unrated.

## Open questions
- None (Gardens test set aside; owner chose S2 on 2026-12-23).
