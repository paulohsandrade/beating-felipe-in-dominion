# SITE_FACTS - how dominion.games exposes game data (verified 2026-12-10)

Checked in Brave, on a game vs 1 bot before "Start Game" was pressed (kingdom, piles, starting cards shown). Nothing was clicked. The script runs in page context.

## Summary: all 6 items are readable from the DOM
| Item | How to read it | Verified |
|---|---|---|
| Kingdom | `.card-stacks` children whose `.name-layer` text is not a basic card (Copper/Silver/Gold/Estate/Duchy/Province/Curse). 10 found, plain English names (e.g. "Council Room"). Also `kingdom-viewer anonymous-card .name-layer`. | yes |
| Supply counts | Same stack element: `.counter-layer` text = cards left (Province 8, Copper 46 with 2 players). | yes |
| Hand | My cards: `.card-stacks` children with a name, at the bottom of the screen (pre-game: Copper x7, Estate x3, count in `.counter-layer`; same cards are grouped). Opponent hand: stacks with no name (card backs) above the top edge. Tell the zones apart by `getBoundingClientRect().top`; there is no zone class. | pre-game only; recheck during a turn |
| Coins / actions / buys | `status-bar-counters counter-element`: visible elements read "N Actions", "N Buys", and a bare number (coins). Text from `div.text-fitter-node` (each also has a `.text-fitter-duplicate` copy: read only the node, or the text doubles, e.g. "33"). | layout yes; values all 0 before start |
| Game log | `.log-line` elements, plain text, e.g. "L starts with 7 Coppers." Players appear as one-letter initials. Inside `.log-scroll-container`. | yes |
| VP (both players) | `player-info` x2: name in `player-info-name`, VP in `player-info-vp .text-fitter-node` (3 each at start). Visible to both players in this game. | yes |

## JS objects
- `angular` (1.x) and `webclient` are globals, but Angular debug info is off (no `.ng-scope`, `scope()` returns nothing), so the live game state was not found via JS.
- Message/data classes are global (`GameStateChange`, `CardMove`, `LogEntryName`, `CardList`, ...). Not needed: the DOM has everything.

## Gotchas
- Text fitters duplicate text: use `.text-fitter-node` only.
- Card stacks are one flat list in `.card-stacks` (basics, kingdom, opponent hand, my hand); zones only differ by screen position.
- VP display may be an option on the site; if off in Felipe's game, count VP from the log.
- The advisor panel sits top-right over the game log header; fine but may hide the first log lines.
- To inspect with Claude in Chrome, the game must be in a tab of Claude's tab group (log in in that tab; passwords are typed by the user).

## Game log wording (verified 2026-12-23 on 13 saved games)
- `shuffles their deck` comes before the `draws` line, also when a draw spans the shuffle. My draws name the cards; the opponent's show only a count.
- No cleanup line: a draw by the turn's owner that no card caused is the end-of-turn cleanup.
- Sentry: `looks at`, then `trashes` / `discards` / `topdecks`. Bandit: `reveals`, `trashes`, `discards`. Cellar: `discards`, then `draws`.
- Lists of 3+ use ", and". Seen: Chapel, Cellar, Remodel, Sentry, Bandit, Poacher, Militia. NOT seen yet: Harbinger, Throne Room, Vassal, Bureaucrat, Artisan, Mine, Library (parser guesses).
- The screen hand can lag the log by a refresh (367 of 379 checks match within a few lines).
