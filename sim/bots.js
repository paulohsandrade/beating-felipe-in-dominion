'use strict';
// Simple bots for the engine. Big Money: Province at 8, Gold at 6-7, Silver at 3-5.
const { CARDS, vpOf, vpOwn } = require('./engine');
const { loadAdvisor } = require('./load');

const ORDER = ['Festival', 'Market', 'Laboratory', 'Village', 'Merchant', 'Witch', 'Council Room', 'Smithy', 'Moat'];

function bigMoney(opts) {
  opts = opts || {};
  const needs = opts.card ? [opts.card] : [];
  const extra = opts.card || null; // e.g. 'Smithy': buy up to `max` copies
  const max = opts.max || 1;
  const own = (p, c) => [].concat(p.deck, p.hand, p.discard, p.inPlay).filter(x => x === c).length;
  return {
    needs,
    play(g, p) {
      for (const c of ORDER) if (p.hand.includes(c) && CARDS[c].types.includes('Action')) return c;
      return null;
    },
    buy(g, p, t) {
      const ok = c => g.supply[c] > 0 && CARDS[c].cost <= t.coins;
      const total = p.deck.length + p.hand.length + p.discard.length + p.inPlay.length;
      if (t.coins >= 8 && ok('Province')) return 'Province';
      if (g.supply.Province <= 3 && t.coins >= 5 && ok('Duchy')) return 'Duchy';
      if (t.coins >= 6 && ok('Gold')) return 'Gold';
      if (extra && t.coins >= CARDS[extra].cost && ok(extra) && g.kingdom.includes(extra) &&
          own(p, extra) < max && total >= 11) return extra;
      if (g.supply.Province <= 2 && t.coins >= 2 && ok('Estate')) return 'Estate';
      if (t.coins >= 3 && ok('Silver')) return 'Silver';
      return null;
    },
  };
}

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
  let plan = null, throneTarget = null;
  const ownCounts = p => {
    const o = {};
    for (const z of [p.deck, p.hand, p.discard, p.inPlay]) for (const c of z) o[c] = (o[c] || 0) + 1;
    return o;
  };
  const total = o => Object.values(o).reduce((a, b) => a + b, 0);
  const ctxOf = (g, p, t, scan) => {
    if (!plan) {
      if (usePicker && A.pickPlanSync) {
        const key = (file || '') + '|' + g.kingdom.slice().sort().join(',');
        if (!picked.has(key)) picked.set(key, A.pickPlanSync(g.kingdom).plan);
        plan = picked.get(key);
      } else plan = A.choosePlan(g.kingdom);
    }
    const own = scan ? ownCounts(p) : p.own;
    const money = (own.Copper || 0) + 2 * (own.Silver || 0) + 3 * (own.Gold || 0);
    const deck = { total: p.deck.length + p.hand.length + p.discard.length + p.inPlay.length, money, x: plan.card ? (own[plan.card] || 0) : 0,
      y: plan.support ? (own[plan.support.card] || 0) : 0 };
    const opp = g.players.find(q => q !== p);
    return { plan, coins: t ? t.coins : 0, buys: t ? t.buys : 1, deck, own, supply: g.supply,
      emptyPiles: g.emptyPiles, myVP: scan ? vpOf(p) : vpOwn(p), oppVP: scan ? vpOf(opp) : vpOwn(opp),
      mySentry: own.Sentry || 0, drawable: p.deck.length + p.discard.length, actions: t ? t.actions : 1 };
  };
  const byValue = cs => cs.slice().sort((a, b) => CARDS[b].cost - CARDS[a].cost);
  return {
    needs: [],
    play(g, p, t) {
      if (!p.hand.some(n => CARDS[n].types.includes("Action"))) return null;
      const c = ctxOf(g, p, t);
      const r = A.recommendPlay(p.hand.slice(), t.actions, plan, c);
      if (!r || !r.card) return null;
      throneTarget = r.target || null;
      return r.card;
    },
    buy(g, p, t) {
      const c = ctxOf(g, p, t);
      c.buys = 1;
      let pick;
      try { pick = A.explainBuy(c)[0]; } catch (e) { throw new Error('Advice error: ' + e.message); }
      if (pick && pick.card && g.supply[pick.card] > 0 && CARDS[pick.card].cost <= t.coins) return pick.card;
      return null;
    },
    choose(g, p, kind, i) {
      if (kind === 'moat' || kind === 'vassal' || kind === 'moneylender') return true;
      if (kind === 'poacher' || kind === 'militia') return A.recommendDiscards(i.hand.slice(), i.n);
      if (kind === 'bureaucrat' || kind === 'bandit') return undefined;
      const t = g.curT;
      const c = ctxOf(g, p, t, true);
      c.actions = (t ? t.actions : 0) + 1; // decideChoice wants "actions left before playing"
      const d = card => A.decideChoice(card, p.hand.slice(), c);
      switch (kind) {
        case 'cellar': return d('Cellar').discard;
        case 'chapel': return d('Chapel').trash;
        case 'remodel': { const r = d('Remodel'); return r.skip ? null : { from: r.from, to: r.to }; }
        case 'mine': { const r = d('Mine'); return r.none ? null : { from: r.from, to: r.to }; }
        case 'workshop': return d('Workshop').gain || 'Silver';
        case 'artisan': { const r = d('Artisan'); return { gain: r.gain, back: r.back }; }
        case 'poacher': return A.recommendDiscards(i.hand.slice(), i.n);
        case 'militia': return A.recommendDiscards(i.hand.slice(), i.n);
        case 'harbinger': return d('Harbinger').prefer.find(n => i.discard.includes(n)) || null;
        case 'vassal': return true;
        case 'library': return !d('Library').keepActions;
        case 'throne': return throneTarget && i.actions.includes(throneTarget) ? throneTarget : (byValue(i.actions)[0] || null);
        case 'sentry': {
          const r = d('Sentry'), left = i.cards.slice(), trash = [], discard = [];
          for (const n of i.cards) {
            if (r.trash.includes(n)) { trash.push(n); left.splice(left.indexOf(n), 1); }
            else if (r.discardVictory && CARDS[n].vp > 0 && !CARDS[n].types.includes('Action')) { discard.push(n); left.splice(left.indexOf(n), 1); }
          }
          return { trash, discard, top: byValue(left) };
        }
        case 'moneylender': return true;
        case 'moat': return true;
        default: return undefined;
      }
    },
  };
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
