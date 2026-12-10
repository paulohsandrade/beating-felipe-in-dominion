const VERSION = '0.0.2';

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
if (typeof module !== 'undefined') module.exports = { CARDS };

(function () {
  'use strict';
  if (typeof window === 'undefined') return; // Node (tests): no panel
  if (window.__domAdvisorLoaded) return;
  window.__domAdvisorLoaded = VERSION;

  const POS_KEY = 'domAdvisor.pos';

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
  body.textContent = 'Hello! Loader works.';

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

  console.log('[Dom Advisor] v' + VERSION + ' loaded');
})();
