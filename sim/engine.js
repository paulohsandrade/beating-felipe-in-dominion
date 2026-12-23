'use strict';
// Rules engine, slice 1: setup, turn loop, buy, treasure/VP, shuffle/draw, game end.
// Cards without interaction only (see IMPLEMENTED). Pure Node, no dependencies.
const { loadAdvisor } = require('./load');
const { makeRng } = require('./rng');

const { CARDS } = loadAdvisor();
// All 26 base-set kingdom cards. Player choices go through bot.choose(g, p, kind, info) when the
// bot has it, else through DEFAULT_CHOICE below (simple, rule-legal).
const IMPLEMENTED = ['Cellar', 'Chapel', 'Moat', 'Harbinger', 'Merchant', 'Vassal', 'Village', 'Workshop',
  'Bureaucrat', 'Gardens', 'Militia', 'Moneylender', 'Poacher', 'Remodel', 'Smithy', 'Throne Room', 'Bandit',
  'Council Room', 'Festival', 'Laboratory', 'Library', 'Market', 'Mine', 'Sentry', 'Witch', 'Artisan'];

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
    const p = { id: i, deck: [], hand: [], discard: [], inPlay: [], turns: 0, own: {} };
    for (const c in supply) p.own[c] = 0;
    p.own.Copper = 7; p.own.Estate = 3;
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
      p.deck = (p.rng || g.rng).shuffle(p.discard); // p.rng: own stream in rollouts
      p.discard = [];
    }
    p.hand.push(p.deck.pop());
    drawn++;
  }
  return drawn;
}

function gain(g, p, card, where) {
  if (!(g.supply[card] > 0)) return false;
  g.supply[card]--; p.own[card]++;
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

// ---- helpers for choices -------------------------------------------------------------
const cost = n => CARDS[n].cost;
const isJunk = n => n === 'Curse' || (CARDS[n].vp > 0 && !isType(n, 'Action')) || n === 'Gardens';
const DEFAULT_CHOICE = {
  cellar: (g, p, i) => i.hand.filter(isJunk),
  chapel: (g, p, i) => i.hand.filter(n => n === 'Curse' || n === 'Estate').slice(0, 4),
  harbinger: (g, p, i) => i.discard.filter(n => !isJunk(n)).sort((a, b) => cost(b) - cost(a))[0] || null,
  vassal: () => true,
  workshop: () => 'Silver',
  bureaucrat: (g, p, i) => i.options[0],
  militia: (g, p, i) => i.hand.slice().sort((a, b) => keepRank(a) - keepRank(b)).slice(0, i.n),
  moneylender: () => true,
  poacher: (g, p, i) => i.hand.slice().sort((a, b) => keepRank(a) - keepRank(b)).slice(0, i.n),
  remodel: (g, p, i) => i.hand.includes('Estate') ? { from: 'Estate', to: 'Silver' } : null,
  throne: (g, p, i) => i.actions[0] || null,
  bandit: (g, p, i) => i.options.slice().sort((a, b) => cost(a) - cost(b))[0],
  library: () => true,
  mine: (g, p, i) => i.hand.includes('Copper') ? { from: 'Copper', to: 'Silver' }
    : i.hand.includes('Silver') ? { from: 'Silver', to: 'Gold' } : null,
  sentry: (g, p, i) => ({ trash: i.cards.filter(n => n === 'Curse'), discard: i.cards.filter(n => isJunk(n) && n !== 'Curse'),
    top: i.cards.filter(n => !isJunk(n)) }),
  artisan: (g, p, i) => ({ gain: 'Silver', back: i.hand.slice().sort((a, b) => keepRank(a) - keepRank(b))[0] }),
  moat: () => true,
};
function keepRank(n) { // low = discard first
  if (n === 'Curse') return 0;
  if (isType(n, 'Victory')) return 1;
  if (n === 'Copper') return 2;
  return 3 + cost(n);
}
function choose(g, p, kind, info) {
  const bot = g.bots && g.bots[p.id];
  if (bot && bot.choose) {
    const r = bot.choose(g, p, kind, info);
    if (r !== undefined) return r;
  }
  return DEFAULT_CHOICE[kind](g, p, info);
}
// bot returns names; keep only those really in `zone`, each at most as often as it appears
function pickFrom(zone, names, max) {
  const z = zone.slice(), out = [];
  for (const n of names || []) {
    const i = z.indexOf(n);
    if (i >= 0 && out.length < max) { out.push(n); z.splice(i, 1); }
  }
  return out;
}
function reveal(g, p, n) { // take n cards off the deck (reshuffling) without putting them in hand
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!p.deck.length) {
      if (!p.discard.length) break;
      p.deck = (p.rng || g.rng).shuffle(p.discard); p.discard = [];
    }
    out.push(p.deck.pop());
  }
  return out;
}
// opponents who do not block with Moat
function attackTargets(g, p) {
  const out = [];
  for (const o of g.players) {
    if (o === p) continue;
    if (o.hand.includes('Moat') && choose(g, o, 'moat', {})) { g.log.push(`P${o.id} reveals Moat`); continue; }
    out.push(o);
  }
  return out;
}
function trashFrom(g, p, zone, card) { removeOne(zone, card); p.own[card]--; g.trash.push(card); g.log.push(`P${p.id} trashes ${card}`); }

// Turn context t = { actions, buys, coins, merchants, silverPlayed }
function playAction(g, p, card, t) {
  removeOne(p.hand, card);
  p.inPlay.push(card);
  g.log.push(`P${p.id} plays ${card}`);
  resolve(g, p, card, t);
}
// Effects of a card that is already in play (Throne Room / Vassal call this directly).
function resolve(g, p, card, t) {
  const c = CARDS[card];
  t.actions += c.actions;   // the played action itself already used 1 (caller subtracts)
  t.buys += c.buys;
  t.coins += c.coins;
  if (c.cards) draw(g, p, c.cards);
  switch (card) {
    case 'Merchant': t.merchants++; break;
    case 'Council Room': for (const o of g.players) if (o !== p) draw(g, o, 1); break;
    case 'Witch': for (const o of attackTargets(g, p)) gain(g, o, 'Curse'); break;
    case 'Cellar': {
      const d = pickFrom(p.hand, choose(g, p, 'cellar', { hand: p.hand.slice() }), p.hand.length);
      for (const n of d) { removeOne(p.hand, n); p.discard.push(n); }
      draw(g, p, d.length);
      break;
    }
    case 'Chapel': {
      const d = pickFrom(p.hand, choose(g, p, 'chapel', { hand: p.hand.slice() }), 4);
      for (const n of d) trashFrom(g, p, p.hand, n);
      break;
    }
    case 'Harbinger': {
      const n = choose(g, p, 'harbinger', { discard: p.discard.slice() });
      if (n && p.discard.includes(n)) { removeOne(p.discard, n); p.deck.push(n); }
      break;
    }
    case 'Vassal': {
      const top = reveal(g, p, 1)[0];
      if (!top) break;
      p.discard.push(top);
      if (isType(top, 'Action') && choose(g, p, 'vassal', { card: top })) {
        removeOne(p.discard, top); p.inPlay.push(top);
        g.log.push(`P${p.id} plays ${top} (Vassal)`);
        resolve(g, p, top, t);
      }
      break;
    }
    case 'Workshop': {
      const n = choose(g, p, 'workshop', { max: 4 });
      gain(g, p, n && g.supply[n] > 0 && cost(n) <= 4 ? n : 'Silver');
      break;
    }
    case 'Bureaucrat': {
      gain(g, p, 'Silver', 'deck');
      for (const o of attackTargets(g, p)) {
        const opts = o.hand.filter(n => isType(n, 'Victory'));
        if (!opts.length) continue;
        let n = choose(g, o, 'bureaucrat', { options: opts });
        if (!opts.includes(n)) n = opts[0];
        removeOne(o.hand, n); o.deck.push(n);
      }
      break;
    }
    case 'Militia':
      for (const o of attackTargets(g, p)) {
        const k = o.hand.length - 3;
        if (k <= 0) continue;
        let d = pickFrom(o.hand, choose(g, o, 'militia', { hand: o.hand.slice(), n: k }), k);
        if (d.length < k) d = o.hand.slice().sort((a, b) => keepRank(a) - keepRank(b)).slice(0, k);
        for (const n of d) { removeOne(o.hand, n); o.discard.push(n); }
      }
      break;
    case 'Moneylender':
      if (p.hand.includes('Copper') && choose(g, p, 'moneylender', {})) { trashFrom(g, p, p.hand, 'Copper'); t.coins += 3; }
      break;
    case 'Poacher': {
      const k = Math.min(Object.keys(g.supply).filter(n => g.supply[n] === 0).length, p.hand.length);
      if (k > 0) {
        let d = pickFrom(p.hand, choose(g, p, 'poacher', { hand: p.hand.slice(), n: k }), k);
        if (d.length < k) d = p.hand.slice().sort((a, b) => keepRank(a) - keepRank(b)).slice(0, k);
        for (const n of d) { removeOne(p.hand, n); p.discard.push(n); }
      }
      break;
    }
    case 'Remodel': {
      if (!p.hand.length) break;
      const r = choose(g, p, 'remodel', { hand: p.hand.slice() });
      const legal = r && p.hand.includes(r.from) && g.supply[r.to] > 0 && cost(r.to) <= cost(r.from) + 2;
      if (legal) { trashFrom(g, p, p.hand, r.from); gain(g, p, r.to); }
      else { // Remodel is mandatory: no (or illegal) pick -> trash the worst card, gain the best card up to +2
        const f = p.hand.slice().sort((a, b) => keepRank(a) - keepRank(b))[0];
        trashFrom(g, p, p.hand, f);
        const best = Object.keys(g.supply).filter(n => g.supply[n] > 0 && cost(n) <= cost(f) + 2).sort((a, b) => cost(b) - cost(a))[0];
        if (best) gain(g, p, best);
      }
      break;
    }
    case 'Throne Room': {
      const acts = p.hand.filter(n => isType(n, 'Action'));
      if (!acts.length) break;
      const n = choose(g, p, 'throne', { actions: acts });
      if (!n || !acts.includes(n)) break;
      removeOne(p.hand, n); p.inPlay.push(n);
      g.log.push(`P${p.id} throne-plays ${n}`);
      resolve(g, p, n, t); resolve(g, p, n, t);
      break;
    }
    case 'Bandit': {
      gain(g, p, 'Gold');
      for (const o of attackTargets(g, p)) {
        const top = reveal(g, o, 2);
        const opts = top.filter(n => isType(n, 'Treasure') && n !== 'Copper');
        let tr = null;
        if (opts.length === 1 || (opts.length === 2 && opts[0] === opts[1])) tr = opts[0];
        else if (opts.length === 2) { tr = choose(g, o, 'bandit', { options: opts }); if (!opts.includes(tr)) tr = opts[0]; }
        if (tr) { removeOne(top, tr); o.own[tr]--; g.trash.push(tr); g.log.push(`P${o.id} trashes ${tr} (Bandit)`); }
        o.discard.push(...top);
      }
      break;
    }
    case 'Library': {
      const aside = [];
      while (p.hand.length < 7) {
        const c1 = reveal(g, p, 1)[0];
        if (!c1) break;
        if (isType(c1, 'Action') && choose(g, p, 'library', { card: c1 })) aside.push(c1);
        else p.hand.push(c1);
      }
      p.discard.push(...aside);
      break;
    }
    case 'Mine': {
      const r = choose(g, p, 'mine', { hand: p.hand.slice() });
      if (r && p.hand.includes(r.from) && isType(r.from, 'Treasure') && isType(r.to, 'Treasure')
          && g.supply[r.to] > 0 && cost(r.to) <= cost(r.from) + 3) {
        trashFrom(g, p, p.hand, r.from); gain(g, p, r.to, 'hand');
      }
      break;
    }
    case 'Sentry': {
      const cs = reveal(g, p, 2);
      const r = choose(g, p, 'sentry', { cards: cs.slice() });
      const left = cs.slice();
      for (const n of pickFrom(left, r.trash, 2)) { removeOne(left, n); p.own[n]--; g.trash.push(n); g.log.push(`P${p.id} trashes ${n} (Sentry)`); }
      for (const n of pickFrom(left, r.discard, 2)) { removeOne(left, n); p.discard.push(n); }
      const ordered = pickFrom(left, r.top, 2);
      for (const n of ordered) removeOne(left, n);
      for (const n of left) ordered.push(n); // anything the bot forgot goes back on top
      for (let i = ordered.length - 1; i >= 0; i--) p.deck.push(ordered[i]); // ordered[0] ends on top
      break;
    }
    case 'Artisan': {
      const r = choose(g, p, 'artisan', { hand: p.hand.slice() });
      const gn = r && g.supply[r.gain] > 0 && cost(r.gain) <= 5 ? r.gain : 'Silver';
      gain(g, p, gn, 'hand');
      if (p.hand.length) {
        const back = r && p.hand.includes(r.back) ? r.back : p.hand[0];
        removeOne(p.hand, back); p.deck.push(back);
      }
      break;
    }
    default: break;
  }
}

function playTreasure(g, p, card, t) {
  removeOne(p.hand, card);
  p.inPlay.push(card);
  t.coins += CARDS[card].coins;
  if (card === "Silver" && t.silverPlayed++ === 0) t.coins += t.merchants;
}

function vpOf(p) {
  const G = Math.floor((p.deck.length + p.hand.length + p.discard.length + p.inPlay.length) / 10);
  return vpZone(p.deck, G) + vpZone(p.hand, G) + vpZone(p.discard, G) + vpZone(p.inPlay, G);
}
function checkOwn(g) {
  for (const p of g.players) {
    const n = {};
    for (const z of [p.deck, p.hand, p.discard, p.inPlay]) for (const c of z) n[c] = (n[c] || 0) + 1;
    for (const c of new Set(Object.keys(p.own).concat(Object.keys(n))))
      if ((p.own[c] || 0) !== (n[c] || 0)) throw new Error(`own count drift P${p.id} ${c}: ${p.own[c]} vs ${n[c] || 0}`);
  }
}
function sizeOf(p) { return p.deck.length + p.hand.length + p.discard.length + p.inPlay.length; }
function vpOwn(p) { const o = p.own; return o.Estate + 3 * o.Duchy + 6 * o.Province - o.Curse + (o.Gardens ? o.Gardens * Math.floor(sizeOf(p) / 10) : 0); }
function vpZone(z, G) {
  let vp = 0;
  for (let i = 0; i < z.length; i++) { const c = z[i]; vp += c === 'Gardens' ? G : CARDS[c].vp; }
  return vp;
}

function isOver(g) {
  return g.supply.Province === 0 || g.emptyPiles >= 3;
}

// bot = { play(g, p, t) -> card|null ; buy(g, p, t) -> card|null }
function playTurn(g, bot) {
  const p = g.players[g.cur];
  g.bots = g.bots || [];
  g.bots[g.cur] = bot;
  const t = { actions: 1, buys: 1, coins: 0, merchants: 0, silverPlayed: 0 };
  g.curT = t;
  g.log.push(`-- turn ${g.turn + 1} P${p.id}`);
  while (t.actions > 0) {
    const card = bot.play(g, p, t);
    if (!card) break;
    if (!p.hand.includes(card) || !isType(card, 'Action')) throw new Error('bot played illegal ' + card);
    t.actions--;
    playAction(g, p, card, t);
  }
  for (const c of p.hand.slice()) if (isType(c, 'Treasure')) playTreasure(g, p, c, t);
  buyPhase(g, p, bot, t);
  endTurn(g, p);
}

function buyPhase(g, p, bot, t) {
  while (t.buys > 0) {
    const card = bot.buy(g, p, t);
    if (!card) break;
    if (!(g.supply[card] > 0) || CARDS[card].cost > t.coins) throw new Error('bot bought illegal ' + card);
    t.coins -= CARDS[card].cost;
    t.buys--;
    gain(g, p, card);
    g.log.push(`P${p.id} buys ${card}`);
  }
}

function endTurn(g, p) {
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

function run(seed, bots, kingdom, maxTurns, fast) { // fast = skip the card-conservation check
  const g = newGame(seed, kingdom, bots.length);
  g.bots = bots.slice();
  if (fast) g.log = { push() {} };
  const start = fast ? null : totalCards(g);
  while (!g.over && g.turn < (maxTurns || 400)) {
    playTurn(g, bots[g.cur]);
    if (fast) continue;
    checkOwn(g);
    const now = totalCards(g);
    for (const c of Object.keys(start)) if (start[c] !== now[c]) throw new Error(`card drift ${c}: ${start[c]} -> ${now[c]} (seed ${seed})`);
  }
  const { winner, vps } = winnerOf(g);
  return { winner, vps, turns: g.turn, over: g.over, log: g.log, kingdom: g.kingdom };
}

function winnerOf(g) {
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
  return { winner, vps };
}

module.exports = { newGame, playTurn, buyPhase, endTurn, winnerOf, run, vpOf, vpOwn, sizeOf, draw, gain, totalCards, IMPLEMENTED, CARDS };
