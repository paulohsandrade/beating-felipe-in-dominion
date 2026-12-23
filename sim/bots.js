'use strict';
// Simple bots for the engine. Big Money: Province at 8, Gold at 6-7, Silver at 3-5.
const { CARDS, vpOf } = require('./engine');
const { loadAdvisor } = require('./load');
const CUR = loadAdvisor();
const { bigMoney } = CUR;

// Random legal bot: plays any action in hand, buys a random affordable card, random choices where easy.
// Used by --check so every card gets exercised with varied (legal) decisions.
function randomBot(rng) {
  const pick = a => a[Math.floor(rng.next() * a.length)];
  return {
    play(g, p) {
      const acts = p.hand.filter(c => CARDS[c].types.includes('Action'));
      return acts.length && rng.next() < 0.9 ? pick(acts) : null;
    },
    buy(g, p, t) {
      const opts = Object.keys(g.supply).filter(c => g.supply[c] > 0 && CARDS[c].cost <= t.coins);
      return opts.length && rng.next() < 0.85 ? pick(opts) : null;
    },
    choose(g, p, kind, i) {
      if (kind === 'cellar' || kind === 'chapel') return i.hand.filter(() => rng.next() < 0.4);
      if (kind === 'throne') return i.actions.length ? pick(i.actions) : null;
      if (kind === 'library' || kind === 'vassal' || kind === 'moat' || kind === 'moneylender') return rng.next() < 0.5;
      return undefined; // engine default
    },
  };
}

// The advisor as a player: calls the real strategy functions from dominion-advisor.js (fresh instance per bot).
// It sees only what a human sees: own deck, supply, VP.
// usePicker: choose the plan per kingdom like the panel does on turn 1 (else always choosePlan).
const picked = new Map();
function advisorBot(file, tune, usePicker) {
  const A = loadAdvisor(file, tune);
  const planOf = !(usePicker && A.pickPlanSync) ? null : g => {
    const key = (file || '') + '|' + g.kingdom.slice().sort().join(',');
    if (!picked.has(key)) picked.set(key, A.pickPlanSync(g.kingdom).plan);
    return picked.get(key);
  };
  return CUR.advisorPlayer(A, planOf); // the adapter lives in dominion-advisor.js (the browser rollout uses it too)
}


// "Felipe" stand-in: a Chapel + Laboratory (+Village/Smithy) engine played by fixed human-style rules (not the advisor).
// opts.witch: also buys 1 Witch (Chapel + Witch + Lab). Needs Chapel and Laboratory in the kingdom, else falls back to Big Money.
function felipeBot(opts) {
  opts = opts || {};
  const all = p => [].concat(p.deck, p.hand, p.discard, p.inPlay);
  const zc = (z, c) => { let n = 0; for (let i = 0; i < z.length; i++) if (z[i] === c) n++; return n; };
  const cnt = (p, c) => p.own[c] || 0;
  const coinsOf = cs => cs.reduce((a, c) => a + (CARDS[c].types.includes('Treasure') ? CARDS[c].coins : 0), 0);
  const bm = bigMoney();
  const ok = g => g.kingdom.includes('Chapel') && g.kingdom.includes('Laboratory');
  return {
    needs: [],
    play(g, p, t) {
      if (!ok(g)) return bm.play(g, p, t);
      const h = p.hand;
      for (const c of ['Village', 'Laboratory']) if (h.includes(c)) return c;
      if (h.includes('Chapel') && h.some(c => c === 'Curse' || c === 'Estate' || (c === 'Copper' && g.supply.Province > 4))) return 'Chapel';
      for (const c of ['Witch', 'Smithy']) if (h.includes(c) && (t.actions >= 1)) return c;
      return null;
    },
    buy(g, p, t) {
      if (!ok(g)) return bm.buy(g, p, t);
      const can = c => g.supply[c] > 0 && CARDS[c].cost <= t.coins;
      const total = p.deck.length + p.hand.length + p.discard.length + p.inPlay.length, P = g.supply.Province;
      const labs = cnt(p, 'Laboratory'), vill = cnt(p, 'Village'), smithy = cnt(p, 'Smithy'), witch = cnt(p, 'Witch');
      const money = p.own.Copper + 2 * p.own.Silver + 3 * p.own.Gold;
      if (t.coins >= 8 && can('Province') && (labs >= 2 || money >= 12 || P <= 4)) return 'Province';
      if (P <= 3 && t.coins >= 5 && can('Duchy')) return 'Duchy';
      if (P <= 2 && t.coins >= 2 && can('Estate')) return 'Estate';
      if (!cnt(p, 'Chapel') && t.coins >= 2 && t.coins <= 4 && total <= 14) return 'Chapel';
      if (opts.witch && !witch && can('Witch')) return 'Witch';
      if (t.coins >= 6 && can('Gold')) return 'Gold';
      if (t.coins >= 5 && can('Laboratory')) return 'Laboratory';
      if (t.coins >= 3 && !opts.witch && vill < 2 && total >= 14 && smithy >= 1 && can('Village')) return 'Village';
      if (t.coins >= 4 && !opts.witch && !smithy && total >= 12 && can('Smithy')) return 'Smithy';
      if (t.coins >= 3 && can('Silver')) return 'Silver';
      return null;
    },
    choose(g, p, kind, i) {
      if (kind === 'chapel') {
        const out = i.hand.filter(c => c === 'Curse' || c === 'Estate');
        const rest = i.hand.filter(c => c !== 'Curse' && c !== 'Estate');
        if (g.supply.Province > 4) {
          let keep = coinsOf(all(p)) - coinsOf(i.hand) + 0; // treasure outside hand
          for (const c of rest) if (c === 'Copper' && out.length < 4 && coinsOf(all(p)) - (out.filter(x => x === 'Copper').length + 1) >= 7) out.push(c);
        }
        return out.slice(0, 4);
      }
      if (kind === 'moat') return true;
      return undefined;
    },
  };
}

const V112 = require('path').join(__dirname, 'frozen', 'advisor-1.1.2.js');
const BOTS = {
  felipe: () => felipeBot(),
  felipew: () => felipeBot({ witch: true }),
  bm: () => bigMoney(),
  smithy: () => bigMoney({ card: 'Smithy', max: 2 }),
  witch: () => bigMoney({ card: 'Witch', max: 2 }),
  advisor: () => advisorBot(),
  picker: () => advisorBot(undefined, undefined, true), // what the panel does (turn-1 pick)
  v109: () => advisorBot(require('path').join(__dirname, 'frozen', 'advisor-1.0.9.js')),
  v107: () => advisorBot(require('path').join(__dirname, 'frozen', 'advisor-1.0.7.js')),
  // v2.0 benchmark: frozen v1.1.2 (BM+support, and with its turn-1 picker)
  bms: () => advisorBot(V112),
  v112: () => advisorBot(V112, undefined, true),
};
module.exports = { felipeBot, bigMoney, randomBot, advisorBot, BOTS };
