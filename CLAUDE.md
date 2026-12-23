# beating-felipe-in-dominion - project rulebook

Tampermonkey userscript for dominion.games that advises what to buy/play, so the owner can beat one friend (Felipe) in ONE private, unrated game as a prank. Owner: paulohsandrade (not a programmer: explain results in plain words, decide technical details yourself). Same setup as `D:\claude-projects\kittens-auto` - copy its patterns when in doubt.

## Scope
- **Base set only** (2nd edition, 26 kingdom cards), 2 players. No expansions.
- Felipe is a STRONG player (advanced base-set engines, beat the owner every time), not casual. The bar is beating a strong human; not full optimal play. A simulator (`sim/`, BACKLOG 23-28) measures versions against bots, with the best current advisor as the Felipe stand-in.
- Only uses information visible to the player. It recommends; it never clicks or plays for the user.

## Where things are
- `dominion-advisor.js` - the main script (to be created). One file, no build step. Starts with `const VERSION = 'x.y.z'` and a `window.__domAdvisorLoaded` guard, like kittens-auto.js.
- `loader.user.js` - Tampermonkey loader (to be created, adapted from kittens-auto's loader). Fetches `dominion-advisor.js` from GitHub `main` on every page load, so updates are instant on reload. Once released, never edit it (users would have to reinstall).
- `docs/STRATEGY.md` - the rules the advisor implements. Change rules there first, then code.
- `docs/HANDOVER.md` - current state and next step. `docs/BACKLOG.md`, `docs/DECISIONS.md` (user decisions are binding), `docs/CHANGELOG.md`.

## Script structure
- Sections in `dominion-advisor.js`: card data -> strategy (pure functions, no DOM) -> state reader (manual input first, page reading later) -> panel UI.
- Keep the strategy section free of DOM code (pure functions), so it is easy to check by hand or test later if ever needed.
- Panel: small, movable, collapsible, out of the way of the game UI; settings in localStorage.

## Working rules
- Budget first: the user is on the Pro plan. One step per reply, read only the docs you need, short tool output.
- Git: work on `dev`, commit after each finished change, push at milestones. `main` = what Tampermonkey loads: merge `dev` -> `main` (fast-forward) only after `node --check dominion-advisor.js` passes, and bump `VERSION` on every release.
- Release gate (user decision 2026-12-22): before merging `dev` -> `main`, run `node sim/sim.js --gate main` and require GATE PASS (together with `node --check`).
- Commits: author paulohsandrade <paulohsandrade@users.noreply.github.com>; end messages with the attribution lines the session gives you.
- Every buy/play rule in code must match `docs/STRATEGY.md`; update both in the same change.
- Check how dominion.games actually works (page/DOM/JS objects, in a game vs bots) before relying on guesses; write verified findings into HANDOVER "Gotchas" or a new docs/SITE_FACTS.md.
- Ask before adding dependencies.

## Autonomous mode (`/next auto`, user decision 2026-12-10, copied from petsafe-anestesia)
- Show the BACKLOG queue as a table listing ALL open tasks; the user picks as many as they want by number. Independent tasks MUST run in parallel in subagents; one branch (`dev`), commits only, no asking for input; mark `[x]` when each verified task is closed.
- Stop and write the question in HANDOVER when touching: secrets, deleting/changing data, `loader.user.js`, `main` / releases, new dependencies, or after 2 failed checks (`node --check` or a game test). Never run /finish nor open a PR.
- **No rework:** (1) before writing the queue/Next step in /finish, check each item against `git log --oneline` and a grep of `docs/CHANGELOG.md`; drop what is done. (2) In /next (incl. `auto`), before starting, 1 grep of CHANGELOG; if already done, mark `[x]` with the commit/PR and move on. (3) Every closed task is marked `[x]` in BACKLOG and HANDOVER with its commit/PR. (4) Every new queue item names the file/check that proves it is done.

<!-- claude-kit:start -->
## Docs workflow (claude-kit)
- Current state: `docs/HANDOVER.md`. Next step: top section "Next step" of `docs/HANDOVER.md` (written by /finish; /next reads only it). Backlog: `docs/BACKLOG.md`.
- Never read whole: any .md or log over ~3,000 words and any data/route file. Use grep or the summary at the top.
- Verification before /finish: `node --check dominion-advisor.js` (syntax only). No unit tests in this project (user decision 2026-12-10); real check = a game vs bots.
- Security review: none.
- Finish checklist (what /finish updates): BACKLOG (tick/add items), CHANGELOG (finished items), DECISIONS (new user decisions, dated), HANDOVER 'Now'.
- Extra rules: /finish always merges its PR (user decision 2026-12-10): merge `origin/main` into `dev`, push `dev`, then `git push origin dev:main` (fast-forward; GitHub marks the PR merged). Still requires `node --check` to pass first.

# Compact instructions
Keep: the current task, files changed, branch and last commit, VERSION, open questions. Plus the generic list in ~/.claude/CLAUDE.md.
<!-- claude-kit:end -->
