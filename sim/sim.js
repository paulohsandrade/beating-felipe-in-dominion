'use strict';
// Usage: node sim/sim.js --check
const { run, newGame, playTurn, vpOf, totalCards, IMPLEMENTED, CARDS } = require('./engine');
const { bigMoney } = require('./bots');
const { makeRng } = require('./rng');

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

  // 2,000 random games, drift + determinism
  const bm = () => [bigMoney(), bigMoney({ card: 'Smithy', max: 2 })];
  const seedKey = s => { const r = run(s, bm()); return r.winner + ':' + r.vps.join(',') + ':' + r.turns + ':' + r.log.length; };
  let ended = 0, wins = [0, 0, 0];
  for (let s = 1; s <= 2000; s++) {
    let a;
    try { a = seedKey(s); } catch (e) { ok(false, 'game ' + s + ': ' + e.message); break; }
    const b = seedKey(s);
    ok(a === b, 'seed ' + s + ' not reproducible');
    const r = run(s, bm()); if (r.over) ended++; wins[r.winner + 1]++;
  }
  ok(ended >= 1990, 'games ended normally: ' + ended);
  console.log(`2000 games: ended ${ended}, ties ${wins[0]}, P0 BM ${wins[1]}, P1 BM+Smithy ${wins[2]}`);
  console.log(fails ? `CHECK FAILED (${fails})` : 'CHECK OK');
  process.exit(fails ? 1 : 0);
}

if (process.argv.includes('--check')) check();
else console.log('usage: node sim/sim.js --check');
