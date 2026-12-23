'use strict';
// Monte Carlo rollout for the buy decision, measured in Node. The rollout itself is rolloutJob() in
// dominion-advisor.js (the same code the panel runs); this file only tests it.
//   node sim/rollout.js --check
//   node sim/rollout.js --test [--games 1000] [--workers N] [--opps v112,bms,felipe,felipew]
//                       [--screen 150] [--final 1000] [--ms 0 (no time limit)] [--seed 1] [--hidden]
const fs = require('fs'), path = require('path'), os = require('os');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const E = require('./engine');
const { BOTS } = require('./bots');
const { loadAdvisor } = require('./load');
const { SUITE, HIDDEN } = require('./suite');

const A = loadAdvisor();
const { sampleWorld, playout, rolloutJob } = A;
const DEFAULTS = { screen: 150, final: 1000 };

const plans = new Map();
function planFor(kingdom) { // same pick the panel makes on turn 1
  const key = kingdom.slice().sort().join(',');
  if (!plans.has(key)) plans.set(key, A.pickPlanSync(kingdom).plan);
  return plans.get(key);
}

// Runs the advisor's generator to the end. opt.ms > 0 adds the panel's time limit.
function decide(g, p, t, opt, seed) {
  const o = Object.assign({}, DEFAULTS, opt);
  if (o.ms > 0) o.now = Date.now; else delete o.ms;
  const job = rolloutJob(g, p, t, planFor(g.kingdom), seed, o);
  let n;
  do n = job.next(); while (!n.done);
  return n.value;
}

// The rules player (turn-1 pick) for everything, but each buy goes through the rollout.
function rolloutBot(opt, stats) {
  const base = A.advisorPlayer(A, g => planFor(g.kingdom));
  let n = 0;
  return {
    needs: [],
    play: base.play,
    choose: base.choose,
    buy(g, p, t) {
      const r = decide(g, p, t, opt, g.seed * 1009 + (++n) * 400000);
      stats.decisions++;
      if (r.changed) { stats.changed++; const s = `${r.rule || 'nothing'} -> ${r.card || 'nothing'}`; stats.swaps[s] = (stats.swaps[s] || 0) + 1; }
      return r.card;
    },
  };
}
const rules = () => A.advisorPlayer(A, g => planFor(g.kingdom)); // the same player without rollout

// ---------- test run ----------
// One game with the rollout bot and the same game with v112 (same seed, kingdom, seat): paired result.
function playJob({ opp, kingdom, gameSeed, swap, opt }) {
  const me = swap ? 1 : 0, stats = { decisions: 0, changed: 0, swaps: {} };
  const one = bot => {
    const bots = [bot, BOTS[opp]()];
    const w = E.run(gameSeed, swap ? bots.reverse() : bots, kingdom, 400, true).winner;
    return w === -1 ? 0.5 : w === me ? 1 : 0;
  };
  try {
    const baseline = one(rules()); // same seed and seat, rules only
    return { score: one(rolloutBot(opt, stats)), baseline, stats };
  } catch (e) { return { error: e.message, stats }; }
}

const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

function pool(n) {
  const workers = Array.from({ length: n }, () => new Worker(__filename, { workerData: { rollout: true } }));
  return {
    run(jobs, each) {
      return new Promise((resolve, reject) => {
        let next = 0, done = 0;
        const feed = w => {
          if (next >= jobs.length) return;
          const i = next++;
          w.removeAllListeners('message'); w.removeAllListeners('error');
          w.on('error', reject);
          w.once('message', r => { each(r); if (++done === jobs.length) resolve(); else feed(w); });
          w.postMessage(jobs[i]);
        };
        workers.forEach(feed);
      });
    },
    close: () => workers.forEach(w => w.terminate()),
  };
}

const clock = s => s >= 3600 ? `${Math.floor(s / 3600)}h${String(Math.floor(s / 60) % 60).padStart(2, '0')}m` : `${Math.floor(s / 60)}m${String(Math.floor(s % 60)).padStart(2, '0')}s`;
const pc = x => (x * 100).toFixed(1);

async function test({ games, seed, workers, opps, opt, hidden }) {
  const kingdoms = Object.values(hidden ? HIDDEN : SUITE);
  const outDir = path.join(__dirname, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `rollout-${new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '')}.txt`);
  const say = line => { console.log(line); fs.appendFileSync(file, line + '\n'); };
  say(`rollout test: ${games} games per opponent, ${workers} workers, screen ${opt.screen}, final ${opt.final}, ms ${opt.ms || 'no limit'}, seed ${seed}${hidden ? ', HIDDEN kingdoms' : ''}`);
  const p = pool(workers), t0 = Date.now(), total = games * opps.length, summary = [];
  let finished = 0;
  for (const opp of opps) {
    const jobs = [];
    for (let i = 0; i < games; i++)
      jobs.push({ opp, kingdom: kingdoms[(i >> 1) % kingdoms.length], gameSeed: seed * 100003 + i, swap: !!(i & 1), opt });
    const res = [], sw = {};
    let errors = 0, decisions = 0, changed = 0, sum = 0;
    await p.run(jobs, r => {
      finished++;
      if (r.error) { errors++; console.log('\nERROR ' + r.error); return; }
      res.push(r); sum += r.score; decisions += r.stats.decisions; changed += r.stats.changed;
      for (const k in r.stats.swaps) sw[k] = (sw[k] || 0) + r.stats.swaps[k];
      const eta = (Date.now() - t0) / 1000 / finished * (total - finished);
      const line = `vs ${opp}: ${res.length + errors}/${games} | win ${pc(sum / res.length)}% | changed ${pc(changed / (decisions || 1))}% of buys | ETA total ${clock(eta)}`;
      if (process.stdout.isTTY) process.stdout.write('\r' + line.padEnd(90));
      else if (finished % 50 === 0) console.log(line);
    });
    if (process.stdout.isTTY) process.stdout.write('\n');
    const d = res.map(r => r.score - r.baseline), m = mean(d);
    const se2 = 2 * Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / d.length / d.length);
    const win = mean(res.map(r => r.score)), base = mean(res.map(r => r.baseline));
    summary.push({ opp, win, base, gain: m, se2, errors });
    say(`RESULT vs ${opp}: rollout ${pc(win)}% | rules ${pc(base)}% | gain ${m >= 0 ? '+' : ''}${pc(m)} +-${pc(se2)} points | errors ${errors}`);
    say('  most common changes: ' + (Object.entries(sw).sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => `${e[0]} (${e[1]})`).join(', ') || 'none'));
  }
  p.close();
  const head = summary.find(r => r.opp === 'v112');
  say(`time ${clock((Date.now() - t0) / 1000)}`);
  say('saved ' + path.relative(process.cwd(), file));
}

// ---------- quick self test ----------
function check() {
  let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.log('FAIL: ' + m); } };
  const g = E.newGame(11, SUITE.W1), bots = [rules(), BOTS.bms()];
  for (let i = 0; i < 9; i++) E.playTurn(g, bots[g.cur]);
  const me = g.cur, p = g.players[me], t = { actions: 0, buys: 1, coins: 5, merchants: 0, silverPlayed: 0 };
  g.curT = t;
  const snap = () => JSON.stringify([g.supply, g.players, g.trash]);
  const before = snap();
  const tot = E.totalCards(g), w = E.totalCards(sampleWorld(g, me, 5));
  ok(Object.keys(tot).every(c => tot[c] === w[c]), 'sampled world keeps every card');
  const opt = { screen: 40, final: 100 };
  const r1 = decide(g, p, t, opt, 123);
  ok(snap() === before, 'deciding does not touch the real game');
  // same visible information, different true hidden order: same answer and same playouts
  const h = sampleWorld(g, me, 1), hp = h.players[me], q = h.players[1 - me];
  Object.assign(hp, { deck: p.deck.slice().reverse(), hand: p.hand.slice() });
  const hidden = g.players[1 - me].hand.concat(g.players[1 - me].deck).reverse();
  q.hand = hidden.slice(0, q.hand.length); q.deck = hidden.slice(q.hand.length);
  h.rng = g.rng; h.curT = t;
  ok(r1.card === decide(h, hp, t, opt, 123).card, 'no hidden information used (decision)');
  const line = x => { const c = A.advisorPlayer(A, null); return Array.from({ length: 50 }, (_, i) => playout(x, me, t, 'Silver', c, BOTS.bms(), 900 + i)).join(''); };
  ok(line(g) === line(h), 'no hidden information used (playouts)');
  const t0 = Date.now();
  const full = decide(g, p, t, {}, 5);
  console.log(`one full decision: ${Date.now() - t0} ms | rule ${full.rule} -> ${full.card} (lead ${(100 * full.lead).toFixed(1)} +-${(100 * full.se).toFixed(1)}, ${full.n} final games)`);
  console.log(fails ? `CHECK FAILED (${fails})` : 'CHECK OK');
  process.exit(fails ? 1 : 0);
}

module.exports = { decide, rolloutBot };
if (!isMainThread && workerData && workerData.rollout) parentPort.on('message', j => parentPort.postMessage(playJob(j)));
else if (require.main === module) {
  const argv = process.argv;
  const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
  if (argv.includes('--check')) check();
  else if (argv.includes('--test')) {
    const opps = opt('--opps', 'v112,bms,felipe,felipew').split(',');
    const bad = opps.filter(o => !BOTS[o]);
    if (bad.length) { console.log('unknown opponent: ' + bad.join(', ')); process.exit(1); }
    test({ games: +opt('--games', 1000), seed: +opt('--seed', 1), opps, hidden: argv.includes('--hidden'),
      workers: Math.max(1, +opt('--workers', os.availableParallelism() - 2) || 1),
      opt: { screen: +opt('--screen', DEFAULTS.screen), final: +opt('--final', DEFAULTS.final), ms: +opt('--ms', 0) },
    }).catch(e => { console.error(e.stack); process.exit(1); });
  } else console.log('usage: node sim/rollout.js --check | --test [--games N] [--workers N] [--opps v112,bms,felipe,felipew] [--screen 150] [--final 1000] [--ms 0] [--seed S] [--hidden]');
}
