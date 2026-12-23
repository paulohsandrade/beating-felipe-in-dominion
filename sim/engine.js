'use strict';
// Rules engine, slice 1: setup, turn loop, buy, treasure/VP, shuffle/draw, game end.
// Cards without interaction only (see IMPLEMENTED). Pure Node, no dependencies.
const { loadAdvisor } = require('./load');
const { makeRng } = require('./rng');

const { CARDS } = loadAdvisor();
// Kingdom cards this slice can play (no player choices). Moat blocks Witch automatically.
const IMPLEMENTED = ['Village', 'Smithy', 'Market', 'Laboratory', 'Festival', 'Moat',
  'Merchant', 'Council Room', 'Witch', 'Gardens'];

const isType = (n, t) => CARDS[n].types.includes(t);

function newGame(seed, kingdom, nPlayers) {
  nPlayers = nPlayers || 2;
  const rng = makeRng(seed);
  if (!kingdom) {
    const pool = IMPLEMENTED.slice();
    rng.shuffle(pool);
    kingdom = pool.slice(0, 10);
  }
  const victory = nPlayers === 2 ? 8 : 12;
  const supply = {
    Copper: 60 - 7 * nPlayers, Silver: 40, Gold: 30,
    Estate: victory, Duchy: victory, Province: victory,
    Curse: 10 * (nPlayers - 1),
  };
  for (const k of kingdom) {
    if (!CARDS[k] || !IMPLEMENTED.includes(k)) throw new Error('card not implemented: ' + k);
    supply[k] = isType(k, 'Victory') ? victory : 10;
  }
  const g = { rng, seed, supply, kingdom, trash: [], turn: 0, cur: 0, log: [], over: false,
    players: [], emptyPiles: 0 };
  for (let i = 0; i < nPlayers; i++) {
    const p = { id: i, deck: [], hand: [], discard: [], inPlay: [], turns: 0 };
    for (let j = 0; j < 7; j++) p.deck.push('Copper');
    for (let j = 0; j < 3; j++) p.deck.push('Estate');
    supply.Copper -= 0; // starting cards are taken from the 60/46 count already (60 - 7*n)
    rng.shuffle(p.deck);
    g.players.push(p);
    draw(g, p, 5);
  }
  return g;
}

function draw(g, p, n) {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (!p.deck.length) {
      if (!p.discard.length) break;
      p.deck = g.rng.shuffle(p.discard);
      p.discard = [];
    }
    p.hand.push(p.deck.pop());
    drawn++;
  }
  return drawn;
}

function gain(g, p, card, where) {
  if (!(g.supply[card] > 0)) return false;
  g.supply[card]--;
  if (g.supply[card] === 0) g.emptyPiles++;
  if (where === 'hand') p.hand.push(card);
  else if (where === 'deck') p.deck.push(card);
  else p.discard.push(card);
  return true;
}

function removeOne(arr, card) {
  const i = arr.indexOf(card);
  if (i < 0) throw new Error('card not in zone: ' + card);
  arr.splice(i, 1);
}

// Turn context t = { actions, buys, coins, merchants, silverPlayed }
function playAction(g, p, card, t) {
  removeOne(p.hand, card);
  p.inPlay.push(card);
  const c = CARDS[card];
  t.actions += c.actions;   // the played action itself already used 1 (caller subtracts)
  t.buys += c.buys;
  t.coins += c.coins;
  if (c.cards) draw(g, p, c.cards);
  if (card === 'Merchant') t.merchants++;
  if (card === 'Council Room') for (const o of g.players) if (o !== p) draw(g, o, 1);
  if (card === 'Witch') {
    for (const o of g.players) {
      if (o === p) continue;
      if (o.hand.includes('Moat')) { g.log.push(`P${o.id} reveals Moat`); continue; }
      gain(g, o, 'Curse');
    }
  }
  g.log.push(`P${p.id} plays ${card}`);
}

function playTreasure(g, p, card, t) {
  removeOne(p.hand, card);
  p.inPlay.push(card);
  t.coins += CARDS[card].coins;
  if (card === "Silver" && t.silverPlayed++ === 0) t.coins += t.merchants;
}

function vpOf(p) {
  const all = [].concat(p.deck, p.hand, p.discard, p.inPlay);
  let vp = 0;
  for (const c of all) vp += c === 'Gardens' ? Math.floor(all.length / 10) : CARDS[c].vp;
  return vp;
}

function isOver(g) {
  return g.supply.Province === 0 || g.emptyPiles >= 3;
}

// bot = { play(g, p, t) -> card|null ; buy(g, p, t) -> card|null }
function playTurn(g, bot) {
  const p = g.players[g.cur];
  const t = { actions: 1, buys: 1, coins: 0, merchants: 0, silverPlayed: 0 };
  g.log.push(`-- turn ${g.turn + 1} P${p.id}`);
  while (t.actions > 0) {
    const card = bot.play(g, p, t);
    if (!card) break;
    if (!p.hand.includes(card) || !isType(card, 'Action')) throw new Error('bot played illegal ' + card);
    t.actions--;
    playAction(g, p, card, t);
  }
  for (const c of p.hand.slice()) if (isType(c, 'Treasure')) playTreasure(g, p, c, t);
  while (t.buys > 0) {
    const card = bot.buy(g, p, t);
    if (!card) break;
    if (!(g.supply[card] > 0) || CARDS[card].cost > t.coins) throw new Error('bot bought illegal ' + card);
    t.coins -= CARDS[card].cost;
    t.buys--;
    gain(g, p, card);
    g.log.push(`P${p.id} buys ${card}`);
  }
  p.discard.push(...p.hand, ...p.inPlay);
  p.hand = []; p.inPlay = [];
  draw(g, p, 5);
  p.turns++;
  g.turn++;
  g.cur = (g.cur + 1) % g.players.length;
  if (isOver(g)) g.over = true;
}

// Card-count conservation: supply + all zones + trash == starting total per card name.
function totalCards(g) {
  const tot = {};
  const add = (c, n) => { tot[c] = (tot[c] || 0) + (n === undefined ? 1 : n); };
  for (const c of Object.keys(g.supply)) { if (g.supply[c] < 0) throw new Error('negative pile ' + c); add(c, g.supply[c]); }
  for (const p of g.players) for (const z of [p.deck, p.hand, p.discard, p.inPlay]) for (const c of z) add(c);
  for (const c of g.trash) add(c);
  return tot;
}

function run(seed, bots, kingdom, maxTurns) {
  const g = newGame(seed, kingdom, bots.length);
  const start = totalCards(g);
  while (!g.over && g.turn < (maxTurns || 400)) {
    playTurn(g, bots[g.cur]);
    const now = totalCards(g);
    for (const c of Object.keys(start)) if (start[c] !== now[c]) throw new Error(`card drift ${c}: ${start[c]} -> ${now[c]} (seed ${seed})`);
  }
  const vps = g.players.map(vpOf);
  let winner = -1; // -1 = tie
  const best = Math.max(...vps);
  const top = vps.map((v, i) => v === best ? i : -1).filter(i => i >= 0);
  if (top.length === 1) winner = top[0];
  else { // tie: fewer turns wins
    const minT = Math.min(...top.map(i => g.players[i].turns));
    const t2 = top.filter(i => g.players[i].turns === minT);
    winner = t2.length === 1 ? t2[0] : -1;
  }
  return { winner, vps, turns: g.turn, over: g.over, log: g.log, kingdom: g.kingdom };
}

module.exports = { newGame, playTurn, run, vpOf, draw, gain, totalCards, IMPLEMENTED, CARDS };
