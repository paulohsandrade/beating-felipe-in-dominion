'use strict';
// Simple bots for the engine. Big Money: Province at 8, Gold at 6-7, Silver at 3-5.
const { CARDS } = require('./engine');

const ORDER = ['Festival', 'Market', 'Laboratory', 'Village', 'Merchant', 'Witch', 'Council Room', 'Smithy', 'Moat'];

function bigMoney(opts) {
  opts = opts || {};
  const extra = opts.card || null; // e.g. 'Smithy': buy up to `max` copies
  const max = opts.max || 1;
  const own = (p, c) => [].concat(p.deck, p.hand, p.discard, p.inPlay).filter(x => x === c).length;
  return {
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
module.exports = { bigMoney, randomBot };
