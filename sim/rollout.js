'use strict';
// v2.0 S2 (docs/plans/v2.0-architecture.md): Monte Carlo rollout for the buy decision, Node only.
// Rollouts run on sim/engine.js itself (all 26 cards), from the live state, with hidden cards reshuffled.
//   node sim/rollout.js --check
//   node sim/rollout.js --test [--games 1000] [--workers N] [--opps v112,bms,felipe,felipew]
//                       [--screen 200] [--final 1000] [--conts 2] [--seed 1] [--hidden]
const fs = require('fs'), path = require('path'), os = require('os');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const E = require('./engine');
const { BOTS, bigMoney } = require('./bots');
const { DOMBOTS, DEFS } = require('./dombots');
const { makeRng } = require('./rng');
const { SUITE, HIDDEN } = require('./suite');

const { CARDS } = E;
const DEFAULTS = { screen: 200, final: 1000, conts: 2, lead: 0.02, z: 2.5 };
const MAX_TURNS = 100; // per rollout, from the current turn

// ---------- state ----------
function cloneState(g) {
  return { rng: g.rng, seed: g.seed, supply: Object.assign({}, g.supply), kingdom: g.kingdom, trash: g.trash.slice(),
    turn: g.turn, cur: g.cur, log: { push() {} }, over: g.over, emptyPiles: g.emptyPiles, bots: [],
    players: g.players.map(p => ({ id: p.id, deck: p.deck.slice(), hand: p.hand.slice(), discard: p.discard.slice(),
      inPlay: p.inPlay.slice(), turns: p.turns, own: Object.assign({}, p.own) })) };
}

// One possible world, as seen by player `me`: own draw pile reshuffled; opponent hand + draw pile pooled and redealt.
// The pools are sorted first, so the result cannot depend on the engine's true hidden order.
function sampleWorld(g, me, seed) {
  const c = cloneState(g);
  c.rng = makeRng(seed);
  for (const p of c.players) {
    p.rng = makeRng(seed * 31 + p.id + 1);
    if (p.id === me) p.deck = p.rng.shuffle(p.deck.sort());
    else {
      const n = p.hand.length, pool = p.rng.shuffle(p.hand.concat(p.deck).sort());
      p.hand = pool.slice(0, n);
      p.deck = pool.slice(n);
    }
  }
  return c;
}

// Plays one sampled world to the end, after `me` (in the buy phase with turn context t) takes `card` (null = buy nothing).
// Returns 1 win, 0.5 tie, 0 loss for `me`.
function playout(g, me, t, card, cont, foe, seed) {
  const c = sampleWorld(g, me, seed), p = c.players[me], tt = Object.assign({}, t);
  const bots = c.players.map(q => q.id === me ? cont : foe);
  c.bots = bots.slice();
  c.curT = tt;
  if (card) {
    tt.coins -= CARDS[card].cost;
    tt.buys--;
    E.gain(c, p, card);
    E.buyPhase(c, p, cont, tt);
  }
  E.endTurn(c, p);
  const stop = g.turn + MAX_TURNS;
  while (!c.over && c.turn < stop) E.playTurn(c, bots[c.cur]);
  const w = E.winnerOf(c).winner;
  return w === -1 ? 0.5 : w === me ? 1 : 0;
}

// ---------- policies per kingdom ----------
const cache = new Map();
function policies(kingdom) {
  const key = kingdom.slice().sort().join(',');
  let k = cache.get(key);
  if (k) return k;
  // strongest DomBot whose cards are all in this kingdom (100 games vs v112, fixed seeds)
  const fit = DEFS.filter(d => d.cards.every(c => kingdom.includes(c))).map(d => {
    let s = 0;
    for (let i = 0; i < 100; i++) {
      const me = i & 1, bots = [DOMBOTS['db:' + d.name](), BOTS.v112()];
      const w = E.run(7700000 + i, me ? bots.reverse() : bots, kingdom, 400, true).winner;
      s += w === -1 ? 0.5 : w === me ? 1 : 0;
    }
    return { d, s };
  }).sort((a, b) => b.s - a.s)[0];
  const list = [{ name: 'bms', bot: BOTS.bms(), cards: kingdom.filter(c => ['Witch', 'Smithy', 'Council Room', 'Library', 'Militia', 'Bandit', 'Sentry'].includes(c)).slice(0, 2) }];
  if (fit) list.push({ name: fit.d.name, bot: DOMBOTS['db:' + fit.d.name](), cards: fit.d.cards });
  else list.push({ name: 'bm', bot: bigMoney(), cards: [] });
  k = { ours: BOTS.v112(), strong: fit ? DOMBOTS['db:' + fit.d.name]() : null, mix: list };
  cache.set(key, k);
  return k;
}

// The mix policy whose cards best cover what the opponent is known to own.
function closest(mix, own) {
  const share = m => {
    let hit = 0, all = 0;
    for (const c in own) if (own[c] && CARDS[c].types.includes('Action')) { all += own[c]; if (m.cards.includes(c)) hit += own[c]; }
    return all ? hit / all : 0;
  };
  return mix.slice().sort((a, b) => share(b) - share(a))[0];
}

// ---------- decision ----------
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
function pairedLead(a, b) { // mean and SE of a - b over the same worlds
  const d = a.map((x, i) => x - b[i]), m = mean(d);
  return { lead: m, se: Math.sqrt(d.reduce((x, y) => x + (y - m) ** 2, 0) / d.length / d.length) };
}

function candidates(g, p, t, rule, k) {
  const ok = c => c && g.supply[c] > 0 && CARDS[c].cost <= t.coins && c !== 'Curse' && c !== 'Copper';
  const ideas = [k.strong && k.strong.buy(g, p, t), 'Province', 'Gold', g.supply.Province <= 5 ? 'Duchy' : null]
    .concat(g.kingdom.slice().sort((a, b) => CARDS[b].cost - CARDS[a].cost).filter(c => CARDS[c].cost >= 4), ['Silver']);
  const out = [rule];
  for (const c of ideas) if (out.length < 3 && ok(c) && !out.includes(c)) out.push(c);
  if (!out.includes(null)) out.push(null);
  return out;
}

// Returns { card, rule, changed }. g is the live engine state in the buy phase of player p, with turn context t.
function decide(g, p, t, opt, seed) {
  const o = Object.assign({}, DEFAULTS, opt), k = policies(g.kingdom);
  const rule = k.ours.buy(g, p, t) || null;
  const cards = candidates(g, p, t, rule, k);
  const keep = { card: rule, rule, changed: false };
  if (cards.length < 2) return keep;
  const opp = g.players.find(q => q !== p);
  const mix = k.mix.concat(closest(k.mix, opp.own));
  const conts = [k.ours].concat(o.conts > 1 && k.strong ? [k.strong] : []);
  const sim = (arm, from, n) => {
    const out = [];
    for (let i = from; i < from + n; i++) out.push(playout(g, p.id, t, arm.card, arm.cont, mix[i % mix.length].bot, seed + i));
    return out;
  };
  // screening: every candidate with every continuation, same worlds; keep the best continuation of each card
  const best = cards.map(card => {
    const arms = conts.map(cont => ({ card, cont }));
    for (const a of arms) a.res = sim(a, 0, o.screen);
    return arms.sort((a, b) => mean(b.res) - mean(a.res))[0];
  });
  const base = best[0];
  const rival = best.slice(1).sort((a, b) => mean(b.res) - mean(a.res))[0];
  const first = pairedLead(rival.res, base.res);
  if (first.lead <= -2 * first.se) return keep; // nothing close to the rule's buy
  // final: the two best arms again on fresh worlds; only these results decide
  const a = sim(rival, 100000, o.final), b = sim(base, 100000, o.final);
  const r = pairedLead(a, b);
  if (r.lead >= o.lead && r.lead >= o.z * r.se) return { card: rival.card, rule, changed: true };
  return keep;
}

// The rollout player: v112 picker for everything, but each buy goes through decide().
function rolloutBot(opt, stats) {
  const base = BOTS.v112();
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
    const baseline = opp === 'v112' ? 0.5 : one(BOTS.v112()); // v112 vs v112 is 50% by definition
    return { score: one(rolloutBot(opt, stats)), baseline, stats };
  } catch (e) { return { error: e.message, stats }; }
}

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
  say(`rollout test: ${games} games per opponent, ${workers} workers, screen ${opt.screen}, final ${opt.final}, conts ${opt.conts}, seed ${seed}${hidden ? ', HIDDEN kingdoms' : ''}`);
  if (!DEFS.length) say('WARNING: sim/DomBots.xml missing, opponent mix has no DomBots');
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
    say(`RESULT vs ${opp}: rollout ${pc(win)}% | v112 ${pc(base)}% | gain ${m >= 0 ? '+' : ''}${pc(m)} +-${pc(se2)} points | errors ${errors}`);
    say('  most common changes: ' + (Object.entries(sw).sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => `${e[0]} (${e[1]})`).join(', ') || 'none'));
  }
  p.close();
  const head = summary.find(r => r.opp === 'v112');
  const headOk = head && head.gain >= 0.04 && head.win - head.se2 > 0.5 && games >= 1000;
  const worstOk = ['v112', 'bms', 'felipe', 'felipew'].every(o => summary.some(r => r.opp === o)) && summary.every(r => r.gain >= -0.02 && !r.errors);
  say(`S2 ${headOk && worstOk ? 'PASS' : 'NOT PASSED'}: vs v112 ${head ? pc(head.win) + '% (needs >= 54%, lower bound > 50%, 1000+ games)' : 'not run'} | all 4 suite opponents run and none down more than 2 points: ${worstOk ? 'yes' : 'no'} | time ${clock((Date.now() - t0) / 1000)}`);
  say('saved ' + path.relative(process.cwd(), file));
}

// ---------- quick self test ----------
function check() {
  let fails = 0;
  const ok = (c, m) => { if (!c) { fails++; console.log('FAIL: ' + m); } };
  const kingdom = SUITE.W1;
  const g = E.newGame(11, kingdom), k = policies(kingdom), bots = [k.ours, BOTS.bms()];
  for (let i = 0; i < 9; i++) E.playTurn(g, bots[g.cur]);
  const me = g.cur, p = g.players[me], t = { actions: 0, buys: 1, coins: 5, merchants: 0, silverPlayed: 0 };
  g.curT = t;
  const before = JSON.stringify([g.supply, g.players, g.trash]);
  const tot = E.totalCards(g), w = E.totalCards(sampleWorld(g, me, 5));
  ok(Object.keys(tot).every(c => tot[c] === w[c]), 'sampled world keeps every card');
  const opt = { screen: 40, final: 60 };
  const r1 = decide(g, p, t, opt, 123);
  ok(JSON.stringify([g.supply, g.players, g.trash]) === before, 'deciding does not touch the real game');
  // same visible information, different true hidden order: same answer and same playouts
  const h = cloneState(g), q = h.players[1 - me];
  h.players[me].deck.reverse();
  const hidden = q.hand.concat(q.deck).reverse();
  q.hand = hidden.slice(0, q.hand.length); q.deck = hidden.slice(q.hand.length);
  h.curT = t;
  const r2 = decide(h, h.players[me], t, opt, 123);
  ok(r1.card === r2.card, 'no hidden information used (decision)');
  const line = x => Array.from({ length: 50 }, (_, i) => playout(x, me, t, 'Silver', k.ours, k.mix[0].bot, 900 + i)).join('');
  ok(line(g) === line(h), 'no hidden information used (playouts)');
  const t0 = Date.now();
  decide(g, p, t, {}, 5);
  console.log(`one full decision: ${Date.now() - t0} ms | rule ${r1.rule} | mix ${k.mix.map(m => m.name).join(', ')}`);
  console.log(fails ? `CHECK FAILED (${fails})` : 'CHECK OK');
  process.exit(fails ? 1 : 0);
}

module.exports = { decide, sampleWorld, playout, rolloutBot };
if (!isMainThread && workerData && workerData.rollout) parentPort.on('message', j => parentPort.postMessage(playJob(j)));
else if (require.main === module) {
  const argv = process.argv;
  const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
  if (argv.includes('--check')) check();
  else if (argv.includes('--test')) {
    const opps = opt('--opps', 'v112,bms,felipe,felipew').split(',');
    const bad = opps.filter(o => !BOTS[o] && !DOMBOTS[o]);
    if (bad.length) { console.log('unknown opponent: ' + bad.join(', ')); process.exit(1); }
    Object.assign(BOTS, DOMBOTS);
    test({ games: +opt('--games', 1000), seed: +opt('--seed', 1), opps, hidden: argv.includes('--hidden'),
      workers: Math.max(1, +opt('--workers', os.availableParallelism() - 2) || 1),
      opt: { screen: +opt('--screen', DEFAULTS.screen), final: +opt('--final', DEFAULTS.final), conts: +opt('--conts', DEFAULTS.conts) },
    }).catch(e => { console.error(e.stack); process.exit(1); });
  } else console.log('usage: node sim/rollout.js --check | --test [--games N] [--workers N] [--opps v112,bms,felipe,felipew] [--screen 200] [--final 1000] [--conts 2] [--seed S] [--hidden]');
}
Object.assign(BOTS, DOMBOTS); // 'db:<name>' opponents, also inside workers
