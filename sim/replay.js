'use strict';
// Replays downloaded game logs through liveState (v2.0 S3).
// Usage: node sim/replay.js <log.txt> [...]   One line per game: count mismatches and screen-hand checks.
const fs = require('fs');
const { liveState, CARDS } = require('../dominion-advisor.js');

const games = new Map(); // same game saved in several files: keep the longest copy
for (const file of process.argv.slice(2)) {
  for (const block of fs.readFileSync(file, 'utf8').split(/^(?==== Game )/m)) {
    const head = block.match(/^=== Game .*\| (\S+) vs /);
    if (!head) continue;
    const lines = block.split(/\r?\n/).slice(2);
    const id = (block.match(/Game #\d+/) || [head[0]])[0];
    if (!games.has(id) || games.get(id).lines.length < lines.length) games.set(id, { me: head[1], lines });
  }
}

const list = o => Object.keys(o).sort().map(c => o[c] + ' ' + c).join(', ');
let bad = 0;
for (const [id, g] of games) {
  const log = g.lines.filter(l => !/^\s*>>>/.test(l));
  const st = liveState(log, g.me);
  let checks = 0, diff = 0, first = '', at = 0;
  for (const l of g.lines) {
    if (!/^\s*>>>/.test(l)) { at++; continue; }
    const h = l.match(/\| Hand: ([^|]+?) \|/);
    if (!h || h[1] === '?') continue;
    const screen = {};
    for (const c of h[1].split(', ')) if (CARDS[c]) screen[c] = (screen[c] || 0) + 1;
    checks++;
    // the screen can lag the log, so accept the hand of any of the last few lines
    let mine, ok = false;
    for (let k = at; k >= Math.max(0, at - 8) && !ok; k--) { const h2 = liveState(log.slice(0, k), g.me).hand; if (k === at) mine = h2; ok = list(h2) === list(screen); }
    if (!ok) { diff++; if (!first) first = `log line ${at}: parser [${list(mine)}] screen [${list(screen)}]`; }
  }
  if (st.uncertain) bad++;
  console.log(`${id}: ${log.length} lines | count mismatch: ${st.why || 'none'} | hand checks ${checks - diff}/${checks}${first ? ' | ' + first : ''}`);
}
console.log(`${games.size} games, ${games.size - bad} with no count mismatch, ${bad} uncertain`);
