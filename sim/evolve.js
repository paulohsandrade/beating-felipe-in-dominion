'use strict';
// Evolutionary search for a buy list per kingdom (BACKLOG 29). Does not touch dominion-advisor.js.
// Usage: node sim/evolve.js <A|B|C> [--gens 60] [--pop 60] [--games 200] | --show <A|B|C> [--seed S]
const fs = require('fs'), path = require('path');
const { run, vpOf, vpOwn, CARDS, IMPLEMENTED } = require('./engine');
const { BOTS } = require('./bots');
const { makeRng } = require('./rng');

const KINGDOMS = {
  A: ['Chapel', 'Village', 'Smithy', 'Market'],
  B: ['Chapel', 'Laboratory', 'Market', 'Festival'],
  C: ['Sentry', 'Village', 'Smithy', 'Council Room'],
};

const all = p => [].concat(p.deck, p.hand, p.discard, p.inPlay);
const count = (cards, c) => cards.reduce((n, x) => n + (x === c ? 1 : 0), 0);
// money the whole deck produces: treasures + Festival $2 + Market $1
const deckMoney = cards => cards.reduce((n, c) => n + (CARDS[c].types.includes('Treasure') || c === 'Festival' || c === 'Market' ? CARDS[c].coins : 0), 0);

// What a trasher removes from `cards`: Curses, Estates (not late), Coppers while the deck keeps `floor` money.
const ownMoney = p => { const o = p.own; return o.Copper + 2 * o.Silver + 3 * o.Gold + 2 * (o.Festival || 0) + (o.Market || 0); };
function junk(g, p, cards, floor, max, scan) {
  const out = [], late = g.supply.Province <= 4;
  let money = scan ? deckMoney(all(p)) : ownMoney(p);
  for (const c of cards) if (out.length < max && (c === 'Curse' || (c === 'Estate' && !late))) out.push(c);
  for (const c of cards) if (out.length < max && c === 'Copper' && money - 1 >= floor) { out.push(c); money--; }
  return out;
}

// genome = { menu: [[card, maxCopies]], prov, duchy, estate, floor }
function genomeBot(genome) {
  return {
    needs: [],
    play(g, p, t) {
      const h = p.hand, has = c => h.includes(c);
      for (const c of ['Village', 'Laboratory', 'Market', 'Sentry', 'Merchant', 'Poacher', 'Harbinger', 'Festival', 'Cellar']) if (has(c)) return c;
      if (has('Throne Room') && h.some(c => c !== 'Throne Room' && CARDS[c].types.includes('Action'))) return 'Throne Room';
      const trash = has('Chapel') ? junk(g, p, h, genome.floor, 4).length : 0;
      const draw = ['Smithy', 'Council Room', 'Witch', 'Moat'].find(has);
      if (trash && draw && t.actions >= 2) return draw; // draw first: may find more junk
      if (trash >= 2 || (trash && !draw)) return 'Chapel';
      if (draw) return draw;
      if (has('Moneylender') && has('Copper') && ownMoney(p) - 1 >= genome.floor) return 'Moneylender';
      const other = ['Militia', 'Bandit', 'Library', 'Artisan', 'Workshop', 'Mine', 'Bureaucrat', 'Vassal'].find(has);
      if (other) return other;
      return has('Remodel') && (has('Estate') || has('Curse')) ? 'Remodel' : null;
    },
    buy(g, p, t) {
      const P = g.supply.Province, opp = g.players.find(q => q !== p);
      const can = c => g.supply[c] > 0 && CARDS[c].cost <= t.coins;
      const lead = vpOwn(p) - vpOwn(opp);
      if (t.coins >= 8 && can('Province') && (ownMoney(p) >= genome.prov || P <= 4)) {
        const badLast = P === 1 && lead + 6 <= 0, badPen = P === 2 && lead <= 0;
        if (!badLast && !badPen) return 'Province';
        if (can('Duchy')) return 'Duchy';
      }
      if (P <= genome.duchy && can('Duchy')) return 'Duchy';
      for (const [c, max] of genome.menu) if (can(c) && (p.own[c] || 0) < max) return c;
      if (P <= genome.estate && can('Estate')) return 'Estate';
      return null;
    },
    choose(g, p, kind, i) {
      if (kind === 'chapel') return junk(g, p, i.hand, genome.floor, 4);
      if (kind === 'sentry') {
        const trash = junk(g, p, i.cards, genome.floor, 2, true), rest = i.cards.slice();
        for (const c of trash) rest.splice(rest.indexOf(c), 1);
        const dead = c => CARDS[c].types.includes('Victory') || c === 'Curse' || c === 'Copper';
        return { trash, discard: rest.filter(dead), top: rest.filter(c => !dead(c)) };
      }
      if (kind === 'moat') return true;
      return undefined;
    },
  };
}

// ---------- evolution ----------
const rnd = (rng, n) => Math.floor(rng.next() * n);
const MAXQ = 10;

function randomEntry(rng, pool) {
  const c = pool[rnd(rng, pool.length)];
  return [c, c === 'Chapel' ? 1 : 1 + rnd(rng, c === 'Silver' || c === 'Gold' ? MAXQ : 6)];
}
function randomGenome(rng, pool) {
  const menu = [];
  for (let i = 3 + rnd(rng, 7); i > 0; i--) menu.push(randomEntry(rng, pool));
  return { menu, prov: rnd(rng, 20), duchy: 2 + rnd(rng, 5), estate: 1 + rnd(rng, 3), floor: 3 + rnd(rng, 6) };
}
const clone = x => ({ ...x, menu: x.menu.map(e => e.slice()) });
function mutate(rng, src, pool) {
  const x = clone(src);
  for (let k = 1 + rnd(rng, 3); k > 0; k--) {
    const m = x.menu, i = rnd(rng, m.length || 1);
    switch (rnd(rng, 8)) {
      case 0: m.splice(rnd(rng, m.length + 1), 0, randomEntry(rng, pool)); break;
      case 1: if (m.length > 1) m.splice(i, 1); break;
      case 2: { const j = rnd(rng, m.length); [m[i], m[j]] = [m[j], m[i]]; break; }
      case 3: case 4: if (m[i] && m[i][0] !== 'Chapel') m[i][1] = Math.max(1, Math.min(MAXQ, m[i][1] + (rng.next() < 0.5 ? -1 : 1))); break;
      case 5: x.prov = Math.max(0, x.prov + rnd(rng, 7) - 3); break;
      case 6: x.floor = Math.max(3, Math.min(10, x.floor + (rng.next() < 0.5 ? -1 : 1))); break;
      default: if (rng.next() < 0.5) x.duchy = Math.max(1, Math.min(7, x.duchy + (rng.next() < 0.5 ? -1 : 1)));
        else x.estate = Math.max(0, Math.min(4, x.estate + (rng.next() < 0.5 ? -1 : 1)));
    }
  }
  return x;
}
function cross(rng, a, b) {
  const x = clone(rng.next() < 0.5 ? a : b);
  const cut = rnd(rng, a.menu.length + 1);
  x.menu = a.menu.slice(0, cut).concat(b.menu.slice(rnd(rng, b.menu.length))).slice(0, 12).map(e => e.slice());
  return x.menu.length ? x : clone(a);
}

// Win rate (ties = half) of genome vs a named bot; same seeds for every genome, seats swapped in pairs.
function winRate(genome, foe, kingdom, games, seed) {
  let s = 0, turns = 0;
  const foeBot = typeof foe === 'string' ? BOTS[foe]() : genomeBot(foe);
  for (let i = 0; i < games; i++) {
    const swap = i % 2 === 1;
    const me = genomeBot(genome), other = foeBot;
    const r = run(seed + (i >> 1) * 2 + (swap ? 1 : 0), swap ? [other, me] : [me, other], kingdom, 100, true);
    s += r.winner === -1 ? 0.5 : r.winner === (swap ? 1 : 0) ? 1 : 0;
    turns += r.turns;
  }
  return { rate: s / games, turns: turns / games / 2 };
}

// next generation from the scored population (best first); shared with runner.js
function breed(rng, scored, popN, pool) {
  const elite = scored.slice(0, Math.ceil(popN / 6)).map(e => e.x);
  const pick = () => { const i = rnd(rng, scored.length), j = rnd(rng, scored.length); return scored[Math.min(i, j)].x; };
  const next = elite.slice();
  while (next.length < popN - 4) next.push(mutate(rng, rng.next() < 0.5 ? cross(rng, pick(), pick()) : pick(), pool));
  while (next.length < popN) next.push(randomGenome(rng, pool));
  return next;
}

function search(kingdom, seedNo, gens, popN, games, finalGames, log) {
  const pool = kingdom.concat(['Silver', 'Gold']);
  const rng = makeRng(seedNo);
  let pop = Array.from({ length: popN }, () => randomGenome(rng, pool));
  for (let gen = 0; gen < gens; gen++) {
    const seed = 1000000 + gen * 10007;
    const scored = pop.map(x => ({ x, f: winRate(x, 'advisor', kingdom, games, seed).rate })).sort((a, b) => b.f - a.f);
    if (log && (gen % 10 === 0 || gen === gens - 1)) console.log(`${log} gen ${gen}: best ${(scored[0].f * 100).toFixed(1)}%`);
    const next = breed(rng, scored, popN, pool);
    pop = gen === gens - 1 ? scored.map(e => e.x) : next;
  }
  // final pick among the best 8 on seeds never used in evolution, then score on another fresh range
  const best = pop.slice(0, 8).map(x => ({ x, f: winRate(x, 'advisor', kingdom, finalGames, 50000000).rate })).sort((a, b) => b.f - a.f)[0].x;
  return best;
}

function evolve(name, gens, popN, games) {
  const kingdom = KINGDOMS[name];
  const best = search(kingdom, name.charCodeAt(0) * 977, gens, popN, games, 2000, name);
  const res = { kingdom, genome: best, vs: {} };
  for (const foe of ['advisor', 'smithy', 'felipe']) {
    if ((foe === 'smithy' && !kingdom.includes('Smithy')) || (foe === 'felipe' && name !== 'B')) continue;
    const r = winRate(best, foe, kingdom, 10000, 90000000);
    res.vs[foe] = +(r.rate * 100).toFixed(1);
    console.log(`${name} FINAL vs ${foe}: ${res.vs[foe]}% (10000 fresh games, ${r.turns.toFixed(1)} turns each)`);
  }
  console.log(name + ' genome ' + JSON.stringify(best));
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'out', `evolved-${name}.json`), JSON.stringify(res));
}

// One full game, evolved list vs advisor, with each hand, coins and buys.
function show(name, seed) {
  const { genome, kingdom } = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', `evolved-${name}.json`), 'utf8'));
  const lines = [], turn = [0, 0];
  const wrap = (bot, label, id) => {
    let line = null;
    const start = p => { if (!line) line = { hand: p.hand.join(', '), did: [] }; };
    return { ...bot,
      play(g, p, t) { start(p); const c = bot.play(g, p, t); if (c) line.did.push('plays ' + c); return c; },
      choose: bot.choose && ((g, p, kind, i) => { const r = bot.choose(g, p, kind, i);
        if (g.cur === id && kind === 'chapel' && r && r.length) line.did.push('trashes ' + r.join('+'));
        if (g.cur === id && kind === 'sentry' && r && r.trash.length) line.did.push('trashes ' + r.trash.join('+'));
        return r; }),
      buy(g, p, t) {
        start(p.hand.concat(p.inPlay).length ? { hand: p.hand } : p);
        const c = bot.buy(g, p, t);
        if (c) line.did.push(`$${t.coins} buys ${c}`);
        if (!c || t.buys === 1) {
          lines.push(`${label} T${++turn[id]} [${line.hand}] ${line.did.join('; ') || '$' + t.coins + ' buys nothing'}`);
          line = null;
        }
        return c;
      } };
  };
  const r = run(seed, [wrap(genomeBot(genome), 'EVO', 0), wrap(BOTS.advisor(), 'BMS', 1)], kingdom, 100);
  console.log(lines.join('\n'));
  console.log(`VP evolved ${r.vps[0]} x ${r.vps[1]} advisor | ${kingdom.join(', ')}`);
}

// Quick profile: time the search on A, B, C and 2 random kingdoms, then score on 10000 fresh games.
function quick(gens, popN, games, finalGames) {
  const rng = makeRng(2026), list = Object.entries(KINGDOMS);
  for (const n of ['R1', 'R2']) list.push([n, rng.shuffle(IMPLEMENTED.slice()).slice(0, 10)]);
  for (const [name, kingdom] of list) {
    const t0 = performance.now();
    const best = search(kingdom, 1234, gens, popN, games, finalGames);
    const ms = Math.round(performance.now() - t0);
    const r = winRate(best, 'advisor', kingdom, 10000, 90000000);
    console.log(`${name} ${ms} ms | ${(r.rate * 100).toFixed(1)}% vs advisor | ${name[0] === 'R' ? kingdom.join(', ') : ''}`);
  }
}

module.exports = { KINGDOMS, winRate, randomGenome, breed };
if (require.main === module) {
const argv = process.argv;
const opt = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : +argv[i + 1]; };
if (argv[2] === '--quick') quick(opt('--gens', 20), opt('--pop', 25), opt('--games', 30), opt('--final', 100));
else if (argv[2] === '--show') show(argv[3], opt('--seed', 3));
else if (KINGDOMS[argv[2]]) evolve(argv[2], opt('--gens', 60), opt('--pop', 60), opt('--games', 200));
else console.log('usage: node sim/evolve.js <A|B|C> [--gens N] [--pop N] [--games N] | --show <A|B|C> [--seed S] | --quick [--final N]');
}
