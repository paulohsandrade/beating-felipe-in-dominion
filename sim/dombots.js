'use strict';
// v2.0 S1: Geronimoo DominionSim bots (sim/DomBots.xml, untracked) as sim players. Only bots whose buys are all base set.
// Buy rules are converted mechanically; unknown conditions throw. `node sim/dombots.js` runs the hand checks.
// Card PLAY and other choices are NOT in the XML: they come from the frozen v1.1.2 advisor.
// Assumptions about DominionSim terms (the XML does not define them):
//   getTotalMoney = treasure value + the +$ of owned actions; Terminal = Action with +0 Actions (not Throne Room);
//   Cycler = Action with +card and +action; gain cards (Workshop, Remodel, Artisan) use the same list with isActionPhase = 1.
const fs = require('fs');
const path = require('path');
const { CARDS, IMPLEMENTED, vpOwn, sizeOf } = require('./engine');
const { advisorBot } = require('./bots');

const XML = path.join(__dirname, 'DomBots.xml');
const V112 = path.join(__dirname, 'frozen', 'advisor-1.1.2.js');
const BASIC = ['Copper', 'Silver', 'Gold', 'Estate', 'Duchy', 'Province', 'Curse'];

const fail = m => { throw new Error('dombots: ' + m); };
const cardName = n => n.replace(/_/g, ' ');
const has = (c, t) => CARDS[c].types.includes(t);
const attrs = s => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map(m => [m[1], m[2]]));

const CARD_TYPES = {
  Victory: c => has(c, 'Victory'),
  Treasure: c => has(c, 'Treasure'),
  Terminal: c => has(c, 'Action') && !CARDS[c].actions && c !== 'Throne Room',
  Cycler: c => has(c, 'Action') && CARDS[c].actions > 0 && CARDS[c].cards > 0,
};
const sumOwn = (own, f) => Object.keys(own).reduce((a, c) => a + (own[c] ? own[c] * f(c) : 0), 0);

// term(state, attribute). state = { g, p, t, action } (action: 1 = gaining in the action phase)
const TERMS = {
  constant: (s, a) => +a,
  countCardsInDeck: (s, a) => s.p.own[cardName(a)] || 0,
  countCardsInHand: (s, a) => s.p.hand.filter(c => c === cardName(a)).length,
  countCardsInSupply: (s, a) => s.g.supply[cardName(a)] || 0,
  countCardTypeInDeck: (s, a) => sumOwn(s.p.own, c => (CARD_TYPES[a] || fail('card type ' + a))(c) ? 1 : 0),
  getTotalMoney: s => sumOwn(s.p.own, c => CARDS[c].coins || 0),
  countAvailableMoney: s => s.t.coins,
  countBuysLeft: s => s.t.buys,
  countTurns: s => s.p.turns + 1,
  countVP: s => vpOwn(s.p),
  countMAXOpponentVP: s => Math.max(...s.g.players.filter(q => q !== s.p).map(vpOwn)),
  isActionPhase: s => s.action,
  gainsNeededToEndGame: s => Math.min(s.g.supply.Province,
    Object.values(s.g.supply).sort((a, b) => a - b).slice(0, 3).reduce((x, y) => x + y, 0)),
};
const OPS = {
  greaterThan: (a, b) => a > b, greaterOrEqualThan: (a, b) => a >= b, equalTo: (a, b) => a === b,
  smallerThan: (a, b) => a < b, smallerOrEqualThan: (a, b) => a <= b,
};
const EXTRA = { plus: (a, b) => a + b, minus: (a, b) => a - b, multiplyWith: (a, b) => a * b, divideBy: (a, b) => a / b };

function parseCondition(body, where) {
  const c = {};
  const rest = body.replace(/<(left|operator|right|extra_operation)\b([^>]*?)\/>/g, (m, tag, a) => {
    if (c[tag]) fail('two <' + tag + '> in ' + where);
    c[tag] = attrs(a);
    return '';
  }).trim();
  if (rest || !c.left || !c.operator || !c.right) fail('condition not understood in ' + where + ': ' + body.trim());
  const side = x => {
    if (!TERMS[x.type]) fail('unknown term ' + x.type + ' in ' + where);
    if (x.type === 'countCardTypeInDeck' && !CARD_TYPES[x.attribute]) fail('unknown card type ' + x.attribute + ' in ' + where);
    return { f: TERMS[x.type], a: x.attribute };
  };
  const op = OPS[c.operator.type] || fail('unknown operator ' + c.operator.type + ' in ' + where);
  const x = c.extra_operation;
  const ex = x ? (EXTRA[x.type] || fail('unknown extra operation ' + x.type + ' in ' + where)) : null;
  return { left: side(c.left), right: side(c.right), op, ex, n: x ? +x.attribute : 0 };
}

function parseBots(xml) {
  const out = [];
  for (const m of xml.matchAll(/<player\s([^>]*)>([\s\S]*?)<\/player>/g)) {
    const name = attrs(m[1]).name, body = m[2];
    const buys = [...body.matchAll(/<buy\s+name="([^"]*)"[^>]*?(?:\/>|>([\s\S]*?)<\/buy>)/g)];
    if (!buys.length || !buys.every(b => BASIC.includes(cardName(b[1])) || IMPLEMENTED.includes(cardName(b[1])))) continue;
    if (buys.length !== (body.match(/<buy\b/g) || []).length) fail('unparsed <buy> in ' + name);
    const rules = buys.map(b => {
      const card = cardName(b[1]), where = name + ' / ' + card, inner = b[2] || '';
      const when = [];
      const rest = inner.replace(/<condition>([\s\S]*?)<\/condition>/g, (x, c) => { when.push(parseCondition(c, where)); return ''; }).trim();
      if (rest) fail('unknown tag in ' + where + ': ' + rest);
      return { card, when };
    });
    const board = attrs((body.match(/<board\s[^>]*>/) || [''])[0]).contents || '';
    const needs = [...new Set(rules.map(r => r.card).concat(board.split(',').map(s => s.trim())))]
      .filter(c => IMPLEMENTED.includes(c));
    const cards = [...new Set(rules.map(r => r.card))].filter(c => IMPLEMENTED.includes(c));
    out.push({ name, rules, cards, needs: needs.slice(0, 10) });
  }
  return out;
}

const holds = (c, s) => {
  let r = c.right.f(s, c.right.a);
  if (c.ex) r = c.ex(r, c.n);
  return c.op(c.left.f(s, c.left.a), r);
};
// First rule that is in supply, costs at most `max` and has all conditions true.
function pick(rules, s, max, filter) {
  for (const r of rules) {
    if (!(s.g.supply[r.card] > 0) || CARDS[r.card].cost > max || (filter && !filter(r.card))) continue;
    if (r.when.every(c => holds(c, s))) return r.card;
  }
  return null;
}

function domBot(def) {
  const base = advisorBot(V112);
  const gainPick = (g, p, max, filter) => pick(def.rules, { g, p, t: g.curT, action: 1 }, max, filter);
  return {
    needs: def.needs,
    play: base.play,
    buy: (g, p, t) => pick(def.rules, { g, p, t, action: 0 }, t.coins),
    choose(g, p, kind, i) {
      const r = base.choose(g, p, kind, i);
      if (kind === 'workshop') return gainPick(g, p, 4) || r;
      if (kind === 'artisan') return { gain: gainPick(g, p, 5) || (r && r.gain) || 'Silver', back: r && r.back };
      if (kind === 'remodel' && r && r.from) return { from: r.from, to: gainPick(g, p, CARDS[r.from].cost + 2) || r.to };
      return r;
    },
  };
}

const DEFS = fs.existsSync(XML) ? parseBots(fs.readFileSync(XML, 'utf8')) : [];
const DOMBOTS = {};
for (const d of DEFS) DOMBOTS['db:' + d.name] = () => domBot(d);

// Hand checks: expected buys worked out by reading the XML of 3 bots.
function handCheck() {
  let fails = 0, n = 0;
  const run = (name, o) => {
    const def = DEFS.find(d => d.name === name) || fail('no bot ' + name);
    const own = Object.assign({ Copper: 7, Estate: 3 }, o.own);
    const supply = { Copper: 46, Silver: 40, Gold: 30, Estate: 8, Duchy: 8, Province: 8, Curse: 10 };
    for (const c of IMPLEMENTED) supply[c] = 10;
    Object.assign(supply, o.supply);
    const p = { own, hand: o.hand || [], turns: o.turns || 0 };
    const q = { own: Object.assign({ Copper: 7, Estate: 3 }, o.opp), hand: [], turns: 0 };
    const t = { coins: o.coins, buys: o.buys || 1 };
    return pick(def.rules, { g: { supply, players: [p, q] }, p, t, action: o.action || 0 }, o.max === undefined ? o.coins : o.max);
  };
  const is = (name, want, o) => { n++; const got = run(name, o); if (got !== want) { fails++; console.log(`FAIL ${name}: want ${want}, got ${got} (${JSON.stringify(o)})`); } };

  // Big Money Ultimate: Province only with total money > 18; Duchy at P<=4; Estate at P<=2; Gold; Duchy at P<=6; Silver.
  const BMU = 'Big Money Ultimate';
  is(BMU, 'Gold', { coins: 8, own: { Silver: 5 } }); // money 17
  is(BMU, 'Province', { coins: 8, own: { Silver: 6 } }); // money 19
  is(BMU, 'Gold', { coins: 6, supply: { Province: 6 } });
  is(BMU, 'Duchy', { coins: 5, supply: { Province: 6 } });
  is(BMU, 'Duchy', { coins: 6, supply: { Province: 4 } });
  is(BMU, 'Silver', { coins: 4, supply: { Province: 3 } });
  is(BMU, 'Estate', { coins: 2, supply: { Province: 2 } });
  is(BMU, null, { coins: 2 });

  // Burning Skull: Sentry < 4, Gold while money < 8, Vassal while money < 6, Lab, Throne Room after 2 Sentries.
  const BS = 'Burning Skull HTBD#1';
  is(BS, 'Sentry', { coins: 5 });
  is(BS, 'Throne Room', { coins: 5, own: { Sentry: 4 } }); // the TR rule comes before Laboratory
  is(BS, 'Laboratory', { coins: 5, own: { Sentry: 4, 'Throne Room': 1 } });
  is(BS, 'Gold', { coins: 6, own: { Sentry: 4 } }); // money 7
  is(BS, 'Laboratory', { coins: 6, own: { Sentry: 4, Silver: 1, 'Throne Room': 1 } }); // money 9
  is(BS, 'Throne Room', { coins: 4, own: { Sentry: 2 } }); // 0 Throne Rooms < 2 Cyclers
  is(BS, 'Militia', { coins: 4, own: { Sentry: 1 } });
  is(BS, 'Vassal', { coins: 3 }); // money 7 is not < 6, so the "Vassal == 0" rule
  is(BS, 'Harbinger', { coins: 3, own: { Vassal: 1 } });
  is(BS, 'Province', { coins: 8, own: { Laboratory: 1 } });

  // First Game: action-phase gains (Workshop) and buys differ.
  const FG = 'First Game by michaeljb';
  is(FG, 'Mine', { coins: 5, turns: 1 }); // turn 2
  is(FG, 'Remodel', { coins: 5, turns: 4 });
  is(FG, 'Market', { coins: 5, turns: 4, own: { Remodel: 1, Workshop: 1, Village: 1 } });
  is(FG, 'Gold', { coins: 6, turns: 4, own: { Market: 1, Mine: 1, Remodel: 1, Workshop: 1, Village: 2 } });
  is(FG, 'Smithy', { coins: 0, max: 4, action: 1, hand: ['Copper', 'Copper', 'Copper'], turns: 4, own: { Workshop: 1, Remodel: 1, Village: 1 } });
  is(FG, 'Village', { coins: 3, turns: 4, own: { Smithy: 2 } }); // 2 Terminals > 0 Villages + 1
  is(FG, 'Workshop', { coins: 3, turns: 4, own: { Smithy: 2, Village: 1 } });
  console.log(`hand checks: ${n - fails}/${n} ok, ${DEFS.length} bots converted`);
  return fails;
}

module.exports = { DOMBOTS, DEFS, parseBots };
if (require.main === module) process.exit(handCheck() ? 1 : 0);
