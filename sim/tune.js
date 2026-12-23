'use strict';
// Usage: node sim/tune.js [--train N games per opponent] [--cands N]
// Random search + hill-climb on TUNE constants. Train on seeds 101+, validate on 3 fresh seed ranges.
// Leave-one-out: tune without opponent X, then test on X. Winner must beat baseline by > 2 SE on the pooled fresh seeds
// AND be positive on every seed range, else the report says "no reliable improvement".
const { match } = require('./sim');
const { BOTS, advisorBot } = require('./bots');
const { makeRng } = require('./rng');

const OPPS = ['bm', 'smithy', 'witch', 'felipe', 'felipew'];
const BASE = { provMoney: 16, duchy6P: 4, duchy5P: 5, estateP: 2, term2Size: 16, nonTermDiv: 5 };
const RANGE = { provMoney: [10, 24], duchy6P: [0, 6], duchy5P: [0, 7], estateP: [0, 4], term2Size: [10, 26], nonTermDiv: [3, 9] };
const argv = process.argv, opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : +argv[i + 1]; };
const TRAIN = opt('--train', 400), CANDS = opt('--cands', 150);

// pooled mean win rate (and SE) of a tune vs a set of opponents on one seed
function score(tune, opps, games, seed) {
  BOTS.cand = () => advisorBot(undefined, tune);
  let m = 0, v = 0;
  for (const o of opps) { const r = match('cand', o, games, seed, null, true); m += r.mean; v += (r.se2 / 2) ** 2; }
  return { mean: m / opps.length, se: Math.sqrt(v) / opps.length };
}
const rng = makeRng(12345);
const rnd = k => RANGE[k][0] + Math.floor(rng.next ? rng.next() * (RANGE[k][1] - RANGE[k][0] + 1) : Math.random() * (RANGE[k][1] - RANGE[k][0] + 1));

function search(opps) {
  let best = { t: { ...BASE }, s: score(BASE, opps, TRAIN, 101).mean };
  for (let i = 0; i < CANDS; i++) {
    const t = {}; for (const k of Object.keys(BASE)) t[k] = rnd(k);
    const s = score(t, opps, TRAIN, 101).mean;
    if (s > best.s) best = { t, s };
  }
  for (let pass = 0; pass < 3; pass++) { // hill-climb: +-1 on each constant
    let moved = false;
    for (const k of Object.keys(BASE)) for (const d of [-1, 1]) {
      const t = { ...best.t, [k]: best.t[k] + d };
      if (t[k] < RANGE[k][0] || t[k] > RANGE[k][1]) continue;
      const s = score(t, opps, TRAIN, 101).mean;
      if (s > best.s) { best = { t, s }; moved = true; }
    }
    if (!moved) break;
  }
  return best;
}
const same = (a, b) => Object.keys(BASE).every(k => a[k] === b[k]);
const pct = x => (x * 100).toFixed(1) + '%';
const FRESH = [7001, 8001, 9001], G = 1500;

function validate(t, opps, label) {
  let dsum = 0, vsum = 0, allPos = true; const parts = [];
  for (const sd of FRESH) {
    const a = score(BASE, opps, G, sd), b = score(t, opps, G, sd);
    const d = b.mean - a.mean; dsum += d; vsum += a.se ** 2 + b.se ** 2; if (d <= 0) allPos = false;
    parts.push((d >= 0 ? '+' : '') + (d * 100).toFixed(1));
  }
  const d = dsum / FRESH.length, se = Math.sqrt(vsum) / FRESH.length;
  const ok = d > 2 * se && allPos;
  console.log(`${label}: gain ${(d * 100).toFixed(2)} pts (2SE ${(2 * se * 100).toFixed(2)}), per range [${parts.join(', ')}] -> ${ok ? 'PASS' : 'no'}`);
  return ok;
}

console.log('base', JSON.stringify(BASE), 'train score', pct(score(BASE, OPPS, TRAIN, 101).mean));
let loPass = 0;
for (const out of OPPS) {
  const rest = OPPS.filter(o => o !== out), best = search(rest);
  console.log(`leave out ${out}: tuned ${JSON.stringify(best.t)}`);
  if (!same(best.t, BASE) && validate(best.t, [out], `  held-out ${out}`)) loPass++;
}
const all = search(OPPS);
console.log('tuned on all 5: ' + JSON.stringify(all.t));
const win = !same(all.t, BASE) && validate(all.t, OPPS, 'FINAL (all 5, fresh seeds)');
console.log(win ? 'WINNER: ' + JSON.stringify(all.t) + ` (held-out passes ${loPass}/5)` : 'no reliable improvement');
