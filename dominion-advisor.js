const VERSION = '0.1.2';

// ---------- card data (base set, 2nd edition) ----------
// Names exactly as dominion.games shows them. Numbers are the card's fixed effects only;
// conditional effects are described in `note`. vp: null = variable (Gardens).
// Fields: cost, types, vp, actions, cards, buys, coins, attack.
const CARDS = (() => {
  const c = (cost, types, fx = {}) => Object.assign(
    { cost, types, vp: 0, actions: 0, cards: 0, buys: 0, coins: 0, attack: false }, fx);
  const A = ['Action'], AA = ['Action', 'Attack'];
  return {
    // basic cards
    Copper:   c(0, ['Treasure'], { coins: 1 }),
    Silver:   c(3, ['Treasure'], { coins: 2 }),
    Gold:     c(6, ['Treasure'], { coins: 3 }),
    Estate:   c(2, ['Victory'], { vp: 1 }),
    Duchy:    c(5, ['Victory'], { vp: 3 }),
    Province: c(8, ['Victory'], { vp: 6 }),
    Curse:    c(0, ['Curse'], { vp: -1 }),
    // kingdom cards (26)
    Cellar:       c(2, A, { actions: 1, note: 'discard any, draw that many' }),
    Chapel:       c(2, A, { note: 'trash up to 4 cards from hand' }),
    Moat:         c(2, ['Action', 'Reaction'], { cards: 2, note: 'reveal to block attacks' }),
    Harbinger:    c(3, A, { cards: 1, actions: 1, note: 'may topdeck a card from discard' }),
    Merchant:     c(3, A, { cards: 1, actions: 1, note: 'first Silver played this turn: +1 coin' }),
    Vassal:       c(3, A, { coins: 2, note: 'discard top card; if Action, may play it' }),
    Village:      c(3, A, { cards: 1, actions: 2 }),
    Workshop:     c(3, A, { note: 'gain a card costing up to 4' }),
    Bureaucrat:   c(4, AA, { attack: true, note: 'gain Silver onto deck; others topdeck a Victory card' }),
    Gardens:      c(4, ['Victory'], { vp: null, note: '1 VP per 10 cards owned' }),
    Militia:      c(4, AA, { coins: 2, attack: true, note: 'others discard down to 3' }),
    Moneylender:  c(4, A, { note: 'may trash a Copper for +3 coins' }),
    Poacher:      c(4, A, { cards: 1, actions: 1, coins: 1, note: 'discard 1 per empty supply pile' }),
    Remodel:      c(4, A, { note: 'trash a card, gain one costing up to 2 more' }),
    Smithy:       c(4, A, { cards: 3 }),
    'Throne Room': c(4, A, { note: 'play an Action from hand twice' }),
    Bandit:       c(5, AA, { attack: true, note: 'gain Gold; others trash a non-Copper Treasure from top 2' }),
    'Council Room': c(5, A, { cards: 4, buys: 1, note: 'each other player draws 1' }),
    Festival:     c(5, A, { actions: 2, buys: 1, coins: 2 }),
    Laboratory:   c(5, A, { cards: 2, actions: 1 }),
    Library:      c(5, A, { note: 'draw until 7 cards in hand, may skip Actions' }),
    Market:       c(5, A, { cards: 1, actions: 1, buys: 1, coins: 1 }),
    Mine:         c(5, A, { note: 'trash a Treasure, gain one costing up to 3 more to hand' }),
    Sentry:       c(5, A, { cards: 1, actions: 1, note: 'look at top 2: trash/discard/put back' }),
    Witch:        c(5, AA, { cards: 2, attack: true, note: 'others gain a Curse' }),
    Artisan:      c(6, A, { note: 'gain a card costing up to 5 to hand, topdeck a card' }),
  };
})();
// ---------- strategy (pure functions, no DOM; rules = docs/STRATEGY.md) ----------
// STRATEGY 1: plan table, best first. terminal = uses up the action.
const PLANS = [
  { card: 'Witch', max: 2, terminal: true },
  { card: 'Smithy', max: 2, terminal: true },
  { card: 'Library', max: 2, terminal: true },
  { card: 'Council Room', max: 2, terminal: true },
  { card: 'Militia', max: 2, terminal: true },
  { card: 'Laboratory', max: 4, terminal: false },
  { card: 'Bandit', max: 2, terminal: true },
  { card: 'Market', max: 4, terminal: false },
  { card: 'Moneylender', max: 1, terminal: true },
];
const BIG_MONEY = { card: null, max: 0, terminal: false };

// kingdomNames: array of the 10 kingdom card names. Returns a plan object.
function choosePlan(kingdomNames) {
  const k = new Set(kingdomNames || []);
  return PLANS.find(p => k.has(p.card)) || BIG_MONEY;
}

// STRATEGY 2 rule 4: how many copies of X we want for this deck size.
function targetCopies(plan, deckTotal) {
  if (!plan.card) return 0;
  const t = plan.terminal ? (deckTotal >= 16 ? 2 : 1) : Math.max(1, Math.floor(deckTotal / 5));
  return Math.min(t, plan.max);
}

// One buy. s = { plan, coins, deck: { total, money, x }, supply: { name: count }, emptyPiles, myVP, oppVP }
function pickOne(s) {
  const { plan, coins, deck, supply, myVP, oppVP } = s;
  const P = supply.Province;
  const left = n => (supply[n] || 0) > 0;
  const vp = n => CARDS[n].vp;

  // STRATEGY 3 "win now": last Province, or a card that empties a 3rd pile, if it leaves us ahead.
  if (P === 1 && coins >= 8 && myVP + 6 > oppVP) return 'Province';
  if (s.emptyPiles === 2) {
    const enders = Object.keys(supply).filter(n => supply[n] === 1 && CARDS[n] && CARDS[n].cost <= coins
      && n !== 'Curse' && n !== 'Copper' && myVP + (vp(n) || 0) > oppVP);
    if (enders.length) return enders.sort((a, b) => (vp(b) || 0) - (vp(a) || 0) || CARDS[b].cost - CARDS[a].cost)[0];
  }
  // STRATEGY 3 Penultimate Province Rule: after we take the 2nd-to-last, Felipe takes the last and wins.
  const ppr = P === 2 && myVP + 6 <= oppVP + 6; // i.e. we are not ahead now
  // Clarified: never take the last Province if it leaves us behind or tied (it ends the game).
  const lastLoses = P === 1 && myVP + 6 <= oppVP;
  const provinceOk = !ppr && !lastLoses;
  // STRATEGY 3: P <= 2 and behind -> most VP affordable.
  if (P <= 2 && myVP < oppVP) {
    if (coins >= 8 && provinceOk && left('Province')) return 'Province';
    if (coins >= 5 && left('Duchy')) return 'Duchy';
    if (coins >= 2 && left('Estate')) return 'Estate';
    return null;
  }
  // STRATEGY 2 buy rules.
  if (coins >= 8) {
    if (deck.money >= 16 && provinceOk && left('Province')) return 'Province';
    if (!provinceOk && left('Duchy')) return 'Duchy';
    if (left('Gold')) return 'Gold';
  }
  if (coins >= 6) return P <= 4 && left('Duchy') ? 'Duchy' : (left('Gold') ? 'Gold' : null);
  if (coins >= 5 && P <= 5 && left('Duchy')) return 'Duchy';
  if (plan.card && left(plan.card) && CARDS[plan.card].cost <= coins
      && deck.x < targetCopies(plan, deck.total)) return plan.card;
  if (coins >= 3) return P <= 2 && left('Estate') ? 'Estate' : (left('Silver') ? 'Silver' : null);
  if (coins >= 2 && P <= 2 && left('Estate')) return 'Estate';
  return null; // never Copper or Curse
}

// state = { plan, coins, buys, deck: { total, money, x }, supply: { name: count }, emptyPiles, myVP, oppVP }
// Returns the list of cards to buy this turn (may be empty = buy nothing).
function recommendBuy(state) {
  const s = JSON.parse(JSON.stringify(state));
  s.plan = state.plan || BIG_MONEY;
  s.emptyPiles = s.emptyPiles || 0;
  const out = [];
  for (let i = 0; i < (s.buys || 1); i++) {
    const card = pickOne(s);
    if (!card) break;
    out.push(card);
    const c = CARDS[card];
    s.coins -= c.cost;
    s.deck.total += 1;
    s.deck.money += c.types.includes('Treasure') ? c.coins : 0;
    if (card === s.plan.card) s.deck.x += 1;
    s.myVP += c.vp || 0;
    s.supply[card] -= 1;
    if (s.supply[card] === 0) s.emptyPiles += 1;
  }
  return out;
}

// STRATEGY 4: play order. hand = array of card names (duplicates allowed).
const isAction = n => !!CARDS[n] && CARDS[n].types.includes('Action');
const isTerminal = n => isAction(n) && CARDS[n].actions === 0;
const NONTERM_ORDER = ['Laboratory', 'Market', 'Sentry', 'Poacher', 'Merchant', 'Harbinger', 'Festival', 'Village', 'Cellar'];
const TR_TARGETS = ['Laboratory', 'Market', 'Witch', 'Smithy', 'Council Room', 'Militia', 'Library'];
const TERM_DRAW = ['Smithy', 'Council Room', 'Moat', 'Library'];
const TERM_BEST = ['Witch', 'Militia', 'Smithy', 'Library', 'Council Room', 'Bandit', 'Moneylender'];

// Returns { card, target? } (target = card for Throne Room) or null = play nothing.
function recommendPlay(hand, actionsLeft, plan) {
  hand = hand || [];
  if (!(actionsLeft >= 1)) return null;
  const has = n => hand.includes(n);
  const rank = (list, n) => { const i = list.indexOf(n); return i < 0 ? 99 : i; };
  // 1. non-terminals
  const nt = NONTERM_ORDER.filter(has);
  if (nt.length) return { card: nt[0] };
  // 2. Throne Room with a target
  const others = hand.filter(n => isAction(n) && n !== 'Throne Room');
  if (has('Throne Room') && others.length) {
    const best = others.slice().sort((a, b) => rank(TR_TARGETS, a) - rank(TR_TARGETS, b))[0];
    return { card: 'Throne Room', target: best };
  }
  // 3. terminals
  let terms = hand.filter(n => isTerminal(n) && n !== 'Throne Room');
  if (!has('Copper')) terms = terms.filter(n => n !== 'Moneylender');
  if (!terms.length) return null;
  if (actionsLeft >= 2) {
    const draw = terms.filter(n => TERM_DRAW.includes(n)).sort((a, b) => rank(TERM_DRAW, a) - rank(TERM_DRAW, b));
    if (draw.length && (draw[0] !== 'Library' || terms.length === 1)) return { card: draw[0] };
    const nonLib = terms.filter(n => n !== 'Library').sort((a, b) => rank(TERM_BEST, a) - rank(TERM_BEST, b));
    if (nonLib.length) return { card: nonLib[0] };
  }
  terms.sort((a, b) => rank(TERM_BEST, a) - rank(TERM_BEST, b));
  return { card: terms[0] };
}

// STRATEGY 4 "Militia hit": coin-equivalent value of keeping `keep` (array of names).
const ACTION_VALUE = { Witch: 3.5, 'Council Room': 3.5, Smithy: 3, Library: 3, Bandit: 3, Militia: 2.5,
  Laboratory: 2, Market: 2, Festival: 2 };
function keepValue(keep) {
  let v = 0, actions = 1;
  const terms = [];
  for (const n of keep) {
    const c = CARDS[n];
    if (!c) continue;
    if (c.types.includes('Treasure')) { v += c.coins; continue; }
    if (!isAction(n)) { v -= 0.01; continue; } // Victory/Curse: worthless; prefer discarding them
    let a = ACTION_VALUE[n] || 1;
    if (n === 'Moneylender') a = keep.includes('Copper') ? 2 : 0;
    if (n === 'Throne Room') a = 0.5;
    if (c.actions >= 1) { v += a; actions += c.actions - 1; } else terms.push(a);
  }
  terms.sort((a, b) => b - a);
  for (let i = 0; i < terms.length; i++) v += i < actions ? terms[i] : -0.01;
  return v;
}

// Choose n cards to discard from hand. Returns the discarded names.
function recommendDiscards(hand, n) {
  hand = (hand || []).slice();
  if (!(n > 0)) return [];
  if (n >= hand.length) return hand;
  const k = hand.length - n;
  let best = null, bestV = -Infinity;
  const pick = (start, chosen) => { // all index subsets of size k (hands are small)
    if (chosen.length === k) {
      const v = keepValue(chosen.map(i => hand[i]));
      if (v > bestV) { bestV = v; best = chosen.slice(); }
      return;
    }
    for (let i = start; i <= hand.length - (k - chosen.length); i++) { chosen.push(i); pick(i + 1, chosen); chosen.pop(); }
  };
  pick(0, []);
  const kept = new Set(best);
  return hand.filter((_, i) => !kept.has(i));
}

// ---------- state reader ----------
// Log parsing is pure (testable in Node); DOM reading lives in readPage() and only runs in the browser.
const BASIC = ['Copper', 'Silver', 'Gold', 'Estate', 'Duchy', 'Province', 'Curse'];

// "Coppers" -> "Copper", "Libraries" -> "Library", "Witches" -> "Witch". Unknown -> null.
const PLURALS = (() => {
  const m = {};
  for (const n of Object.keys(CARDS)) {
    m[n] = n; m[n + 's'] = n; m[n + 'es'] = n;
    if (n.endsWith('y')) m[n.slice(0, -1) + 'ies'] = n;
  }
  return m;
})();

// "3 Coppers and an Estate" / "a Copper, a Silver and an Estate" -> [['Copper',3],['Estate',1]]
function parseCardList(text) {
  const out = [];
  for (const part of text.split(/,\s*|\s+and\s+/)) {
    const m = part.trim().match(/^(a|an|\d+)\s+(.+)$/i);
    if (!m) continue;
    const name = PLURALS[m[2].trim()];
    if (name) out.push([name, /^\d+$/.test(m[1]) ? +m[1] : 1]);
  }
  return out;
}

// Does log actor `who` (an initial like "P", or a full name) mean player `name`?
function isPlayer(who, name) {
  if (!who || !name) return false;
  return who === name || name.toLowerCase().startsWith(who.toLowerCase());
}

// lines: array of log line texts; me: my player name. Returns my deck as { card: copies }.
function deckFromLog(lines, me) {
  const deck = {};
  const add = (n, k) => { deck[n] = Math.max(0, (deck[n] || 0) + k); };
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
    const m = line.match(/^(.+?) (starts with|buys and gains|gains|trashes) (.+)$/);
    if (!m || !isPlayer(m[1], me)) continue;
    const sign = m[2] === 'trashes' ? -1 : 1;
    for (const [n, k] of parseCardList(m[3])) add(n, sign * k);
  }
  return deck;
}

// deck { card: copies } + plan -> { total, money, x } as recommendBuy expects.
function deckSummary(deck, plan) {
  let total = 0, money = 0;
  for (const [n, k] of Object.entries(deck)) {
    total += k;
    if (CARDS[n] && CARDS[n].types.includes('Treasure')) money += CARDS[n].coins * k;
  }
  return { total, money, x: plan.card ? (deck[plan.card] || 0) : 0 };
}

// Coins I produced this turn: sum of "(+$N)" since the last "Turn N - <me>" header
// (verified wording: "e plays 3 Coppers. (+$3)"). 0 if the current turn is not mine.
function coinsThisTurn(lines, me) {
  let sum = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].replace(/\s+/g, ' ').trim();
    const t = line.match(/^Turn \d+ - (.+)$/);
    if (t) return isPlayer(t[1], me) ? sum : 0;
    for (const m of line.matchAll(/\(\+\$(\d+)\)/g)) sum += +m[1];
  }
  return sum;
}

// Militia pending? True if the last "plays a Militia" line is by the opponent and I have not
// discarded since. Log wording is a guess (unverified live): "F plays a Militia." / "P discards ...".
function militiaPending(lines, me) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].replace(/\s+/g, ' ').trim();
    const m = line.match(/^(.+?) (plays|discards) /);
    if (!m) continue;
    if (m[2] === 'discards' && isPlayer(m[1], me)) return false;
    if (m[2] === 'plays') {
      if (isPlayer(m[1], me)) return false; // my own turn
      if (/Militia/.test(line)) return true;
    }
  }
  return false;
}

if (typeof module !== 'undefined') module.exports = {
  militiaPending,
  CARDS, PLANS, choosePlan, recommendBuy, recommendPlay, recommendDiscards, targetCopies, parseCardList, deckFromLog, deckSummary, isPlayer,
};

(function () {
  'use strict';
  if (typeof window === 'undefined') return; // Node (tests): no panel
  if (window.__domAdvisorLoaded) return;
  window.__domAdvisorLoaded = VERSION;

  const POS_KEY = 'domAdvisor.pos';

  // ---------- state reader: DOM part (see docs/SITE_FACTS.md) ----------
  const txt = el => {
    if (!el) return '';
    const n = el.querySelector('.text-fitter-node');
    return (n || el).textContent.trim();
  };

  // Returns { state, me, opp } or { error } when the page is not a running game.
  function readPage() {
    const stacks = [...document.querySelectorAll('.card-stacks > *')];
    if (!stacks.length) return { error: 'No game on screen.' };
    // Supply: named stacks; if a name appears twice (supply + my hand/play), the top-most one is the supply.
    const supplyTop = {};
    const supply = {};
    for (const st of stacks) {
      const name = (st.querySelector('.name-layer') || {}).textContent;
      const n = name && name.trim();
      if (!n || !CARDS[n]) continue;
      const top = st.getBoundingClientRect().top;
      if (n in supplyTop && supplyTop[n] <= top) continue;
      const cnt = parseInt(txt(st.querySelector('.counter-layer')), 10);
      supplyTop[n] = top;
      supply[n] = isNaN(cnt) ? 1 : cnt; // no counter shown = 1 card left (assumption)
    }
    const kingdom = Object.keys(supply).filter(n => !BASIC.includes(n));

    // My hand (SITE_FACTS): the bottom-most row of named stacks, if it is in the lower part of the screen.
    // Assumption to check live: the play area is a separate, higher row.
    const named = stacks.map(st => {
      const ne = st.querySelector('.name-layer');
      const n = ne && ne.textContent.trim();
      return n && CARDS[n] ? { n, el: st, top: st.getBoundingClientRect().top } : null;
    }).filter(Boolean);
    const hand = [];
    const leftEdge = Math.max(0, ...[...document.querySelectorAll('player-info')]
      .map(p => p.getBoundingClientRect().right));
    const handNamed = named.filter(x => x.el.getBoundingClientRect().left >= leftEdge);
    if (handNamed.length) {
      const maxTop = Math.max(...handNamed.map(x => x.top));
      if (maxTop > window.innerHeight * 0.6) {
        for (const x of named) {
          // the left column (player name, my discard pile) is never my hand
          if (x.el.getBoundingClientRect().left < leftEdge) continue;
          if (x.top < maxTop - 30 || supplyTop[x.n] === x.top) continue;
          const cnt = parseInt(txt(x.el.querySelector('.counter-layer')), 10);
          for (let i = 0; i < (isNaN(cnt) || cnt < 1 ? 1 : cnt); i++) hand.push(x.n);
        }
      }
    }
    const emptyPiles = Object.values(supply).filter(c => c === 0).length;

    // Coins / buys
    let coins = 0, buys = 1, actions = 0;
    for (const el of document.querySelectorAll('status-bar-counters counter-element')) {
      const t = txt(el);
      let m;
      if ((m = t.match(/^(\d+)\s*Buys?$/i))) buys = +m[1];
      else if ((m = t.match(/^(\d+)\s*Actions?$/i))) actions = +m[1];
      else if ((m = t.match(/^\$?(\d+)$/))) coins = +m[1];
    }
    // The bar only counts treasures already played; add the ones still in hand,
    // so the buy advice is right before the user clicks "Autoplay Treasures".
    const handTreasure = hand.reduce((v, n) => v + (CARDS[n] && CARDS[n].types.includes('Treasure') ? CARDS[n].coins : 0), 0);

    // Players: the player-info lower on screen is assumed to be me (my hand is at the bottom).
    const infos = [...document.querySelectorAll('player-info')].map(p => ({
      name: txt(p.querySelector('player-info-name')),
      vp: parseInt(txt(p.querySelector('player-info-vp')), 10) || 0,
      top: p.getBoundingClientRect().top,
    })).sort((a, b) => b.top - a.top);
    if (infos.length < 2) return { error: 'Players not found.' };
    const [me, opp] = infos;

    const lines = [...document.querySelectorAll('.log-line')].map(l => l.textContent);
    // The status-bar coin number did not parse live (read $0 while showing 3), so also use the log.
    coins = Math.max(coins, coinsThisTurn(lines, me.name)) + handTreasure;
    const plan = choosePlan(kingdom);
    const deck = deckSummary(deckFromLog(lines, me.name), plan);
    return {
      me, opp, hand, actions, handTreasure, militia: militiaPending(lines, me.name),
      state: { plan, coins, buys, deck, supply, emptyPiles, myVP: me.vp, oppVP: opp.vp },
    };
  }

  // ---------- panel UI ----------
  const panel = document.createElement('div');
  panel.id = 'dom-advisor-panel';
  Object.assign(panel.style, {
    position: 'fixed', zIndex: 2147483647, top: '10px', right: '10px',
    background: 'rgba(20,20,30,0.92)', color: '#eee', font: '13px sans-serif',
    border: '1px solid #666', borderRadius: '6px', minWidth: '180px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.5)', userSelect: 'none',
  });

  const head = document.createElement('div');
  Object.assign(head.style, {
    padding: '4px 8px', cursor: 'move', background: '#334', borderRadius: '6px 6px 0 0',
    display: 'flex', justifyContent: 'space-between', gap: '8px',
  });
  head.innerHTML = `<b>Dominion advisor v${VERSION}</b>`;
  const toggle = document.createElement('span');
  toggle.textContent = '–';
  toggle.style.cursor = 'pointer';
  head.appendChild(toggle);

  const body = document.createElement('div');
  body.style.padding = '6px 8px';
  body.textContent = 'Loading...';

  panel.append(head, body);
  document.body.appendChild(panel);

  toggle.addEventListener('click', () => {
    const hidden = body.style.display === 'none';
    body.style.display = hidden ? '' : 'none';
    toggle.textContent = hidden ? '–' : '+';
  });

  // restore saved position
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY));
    if (p) Object.assign(panel.style, { left: p.left, top: p.top, right: 'auto' });
  } catch (e) { /* ignore */ }

  // drag by header
  head.addEventListener('mousedown', (e) => {
    if (e.target === toggle) return;
    const r = panel.getBoundingClientRect();
    const dx = e.clientX - r.left, dy = e.clientY - r.top;
    const move = (ev) => {
      panel.style.left = (ev.clientX - dx) + 'px';
      panel.style.top = (ev.clientY - dy) + 'px';
      panel.style.right = 'auto';
    };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      localStorage.setItem(POS_KEY, JSON.stringify({ left: panel.style.left, top: panel.style.top }));
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    e.preventDefault();
  });

  // ---------- refresh: read page -> strategy -> panel ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let lastHtml = '';
  function refresh() {
    let html;
    try {
      const r = readPage();
      if (r.error) html = esc(r.error);
      else {
        const s = r.state;
        const buy = recommendBuy(s);
        const play = recommendPlay(r.hand, r.actions, s.plan);
        const disc = r.militia && r.hand.length > 3 ? recommendDiscards(r.hand, r.hand.length - 3) : [];
        html = `Plan: <b>${esc(s.plan.card ? 'Big Money + ' + s.plan.card : 'Big Money')}</b><br>`
          + (disc.length ? `Discard: <b style="color:#f97">${esc(disc.join(', '))}</b><br>` : '')
          + (play ? `Play: <b style="color:#7cf">${esc(play.card + (play.target ? ' on ' + play.target : ''))}</b><br>` : '')
          + (!play && r.handTreasure ? `Play: <b style="color:#7cf">all treasures</b> (Autoplay Treasures)<br>` : '')
          + `Buy: <b style="color:#7f7">${esc(buy.length ? buy.join(' + ') : 'nothing')}</b>`
          + ` <span style="color:#aaa">($${s.coins}, ${s.buys} buy${s.buys === 1 ? '' : 's'})</span><br>`
          + `<span style="color:#aaa">Deck ${s.deck.total} cards, $${s.deck.money} money`
          + (s.plan.card ? `, ${s.deck.x}x ${esc(s.plan.card)}` : '') + `<br>`
          + `VP ${esc(r.me.name)} ${s.myVP} - ${esc(r.opp.name)} ${s.oppVP}`
          + ` | Provinces ${s.supply.Province ?? '?'} | empty ${s.emptyPiles}<br>`
          + `Hand: ${r.hand.length ? esc(r.hand.join(', ')) : 'not found'} | ${r.actions} action${r.actions === 1 ? '' : 's'}</span>`;
      }
    } catch (e) {
      html = 'Read error: ' + esc(e.message);
    }
    if (html !== lastHtml) { lastHtml = html; body.innerHTML = html; }
  }

  let pending = null;
  new MutationObserver((muts) => {
    if (pending || muts.every(m => panel.contains(m.target))) return;
    pending = setTimeout(() => { pending = null; refresh(); }, 400);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  refresh();

  console.log('[Dom Advisor] v' + VERSION + ' loaded');
})();
