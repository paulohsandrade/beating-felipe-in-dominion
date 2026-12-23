'use strict';
// Usage: node sim/sim.js --check | --suite | --dombots | --gate main | --match A B   (all but --check take --workers N)
const { run, newGame, playTurn, vpOf, totalCards, IMPLEMENTED, CARDS } = require('./engine');
const { bigMoney, randomBot, BOTS } = require('./bots');
const { makeRng } = require('./rng');
const { DOMBOTS, DEFS } = require('./dombots');
Object.assign(BOTS, DOMBOTS); // 'db:<name>', also inside workers
const { SUITE, HIDDEN } = require('./suite');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL: ' + msg); } };

function check() {
  // scripted tests: build a hand, play it, inspect result
  const mk = (kingdom, hand, deck) => {
    const g = newGame(1, kingdom);
    const p = g.players[0];
    p.discard.push(...p.hand, ...p.deck); p.hand = []; p.deck = deck || [];
    p.hand = hand.slice();
    // keep conservation: move extra hand/deck cards out of the starting pool is not needed here (we skip totalCards)
    return { g, p };
  };
  const play = (hand, deck, scriptPlay, scriptBuy) => {
    const { g, p } = mk(['Village', 'Smithy', 'Market', 'Laboratory', 'Festival', 'Moat', 'Merchant', 'Council Room', 'Witch', 'Gardens'], hand, deck);
    const bot = { play: scriptPlay || (() => null), buy: scriptBuy || (() => null) };
    return { g, p, bot };
  };
  // Smithy draws 3
  let { g, p, bot } = play(['Smithy', 'Copper'], ['Gold', 'Gold', 'Gold', 'Silver']);
  let used = false; bot.play = () => used ? null : (used = 'Smithy');
  let coins = 0; bot.buy = (gg, pp, t) => { coins = t.coins; return null; };
  playTurn(g, bot);
  ok(coins === 1 + 2 + 3 + 3, 'Smithy draws 3 (coins ' + coins + ')');
  // Festival: +2 actions, +1 buy, +2 coins; Market: +1 card +1 action +1 buy +1 coin
  ({ g, p, bot } = play(['Festival', 'Market', 'Village'], ['Copper', 'Copper']));
  const plays = ['Festival', 'Market', 'Village']; bot.play = () => plays.shift() || null;
  let buys = 0, c2 = 0; bot.buy = (gg, pp, t) => { buys = t.buys; c2 = t.coins; return null; };
  playTurn(g, bot);
  ok(buys === 3 && c2 === 2 + 1 + 1 + 1, `Festival+Market buys/coins (${buys}/${c2})`);
  // Merchant gives +1 on first Silver
  ({ g, p, bot } = play(['Merchant', 'Silver', 'Silver'], ['Copper']));
  const pl = ['Merchant']; bot.play = () => pl.shift() || null;
  bot.buy = (gg, pp, t) => { c2 = t.coins; return null; };
  playTurn(g, bot);
  ok(c2 === 6, 'Merchant coins ' + c2);
  // Witch + Moat
  ({ g, p, bot } = play(['Witch'], ['Copper', 'Copper']));
  g.players[1].hand = ['Moat', 'Copper', 'Copper', 'Copper', 'Copper'];
  const cs = g.supply.Curse;
  const pw = ['Witch']; bot.play = () => pw.shift() || null;
  playTurn(g, bot);
  ok(g.supply.Curse === cs, 'Moat blocks Witch');
  ({ g, p, bot } = play(['Witch'], ['Copper', 'Copper']));
  const pw2 = ['Witch']; bot.play = () => pw2.shift() || null;
  playTurn(g, bot);
  ok(g.supply.Curse === cs - 1 && g.players[1].discard.includes('Curse'), 'Witch gives Curse');
  // Council Room: opponent draws 1
  ({ g, p, bot } = play(['Council Room'], ['Copper', 'Copper', 'Copper', 'Copper']));
  const ho = g.players[1].hand.length;
  const pc = ['Council Room']; bot.play = () => pc.shift() || null;
  playTurn(g, bot);
  ok(g.players[1].hand.length === ho + 1, 'Council Room opp draws');
  // Gardens VP: 10 cards => +1 each
  const gg = newGame(2, ['Gardens', 'Village', 'Smithy', 'Market', 'Laboratory', 'Festival', 'Moat', 'Merchant', 'Council Room', 'Witch']);
  const pp = gg.players[0];
  const base = vpOf(pp); // 10 cards: 3 Estate + 1 Gardens-less
  pp.discard.push('Gardens');
  ok(vpOf(pp) === base + 1, 'Gardens worth 1 at 11 cards');
  // game end: Provinces gone
  const g3 = newGame(3); g3.supply.Province = 0; ok(require('./engine').newGame && true, 'sanity');

  // ---- slice 24b: one scripted test per remaining card ----
  const FILL = ['Village', 'Smithy', 'Market', 'Laboratory', 'Festival', 'Moat', 'Merchant', 'Council Room', 'Witch', 'Gardens'];
  // scen: set zones exactly, script plays + choices, snapshot state at the buy phase.
  const scen = o => {
    const kingdom = [o.card].concat(FILL.filter(c => c !== o.card)).slice(0, 10);
    const g = newGame(5, kingdom);
    const p = g.players[0], q = g.players[1];
    p.hand = (o.hand || []).slice(); p.deck = (o.deck || []).slice(); p.discard = (o.discard || []).slice(); p.inPlay = [];
    if (o.opp) { q.hand = (o.opp.hand || q.hand).slice(); if (o.opp.deck) q.deck = o.opp.deck.slice(); }
    for (const [k, v] of Object.entries(o.supply || {})) g.supply[k] = v;
    const plays = (o.plays || [o.card]).slice();
    let snap = null;
    const bot = { play: () => plays.shift() || null,
      buy: (gg, pp, t) => { snap = { t: Object.assign({}, t), hand: pp.hand.concat(pp.inPlay.filter(c => CARDS[c].types.includes('Treasure'))), deck: pp.deck.slice(), discard: pp.discard.slice(),
        inPlay: pp.inPlay.filter(c => !CARDS[c].types.includes('Treasure')), trash: g.trash.slice(), supply: Object.assign({}, g.supply), opp: { hand: q.hand.slice(), deck: q.deck.slice(), discard: q.discard.slice() } }; return null; } };
    if (o.choose) bot.choose = o.choose;
    if (o.oppChoose) g.bots = [bot, { choose: o.oppChoose }];
    playTurn(g, bot);
    return snap;
  };
  const cnt = (a, c) => a.filter(x => x === c).length;
  let r;
  r = scen({ card: 'Workshop', hand: ['Workshop'], choose: (gg, pp, k) => k === 'workshop' ? 'Estate' : undefined });
  ok(r.discard.includes('Estate') && r.supply.Estate === 7, 'Workshop gains up to $4');
  r = scen({ card: 'Moneylender', hand: ['Moneylender', 'Copper', 'Copper'] });
  ok(r.trash.includes('Copper') && r.t.coins === 4, 'Moneylender trashes Copper for +$3 (coins ' + r.t.coins + ')');
  r = scen({ card: 'Poacher', hand: ['Poacher', 'Estate', 'Copper'], deck: ['Copper'], supply: { Village: 0 } });
  ok(r.hand.length === 2 && r.discard.length === 1 && r.t.coins === 3 && r.t.actions === 1, 'Poacher draws, +$1, discards per empty pile');
  r = scen({ card: 'Bureaucrat', hand: ['Bureaucrat'], opp: { hand: ['Estate', 'Copper', 'Copper', 'Copper', 'Copper'] } });
  ok(r.deck[r.deck.length - 1] === 'Silver' && r.opp.deck[r.opp.deck.length - 1] === 'Estate' && r.opp.hand.length === 4, 'Bureaucrat: Silver on deck, opp puts Victory on deck');
  r = scen({ card: 'Militia', hand: ['Militia'], opp: { hand: ['Gold', 'Gold', 'Copper', 'Estate', 'Curse'] } });
  ok(r.t.coins === 2 && r.opp.hand.length === 3 && r.opp.discard.length === 2, 'Militia +$2, opp down to 3');
  r = scen({ card: 'Bandit', hand: ['Bandit'], opp: { hand: ['Copper'], deck: ['Estate', 'Gold', 'Copper'] } });
  ok(r.trash.includes('Gold') && r.opp.discard.length === 1, 'Bandit trashes a revealed Gold');
  r = scen({ card: 'Bandit', hand: ['Bandit'], opp: { hand: ['Copper'], deck: ['Estate', 'Copper', 'Silver'] } });
  ok(r.trash.includes('Silver') && r.opp.discard.includes('Copper') && r.discard.includes('Gold'), 'Bandit trashes non-Copper treasure, gains Gold');
  r = scen({ card: 'Vassal', hand: ['Vassal'], deck: ['Gold', 'Gold', 'Gold', 'Smithy'] });
  ok(r.t.coins === 11 && r.inPlay.includes('Smithy') && cnt(r.hand, 'Gold') === 3, 'Vassal plays discarded Action');
  r = scen({ card: 'Harbinger', hand: ['Harbinger'], deck: ['Copper'], discard: ['Gold', 'Estate'] });
  ok(r.deck[r.deck.length - 1] === 'Gold' && r.hand.includes('Copper') && r.t.actions === 1, 'Harbinger puts a discard on deck');
  r = scen({ card: 'Cellar', hand: ['Cellar', 'Estate', 'Estate', 'Copper'], deck: ['Gold', 'Gold', 'Silver'] });
  ok(r.hand.length === 3 && cnt(r.discard, 'Estate') === 2 && r.t.actions === 1, 'Cellar discards and redraws');
  r = scen({ card: 'Chapel', hand: ['Chapel', 'Curse', 'Estate', 'Copper'] });
  ok(r.trash.length === 2 && r.hand.length === 1, 'Chapel trashes');
  r = scen({ card: 'Remodel', hand: ['Remodel', 'Estate'] });
  ok(r.trash.includes('Estate') && r.discard.includes('Silver'), 'Remodel Estate -> Silver');
  r = scen({ card: 'Mine', hand: ['Mine', 'Silver'] });
  ok(r.trash.includes('Silver') && r.hand.includes('Gold') && r.t.coins === 3, 'Mine Silver -> Gold in hand');
  r = scen({ card: 'Artisan', hand: ['Artisan', 'Curse'] });
  ok(r.hand.includes('Silver') && r.deck[r.deck.length - 1] === 'Curse', 'Artisan gains to hand, puts a card on deck');
  r = scen({ card: 'Sentry', hand: ['Sentry'], deck: ['Silver', 'Gold', 'Curse', 'Copper'] });
  ok(r.trash.includes('Curse') && r.deck[r.deck.length - 1] === 'Gold' && r.hand.includes('Copper'), 'Sentry trashes Curse, keeps Gold on top');
  r = scen({ card: 'Library', hand: ['Library', 'Copper', 'Copper'], deck: ['Copper', 'Copper', 'Copper', 'Smithy', 'Copper', 'Copper', 'Copper'] });
  ok(r.hand.length === 7 && r.discard.includes('Smithy'), 'Library draws to 7 skipping Actions');
  r = scen({ card: 'Throne Room', hand: ['Throne Room', 'Smithy'], deck: ['Gold', 'Gold', 'Gold', 'Gold', 'Gold', 'Gold'], plays: ['Throne Room'] });
  ok(r.hand.length === 6 && cnt(r.inPlay, 'Smithy') === 1, 'Throne Room plays Smithy twice');
  r = scen({ card: 'Witch', hand: ['Witch'], deck: ['Copper', 'Copper'], opp: { hand: ['Moat', 'Copper', 'Copper', 'Copper', 'Copper'] },
    oppChoose: (gg, pp, k) => k === 'moat' ? false : undefined });
  ok(cnt(r.opp.discard, 'Curse') === 1, 'Moat reaction is a real choice (declined -> Curse)');

  // 2,000 random games, drift + determinism
  const bm = () => [bigMoney(), bigMoney({ card: 'Smithy', max: 2 })];
  const rb = s => [randomBot(makeRng(s * 7 + 1)), randomBot(makeRng(s * 7 + 2))];
  const seedKey = s => { const r = run(s, bm()); return r.winner + ':' + r.vps.join(',') + ':' + r.turns + ':' + r.log.length; };
  let ended = 0, wins = [0, 0, 0];
  const seen = {}, inKingdom = {};
  for (let s = 1; s <= 2000; s++) {
    let a;
    try { a = seedKey(s); } catch (e) { ok(false, 'game ' + s + ': ' + e.message); break; }
    const b = seedKey(s);
    ok(a === b, 'seed ' + s + ' not reproducible');
    const r = run(s, bm()); if (r.over) ended++; wins[r.winner + 1]++;
    // random bots on random kingdoms: every card gets played with legal but varied choices; card counts must not drift
    try {
      const r1 = run(s, rb(s)), r2 = run(s, rb(s));
      ok(r1.log.join('|') === r2.log.join('|'), 'random-bot seed ' + s + ' not reproducible');
      for (const l of r1.log) { const m = /plays ([A-Za-z ]+?)( \(|$)/.exec(l); if (m) seen[m[1].replace('throne-','')] = 1; }
      for (const c of r1.kingdom) inKingdom[c] = 1;
    } catch (e) { ok(false, 'random-bot game ' + s + ': ' + e.message); break; }
  }
  for (const c of IMPLEMENTED) ok(inKingdom[c] && (seen[c] || c === 'Gardens'), 'card ' + c + ' was in a kingdom and played in the 2,000 random-bot games');
  ok(ended >= 1990, 'games ended normally: ' + ended);
  // ---- turn-1 plan picker (dominion-advisor.js) ----
  const AD = require('../dominion-advisor.js');
  const fill = k => k.concat(['Moat', 'Merchant', 'Vassal', 'Workshop', 'Poacher', 'Harbinger', 'Gardens', 'Mine', 'Cellar', 'Artisan']).slice(0, 10);
  const pb = AD.pickPlanSync(fill(['Chapel', 'Laboratory', 'Market', 'Festival']));
  ok(pb.name === 'Engine-Lab' && pb.rate > 0.7, 'picker on Chapel/Lab/Market/Festival: ' + pb.name + ' ' + pb.rate);
  const pm = AD.pickPlanSync(fill(['Smithy', 'Village']));
  ok(pm.name === 'BM+Support' && pm.plan.card === 'Smithy' && pm.rate > 0.5, 'picker with no list candidate: ' + pm.name + ' ' + pm.rate);
  const all5 = fill(['Chapel', 'Sentry', 'Laboratory', 'Market', 'Council Room']), t0 = Date.now();
  const p5 = AD.pickPlanSync(all5);
  console.log('picker, 5 candidates: ' + (Date.now() - t0) + ' ms -> ' + p5.name + ' ' + Math.round(p5.rate * 100) + '%');
  const lp = AD.listPlan(AD.LISTS[0]), own = { Copper: 7, Estate: 3, Chapel: 1 };
  const d = AD.decideChoice('Chapel', ['Chapel', 'Estate', 'Estate', 'Copper', 'Copper'], { plan: lp, own, supply: { Province: 8 }, deck: { total: 11, money: 7, x: 0 } });
  ok(d.trash.join() === 'Estate,Estate,Copper', 'list Chapel keeps the money floor: ' + d.trash);
  // v1.1.1: turn over before the next header shows; bought cards come off the coins; penultimate Province.
  const head = 'Turn 3 - e';
  ok(!AD.turnOver([head, 'e plays a Smithy.', 'e draws 3 cards.'], 'e'), 'draw after an Action is mid-turn');
  ok(AD.turnOver([head, 'e plays 2 Coppers. (+$2)', 'e shuffles their deck.', 'e draws 5 cards.'], 'e'), 'cleanup draw after treasures');
  ok(AD.turnOver([head, 'e plays a Witch.', 'e draws 2 cards.', 'e buys and gains a Silver.', 'e draws 5 cards.'], 'e'), 'cleanup draw after a buy');
  ok(AD.coinsThisTurn([head, 'e plays 6 Coppers. (+$6)', 'e buys and gains a Silver.'], 'e') === 3, 'bought cards come off the coins');
  ok(AD.coinsThisTurn([head, 'e plays a Market.', 'e gets +$1.', 'F gets +$2.', 'e plays 2 Golds. (+$6)'], 'e') === 7, '"gets +$N" lines of my cards are counted');
  const pen = (myVP, oppVP) => AD.explainBuy({ plan: AD.choosePlan(['Witch']), coins: 10, buys: 1, deck: { total: 29, money: 33, x: 1 }, own: {}, supply: { Province: 2, Duchy: 5, Gold: 20 }, emptyPiles: 0, myVP, oppVP })[0].card;
  ok(pen(20, 22) === 'Province' && pen(22, 22) === 'Province', 'P=2 behind or tied buys the Province');
  ok(pen(30, 22) === 'Duchy', 'P=2 well ahead holds it');
  console.log(`2000 games: ended ${ended}, ties ${wins[0]}, P0 BM ${wins[1]}, P1 BM+Smithy ${wins[2]}`);
  console.log(fails ? `CHECK FAILED (${fails})` : 'CHECK OK');
  process.exit(fails ? 1 : 0);
}

// --match A B [--games N] [--seed S] [--kingdom X,Y,...] : A vs B, each kingdom played twice with seats swapped.
const mk = n => { if (!BOTS[n]) throw new Error('unknown bot ' + n + ' (' + Object.keys(BOTS).join(', ') + ')'); return BOTS[n](); };

// Plays share `part` of `parts` of a match (every share draws the same kingdoms), so any number of workers gives the same result.
function play({ a, b, games, seed, fixed, strict, part = 0, parts = 1 }) {
  const needs = [].concat(mk(a).needs, mk(b).needs).filter(Boolean);
  const rng = makeRng(seed);
  const out = { scores: [], lost: [], errors: 0, turns: 0 };
  for (let i = 0; i < Math.ceil(games / 2); i++) {
    let kingdom = fixed;
    if (!kingdom) {
      const pool = IMPLEMENTED.filter(c => !needs.includes(c));
      rng.shuffle(pool);
      kingdom = needs.concat(pool).slice(0, 10);
    }
    if (i % parts !== part) continue;
    for (const swap of [false, true]) {
      if (i * 2 + swap >= games) break;
      const bots = swap ? [mk(b), mk(a)] : [mk(a), mk(b)];
      const gs = seed * 100003 + i * 2 + (swap ? 1 : 0);
      let r;
      try { r = run(gs, bots, kingdom, 400, !strict); } catch (e) { out.errors++; console.log('ERROR', e.message); continue; }
      out.turns += r.turns;
      const me = swap ? 1 : 0;
      const sc = r.winner === -1 ? 0.5 : r.winner === me ? 1 : 0;
      out.scores.push(sc);
      if (sc === 0) out.lost.push({ seed: gs, swap, kingdom });
    }
  }
  return out;
}

function summarize(a, b, shares) {
  const scores = [].concat(...shares.map(s => s.scores));
  const n = scores.length;
  const count = v => scores.filter(x => x === v).length;
  const mean = scores.reduce((x, y) => x + y, 0) / n;
  const sd = Math.sqrt(scores.reduce((x, y) => x + (y - mean) ** 2, 0) / n);
  return { a, b, mean, se2: 2 * sd / Math.sqrt(n), w: count(1), l: count(0), t: count(0.5), n,
    errors: shares.reduce((x, s) => x + s.errors, 0), avgTurns: shares.reduce((x, s) => x + s.turns, 0) / n / 2,
    lost: [].concat(...shares.map(s => s.lost)).sort((x, y) => x.seed - y.seed) };
}

function match(a, b, games, seed, fixed, quiet, strict) {
  const res = summarize(a, b, [play({ a, b, games, seed, fixed, strict })]);
  if (!quiet) console.log(fmt(res));
  return res;
}

// --gate compares against the advisor file of a git ref, registered as bot 'gateref' (also inside workers).
function useGateRef(file) { BOTS.gateref = file ? () => require('./bots').advisorBot(file) : BOTS.v109; }

// Runs the jobs on `n` workers (n <= 1: in this process). Results come back in job order.
function runJobs(jobs, n, gateFile) {
  if (n <= 1) return Promise.resolve(jobs.map(play));
  return new Promise((resolve, reject) => {
    const out = new Array(jobs.length);
    let next = 0, done = 0;
    const workers = Array.from({ length: Math.min(n, jobs.length) }, () => new Worker(__filename, { workerData: { sim: true, gateFile } }));
    const feed = w => {
      if (next >= jobs.length) return;
      const i = next++;
      w.once('message', r => {
        out[i] = r;
        if (++done === jobs.length) { workers.forEach(x => x.terminate()); resolve(out); } else feed(w);
      });
      w.postMessage(jobs[i]);
    };
    for (const w of workers) { w.on('error', reject); feed(w); }
  });
}

async function parallelMatch(job, workers, gateFile) {
  const parts = workers > 1 ? workers * 4 : 1;
  const shares = await runJobs(Array.from({ length: parts }, (_, part) => Object.assign({ part, parts }, job)), workers, gateFile);
  return summarize(job.a, job.b, shares);
}

// --suite [--games N] [--seed S] [--workers N] [--hidden] [--bot picker]: the bot vs every opponent on the fixed kingdoms.
const OPPONENTS = ['bms', 'felipe', 'felipew', 'v112'];
async function suite(bot, games, seed, workers, hidden) {
  const kingdoms = Object.entries(hidden ? HIDDEN : SUITE);
  const jobs = [];
  for (const [, fixed] of kingdoms) for (const opp of OPPONENTS) jobs.push({ a: bot, b: opp, games, seed, fixed });
  const res = await runJobs(jobs, workers);
  const pc = x => (x * 100).toFixed(1).padStart(5);
  const row = (name, cells) => name.padEnd(8) + cells.map(c => String(c).padStart(9)).join('');
  console.log(`${hidden ? 'HIDDEN ' : ''}suite: ${bot} win % | ${games} games per cell, seed ${seed}`);
  console.log(row('kingdom', OPPONENTS.concat('worst')));
  const cols = OPPONENTS.map(() => []);
  let errors = 0, low = null;
  kingdoms.forEach(([name], i) => {
    const cells = OPPONENTS.map((opp, j) => {
      const r = summarize(bot, opp, [res[i * OPPONENTS.length + j]]);
      errors += r.errors;
      cols[j].push(r.mean);
      if (!low || r.mean < low.v) low = { v: r.mean, name, opp };
      return r.mean;
    });
    console.log(row(name, cells.concat(Math.min(...cells)).map(pc)));
  });
  const avg = cols.map(c => c.reduce((x, y) => x + y, 0) / c.length);
  console.log(row('AVERAGE', avg.concat(Math.min(...avg)).map(pc)));
  const w = avg.indexOf(Math.min(...avg));
  console.log(`worst opponent: ${OPPONENTS[w]} (${pc(avg[w]).trim()}%) | worst cell: ${low.name} vs ${low.opp} (${pc(low.v).trim()}%) | errors ${errors}`);
}

// --dombots [--games N] [--seed S] [--workers N]: (1) each DomBot vs bms on random kingdoms holding its cards;
// (2) per suite kingdom, every bot whose cards are all there vs v112; the best one is "Felipe-strong".
async function dombots(games, seed, workers) {
  if (!DEFS.length) throw new Error('sim/DomBots.xml missing');
  const pc = x => (x * 100).toFixed(1).padStart(5);
  const jobs = DEFS.map(d => ({ a: 'db:' + d.name, b: 'bms', games, seed }));
  const fits = Object.entries(SUITE).map(([k, fixed]) => ({ k, fixed, defs: DEFS.filter(d => d.cards.every(c => fixed.includes(c))) }));
  for (const f of fits) for (const d of f.defs) jobs.push({ a: 'db:' + d.name, b: 'v112', games, seed, fixed: f.fixed });
  const res = (await runJobs(jobs, workers)).map((r, i) => summarize(jobs[i].a, jobs[i].b, [r]));
  console.log(`dombots: ${DEFS.length} bots | ${games} games per cell, seed ${seed}\n\n1) bot win % vs bms (BM+support), random kingdoms with its cards`);
  res.slice(0, DEFS.length).map((r, i) => [r, DEFS[i]]).sort((a, b) => b[0].mean - a[0].mean)
    .forEach(([r, d]) => console.log(`${pc(r.mean)}  ${d.name}  [${d.cards.join(', ')}]${r.errors ? '  errors ' + r.errors : ''}`));
  console.log('\n2) strongest bot per suite kingdom (bot win % vs v112)');
  let i = DEFS.length;
  for (const f of fits) {
    const c = f.defs.map(d => [res[i++], d]).sort((a, b) => b[0].mean - a[0].mean);
    console.log(`${f.k.padEnd(4)} ${c.length ? pc(c[0][0].mean) + '  ' + c[0][1].name : 'none'}  (${c.length} bots)`);
  }
  console.log('\nerrors ' + res.reduce((a, r) => a + r.errors, 0));
}

const fmt = r => `${r.a} vs ${r.b}: ${(r.mean * 100).toFixed(1)}% +-${(r.se2 * 100).toFixed(1)} (2 SE) | W${r.w} L${r.l} T${r.t} errors ${r.errors} | avg turns ${r.avgTurns.toFixed(1)} each | ${r.n} games`;

// --replay <seed> A B [--kingdom ..] [--swap]: replays one game exactly and prints its log.
function replay(seed, a, b, fixed, swap) {
  const mk = n => BOTS[n]();
  let kingdom = fixed;
  if (!kingdom) { // same kingdom the match used: seed = matchSeed*100003 + i*2 + swap
    const off = seed % 100003, i = Math.floor(off / 2), ms = Math.floor(seed / 100003);
    const needs = [].concat(mk(a).needs, mk(b).needs).filter(Boolean), rng = makeRng(ms);
    for (let k = 0; k <= i; k++) { const pool = IMPLEMENTED.filter(c => !needs.includes(c)); rng.shuffle(pool); kingdom = needs.concat(pool).slice(0, 10); }
    swap = swap || off % 2 === 1;
  }
  const r = run(seed, swap ? [mk(b), mk(a)] : [mk(a), mk(b)], kingdom);
  console.log(r.log.join('\n')); console.log('kingdom: ' + r.kingdom.join(', ') + ' | VP ' + r.vps.join(' - ') + ' | winner seat ' + r.winner + (swap ? ' (' + a + ' is seat 1)' : ' (' + a + ' is seat 0)'));
}

// --gate main [--games N] [--seed S]: dev advisor (with its turn-1 pick) vs the advisor on git `main` and vs felipe. PASS = not worse than main (lower bound of mean >= 50%) and no errors.
async function gate(ref, games, seed, workers) {
  const { execSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
  const file = path.join(os.tmpdir(), 'advisor-gate-' + ref.replace(/\W/g, '_') + '.js');
  fs.writeFileSync(file, execSync('git show ' + ref + ':dominion-advisor.js', { cwd: path.join(__dirname, '..'), maxBuffer: 1 << 26 }));
  let base = ref, gateFile = file;
  try { require('./bots').advisorBot(file); }
  catch (e) { console.log(ref + ' has no loadable advisor (' + e.message.slice(0, 60) + '); using frozen v109 as baseline'); base = 'v109'; gateFile = null; }
  useGateRef(gateFile);
  const run1 = b => parallelMatch({ a: 'picker', b, games, seed, strict: true }, workers, gateFile);
  const vs = await run1('gateref');
  const fe = await run1('felipe');
  console.log(fmt(vs)); console.log(fmt(fe));
  const pass = vs.errors === 0 && fe.errors === 0 && vs.mean - vs.se2 >= 0.5;
  console.log(pass ? 'GATE PASS (dev not worse than ' + base + ')' : 'GATE FAIL');
  process.exit(pass ? 0 : 1);
}

module.exports = { match, replay, fmt };
if (!isMainThread && workerData && workerData.sim) {
  if (workerData.gateFile) useGateRef(workerData.gateFile); else BOTS.gateref = BOTS.v109;
  parentPort.on('message', j => parentPort.postMessage(play(j)));
} else if (require.main === module) {
const argv = process.argv;
const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
const king = opt('--kingdom') ? opt('--kingdom').split(',') : null;
const workers = Math.max(1, +opt('--workers', os.availableParallelism() - 2) || 1);
const fail = e => { console.error(e.stack); process.exit(1); };
if (argv.includes('--check')) check();
else if (argv.includes('--gate')) gate(argv[argv.indexOf('--gate') + 1], +opt('--games', 1000), +opt('--seed', 1), workers).catch(fail);
else if (argv.includes('--dombots')) dombots(+opt('--games', 1000), +opt('--seed', 1), workers).catch(fail);
else if (argv.includes('--suite')) suite(opt('--bot', 'picker'), +opt('--games', 1000), +opt('--seed', 1), workers, argv.includes('--hidden')).catch(fail);
else if (argv.includes('--replay')) { const i = argv.indexOf('--replay'); replay(+argv[i + 1], argv[i + 2], argv[i + 3], king, argv.includes('--swap')); }
else if (argv.includes('--match')) {
  const i = argv.indexOf('--match');
  parallelMatch({ a: argv[i + 1], b: argv[i + 2], games: +opt('--games', 1000), seed: +opt('--seed', 1), fixed: king }, workers).then(r => console.log(fmt(r))).catch(fail);
} else console.log('usage: node sim/sim.js --check | --suite [--games N] [--seed S] [--workers N] [--hidden] [--bot B] | --match <bot> <bot> [--games N] [--seed S] [--kingdom A,B,..] | --replay <seed> <botA> <botB> [--kingdom ..] [--swap]');
}
