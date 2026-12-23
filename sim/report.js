'use strict';
// node sim/report.js [--games N] [--seed S] : advisor (current) vs every opponent; writes sim/out/report.txt
// Felipe stand-in = the current advisor itself (mirror, ~50%); v107 = frozen v1.0.7 baseline (= v1.0.6 strategy, refactor only).
const fs = require('fs');
const path = require('path');
const { match, fmt } = require('./sim.js');
const argv = process.argv;
const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : +argv[i + 1]; };
const games = opt('--games', 1000), seed = opt('--seed', 1);
// Kingdom like the 2026-12-22 lost game (Chapel + Smithy + Village engine; rest filled by hand).
const LOST = ['Chapel', 'Smithy', 'Village', 'Militia', 'Moneylender', 'Market', 'Laboratory', 'Witch', 'Cellar', 'Remodel'];
const out = [`report: advisor (current dominion-advisor.js) | ${games} games each, seed ${seed}`];
for (const opp of ['bm', 'smithy', 'witch', 'v107', 'advisor']) {
  const r = match('advisor', opp, games, seed, null, true);
  out.push(fmt(r) + (r.lost.length ? ` | first losing seeds: ${r.lost.slice(0, 3).map(x => x.seed + (x.swap ? 's' : '')).join(', ')}` : ''));
}
out.push('--- fixed "lost-game-like" kingdom: ' + LOST.join(', '));
for (const opp of ['bm', 'smithy', 'v107']) out.push(fmt(match('advisor', opp, Math.min(games, 400), seed, LOST, true)));
out.push('replay a loss: node sim/sim.js --replay <seed> advisor <opp> [--swap if seed ends with s]');
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'out', 'report.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
