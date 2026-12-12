const VERSION = '0.6.4';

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
const BIG_MONEY = { card: null, max: 0, terminal: false, support: null };
// STRATEGY 1 "Chapel + Laboratory": thin the deck, then draw it.
const CHAPEL_LAB = { card: 'Laboratory', max: 4, terminal: false, chapel: true };
// STRATEGY 1 "Engine": returns a plan with the buy list of rule 4c, or null if the kingdom cannot support one.
function enginePlan(k) {
  const first = list => list.find(n => k.has(n));
  const village = first(['Village', 'Festival']);
  const draw = first(['Smithy', 'Council Room', 'Laboratory']);
  if (!village || !draw) return null;
  const attack = first(['Militia', 'Bandit']);
  const extra = first(['Market', 'Festival']);
  const plusBuy = extra || k.has('Council Room');
  const trasher = k.has('Chapel') || k.has('Sentry');
  if (trasher ? !(plusBuy || k.has('Militia')) : !(plusBuy && attack)) return null;
  const seq = [attack, draw, village, draw, extra, village, draw, extra].filter(Boolean);
  return { card: draw, max: seq.filter(n => n === draw).length, terminal: isTerminal(draw), engine: seq,
    chapel: k.has('Chapel'), sentry: !k.has('Chapel') && k.has('Sentry'), support: null, counter: null };
}
// STRATEGY 1 support table: main card -> [support candidates, first present wins], max copies.
const NONTERM = ['Laboratory', 'Market', 'Festival'];
const SUPPORTS = {
  Witch: [NONTERM, 2], Smithy: [NONTERM, 2], 'Council Room': [NONTERM, 2], Militia: [NONTERM, 2], Bandit: [NONTERM, 2],
  Library: [['Festival', 'Market'], 2],
  Laboratory: [['Moneylender'], 1], Market: [['Moneylender'], 1],
  Moneylender: [['Festival'], 2],
};
const SUPPORT_WHY = {
  Laboratory: 'Lab draws 2 and keeps your action, so it never gets in the way of your plan card.',
  Market: 'Market replaces itself and adds $1 and a buy, without using up your action.',
  Festival: 'Festival is like a Silver that keeps your actions (and Library draws more because Festival leaves your hand).',
  Moneylender: 'One Moneylender turns a Copper into $3 and thins your deck; your non-terminal plan cards never collide with it.',
};

// Learning text shown in the panel: why each plan works, and what each card does (plain words).
const PLAN_WHY = {
  engine: 'Engine: villages give extra actions, draw cards pull most of your deck into your hand, and attacks or Markets make each big turn count. Slower to start, much stronger once built.',
  chapel: 'Chapel + Laboratory: Chapel throws your weak cards away forever, so the deck gets small and strong; Laboratories then draw most of it every turn.',
  '': 'Big Money: buy only money (Silver, Gold) and points (Provinces, later Duchies). Simple but strong: casual players buy too many action cards and their decks get slow.',
  Witch: 'Big Money + Witch: each Witch you play gives the opponent a Curse (-1 point, a useless card in their deck). Their deck gets worse while yours stays fast.',
  Smithy: 'Big Money + Smithy: Smithy draws 3 cards, so your hands get bigger and reach $8 for Provinces more often. 1-2 Smithies is enough; the rest is money.',
  Library: 'Big Money + Library: Library refills your hand to 7 cards, so hands are big and rich. 1-2 copies, the rest money.',
  'Council Room': 'Big Money + Council Room: draws 4 cards and gives an extra buy. It also gives the opponent 1 card, but you gain more.',
  Militia: 'Big Money + Militia: +$2 for you, and the opponent must discard down to 3 cards, which ruins many of their turns.',
  Laboratory: 'Big Money + Laboratory: each Lab draws 2 and gives the action back, so it is a "bigger hand" card that never gets in the way. Several copies are fine.',
  Bandit: 'Big Money + Bandit: you gain a Gold each time, and it can destroy the opponent\'s Silver or Gold.',
  Market: 'Big Money + Market: Market replaces itself and adds $1 and an extra buy. Several copies are fine.',
  Moneylender: 'Big Money + Moneylender: turns a weak Copper into $3 and removes it from your deck, so your deck gets richer over time.',
};
const TIPS = {
  Copper: 'Copper: $1. You start with 7. Never buy more: they make your hands weaker.',
  Silver: 'Silver: $2 for 3 coins. The backbone of a money deck.',
  Gold: 'Gold: $3 for 6 coins. Best money card; three good treasures in a hand = Province.',
  Estate: 'Estate: 1 point but useless in your hand. Only worth buying at the very end.',
  Duchy: 'Duchy: 3 points for 5 coins. Useless in your hand, so buy it only when the game is close to ending.',
  Province: 'Province: 6 points for 8 coins. The game ends when they run out (or 3 piles empty); most points wins.',
  Curse: 'Curse: -1 point and a dead card. Never buy.',
  Cellar: 'Cellar: discard bad cards (like Estates) and draw the same number of new ones.',
  Chapel: 'Chapel: trash up to 4 cards forever. Strong for experts, slow for a money deck.',
  Moat: 'Moat: draw 2; also blocks attacks (like Militia or Witch) if you reveal it.',
  Harbinger: 'Harbinger: draw 1, +1 action, and put a good card from your discard pile back on top.',
  Merchant: 'Merchant: draw 1, +1 action; your first Silver this turn makes $1 more.',
  Vassal: 'Vassal: +$2 and maybe a free action from the top of your deck.',
  Village: 'Village: draw 1, +2 actions, so you can play two other actions after it.',
  Workshop: 'Workshop: gain a card costing up to 4 for free.',
  Bureaucrat: 'Bureaucrat: gain a Silver on top of your deck; the opponent puts a point card back on their deck.',
  Gardens: 'Gardens: 1 point per 10 cards you own.',
  Militia: 'Militia: +$2, and the opponent must discard down to 3 cards.',
  Moneylender: 'Moneylender: trash a Copper to get +$3 this turn. Your deck gets richer.',
  Poacher: 'Poacher: draw 1, +1 action, +$1; discard 1 card per empty pile.',
  Remodel: 'Remodel: trash a card and gain one costing up to $2 more (e.g. Gold into Province late).',
  Smithy: 'Smithy: draw 3 cards. Uses your only action, so keep to 1-2 copies.',
  'Throne Room': 'Throne Room: play another action card from your hand twice.',
  Bandit: 'Bandit: gain a Gold; the opponent may lose a Silver or Gold from their deck top.',
  'Council Room': 'Council Room: draw 4 and +1 buy; the opponent draws 1.',
  Festival: 'Festival: +2 actions, +1 buy, +$2. Like a Silver that also lets you play more actions.',
  Laboratory: 'Laboratory: draw 2, +1 action. Never gets in the way, so more copies are fine.',
  Library: 'Library: draw until you have 7 cards in hand.',
  Market: 'Market: draw 1, +1 action, +1 buy, +$1.',
  Mine: 'Mine: upgrade a treasure in hand (Copper to Silver, Silver to Gold).',
  Sentry: 'Sentry: draw 1, +1 action; look at your top 2 cards and trash or discard the bad ones.',
  Witch: 'Witch: draw 2, and the opponent gains a Curse (-1 point, a dead card). The strongest attack in the base set.',
  Artisan: 'Artisan: gain a card costing up to 5 straight into your hand.',
};

// STRATEGY 1 "Against his engine": engine types that Militia answers.
const ANTI_ENGINE = ['village', 'lab'];

// kingdomNames: array of the 10 kingdom card names; oppEngine: opponentInfo().engine;
// opp: { trasher: he owns Chapel/Sentry, curses: Curses left in supply }. Returns a plan object.
function choosePlan(kingdomNames, oppEngine, opp) {
  const k = new Set(kingdomNames || []);
  const sentry = k.has('Sentry'); // STRATEGY 1 "Sentry": one copy in any plan
  const engine = !k.has('Witch') && enginePlan(k);
  if (engine) return engine;
  let main = PLANS.find(p => k.has(p.card));
  if (!main) return { ...BIG_MONEY, sentry };
  const anti = ANTI_ENGINE.includes(oppEngine) && k.has('Militia');
  if (anti && main.card !== 'Witch') main = PLANS.find(p => p.card === 'Militia');
  const sup = SUPPORTS[main.card];
  const sc = sup && sup[0].find(n => k.has(n));
  // STRATEGY 1 "2nd Witch": not against his trasher, nor when Curses are running out.
  if (main.card === 'Witch' && opp && (opp.trasher || opp.curses < 4)) main = { ...main, max: 1 };
  // STRATEGY 1 "Chapel + Laboratory".
  if (main.card !== 'Witch' && !anti && k.has('Chapel') && k.has('Laboratory')) {
    const s2 = ['Market', 'Festival'].find(n => k.has(n));
    return { ...CHAPEL_LAB, sentry: false, support: s2 ? { card: s2, max: 2 } : null, counter: null };
  }
  return { ...main, sentry, support: sc ? { card: sc, max: sup[1] } : null, counter: anti && main.card === 'Witch' ? 'Militia' : null };
}

// STRATEGY 2 rule 4: how many copies of X we want for this deck size.
function targetCopies(plan, deckTotal) {
  if (!plan.card) return 0;
  if (plan.chapel || plan.engine) return plan.max;
  const t = plan.terminal ? (deckTotal >= 16 ? 2 : 1) : Math.max(1, Math.floor(deckTotal / 5));
  return Math.min(t, plan.max);
}

// STRATEGY 2 rule 4c: next engine piece we can afford (null if none). minCost: only pieces at least this dear.
function enginePiece(s, minCost) {
  const own = s.own || {};
  const left = n => (s.supply[n] || 0) > 0;
  const total = f => Object.keys(own).reduce((v, n) => v + (f(n) ? own[n] : 0), 0);
  const terms = total(isTerminal);
  const villages = total(n => n === 'Village' || n === 'Festival');
  const villageLeft = s.plan.engine.some(n => (n === 'Village' || n === 'Festival') && left(n));
  const seen = {};
  for (const n of s.plan.engine) {
    seen[n] = (seen[n] || 0) + 1;
    if ((own[n] || 0) < seen[n] && left(n) && CARDS[n].cost <= s.coins && CARDS[n].cost >= (minCost || 0)
        && (n !== 'Village' || terms > villages)
        && (!isTerminal(n) || terms <= villages || !villageLeft)) return n;
  }
  return null;
}

// STRATEGY 2 engine: the deck draws itself (same formula as "Engine ready").
function drawsItself(s) {
  const own = s.own || {};
  const n = c => own[c] || 0;
  const draws = n('Smithy') + n('Council Room') + n('Library');
  return 5 + n('Laboratory') + 2 * Math.min(draws, n('Village') + n('Festival') + 1) >= s.deck.total;
}

// One buy. s = { plan, coins, deck: { total, money, x }, supply: { name: count }, emptyPiles, myVP, oppVP }
// Returns { card, why } (card null = buy nothing). `why` is a plain-language reason for learning.
function pickOne(s) {
  const { plan, coins, deck, supply, myVP, oppVP } = s;
  const P = supply.Province;
  const left = n => (supply[n] || 0) > 0;
  const vp = n => CARDS[n].vp;
  const r = (card, why) => ({ card, why });

  // STRATEGY 3 "win now": last Province, or a card that empties a 3rd pile, if it leaves us ahead.
  if (P === 1 && coins >= 8 && myVP + 6 > oppVP)
    return r('Province', 'Last Province: buying it ends the game and you are ahead, so you win.');
  if (s.emptyPiles === 2) {
    const enders = Object.keys(supply).filter(n => supply[n] === 1 && CARDS[n] && CARDS[n].cost <= coins
      && n !== 'Curse' && n !== 'Copper' && myVP + (vp(n) || 0) > oppVP);
    if (enders.length) return r(enders.sort((a, b) => (vp(b) || 0) - (vp(a) || 0) || CARDS[b].cost - CARDS[a].cost)[0],
      'Two piles are already empty. Emptying a third ends the game right now, and you would be ahead.');
  }
  // STRATEGY 3 Penultimate Province Rule: after we take the 2nd-to-last, Felipe takes the last and wins.
  const ppr = P === 2 && myVP + 6 <= oppVP + 6; // i.e. we are not ahead now
  // Clarified: never take the last Province if it leaves us behind or tied (it ends the game).
  const lastLoses = P === 1 && myVP + 6 <= oppVP;
  const provinceOk = !ppr && !lastLoses;
  const noProv = ppr
    ? 'Not the Province: after it only 1 is left, and the opponent could take it and win.'
    : 'Not the Province: it is the last one, and the game would end with you not ahead.';
  // STRATEGY 3: P <= 2 and behind -> most VP affordable.
  if (P <= 2 && myVP < oppVP) {
    const late = 'The game is almost over and you are behind: take the most points you can afford.';
    if (coins >= 8 && provinceOk && left('Province')) return r('Province', late);
    if (coins >= 5 && left('Duchy')) return r('Duchy', (coins >= 8 ? noProv + ' ' : '') + late);
    if (coins >= 2 && left('Estate')) return r('Estate', late + ' Even 1 point can decide it.');
    return r(null, 'Nothing affordable gives points.');
  }
  // STRATEGY 7 Gardens rush (s.oppRush, s.oppCards): green sooner, deny Gardens, never end the game behind.
  if (s.oppRush) {
    const piles = Object.values(supply);
    const threat = (s.emptyPiles || 0) + piles.filter(c => c > 0 && c <= 3).length >= 2;
    const gVP = Math.floor(((deck.total || 0) + 1) / 10);
    const safe = n => left(n) && !(s.emptyPiles === 2 && supply[n] === 1
      && myVP + (n === 'Gardens' ? gVP : vp(n) || 0) <= oppVP);
    const rush = 'He is rushing Gardens: the game may end on piles (3 empty), so points come sooner.';
    if (coins >= 8 && provinceOk && safe('Province')) return r('Province', rush + ' Province now, no need to wait for more money.');
    if (coins >= 5 && (threat || P <= 6) && safe('Duchy')) return r('Duchy', rush + ' A Duchy (3 points) is worth more than money now.');
    if (coins >= 4 && coins < 5 && (threat || (s.oppCards || 0) >= 20) && safe('Gardens'))
      return r('Gardens', rush + ' Taking a Gardens denies him: each one is worth 2+ points to him.');
    if (coins >= 2 && threat && safe('Estate')) return r('Estate', rush + ' Two piles are nearly empty: even 1 point can decide it.');
  }
  // STRATEGY 2 buy rules.
  // Engine: green only once it draws itself (or nothing is left to build, or the game is ending).
  const engineProv = plan.engine && (drawsItself(s) || P <= 4 || !enginePiece({ ...s, coins: 99 }));
  if (plan.engine && coins >= 6 && P > 4 && !(coins >= 8 && engineProv) && deck.money >= 8) {
    const big = enginePiece(s, 5); // $5 engine piece over Gold
    if (big) return r(big, 'Engine piece before Gold: you already have enough money, and the engine wins by drawing more cards.');
  }
  if (coins >= 8 && (!plan.engine || engineProv)) {
    if ((plan.engine || deck.money >= (plan.chapel ? 12 : 16)) && provinceOk && left('Province'))
      return r('Province', '$8 buys a Province (6 points), the main way to win. Your deck has enough money to keep doing it.');
    if (!provinceOk && left('Duchy')) return r('Duchy', noProv + ' Duchy is safe points.');
    if (left('Gold')) return r('Gold', `Your deck has only $${deck.money} of money in total. Gold first, so you keep hitting $8 later; points too early clog your deck.`);
  }
  if (coins >= 6) return P <= 4 && left('Duchy')
    ? r('Duchy', 'Only 4 or fewer Provinces left: the game ends soon, so points beat money now.')
    : r(left('Gold') ? 'Gold' : null, 'Gold is the best money card ($3). It is what gets you to $8.');
  if (coins >= 5 && P <= 5 && left('Duchy'))
    return r('Duchy', 'Late game (5 or fewer Provinces left): a Duchy (3 points) is worth more than more money now.');
  // STRATEGY 2 rule 2a: one early Chapel in the Chapel-Lab plan.
  if (plan.chapel && !s.myChapel && coins >= 2 && coins <= 4 && deck.total <= 16 && left('Chapel'))
    return r('Chapel', 'Chapel: trash Estates and Coppers forever. A small deck brings your Laboratories and good money back much sooner. One is enough.');
  // STRATEGY 2 rule 3a: one Sentry, after the first Witch in a Witch plan.
  if (plan.sentry && !s.mySentry && coins >= 5 && left('Sentry')
      && (plan.card !== 'Witch' || deck.x >= 1 || !left('Witch')))
    return r('Sentry', 'Sentry: draws a card, keeps your action, and throws out your weak cards so your money comes up more often. One is enough.');
  // STRATEGY 2 rule 4c: engine buy list.
  if (plan.engine) {
    const n = enginePiece(s);
    if (n) return r(n, `Engine piece (you have ${(s.own || {})[n] || 0}). The goal is a deck that draws itself and plays several actions a turn.`);
  }
  if (!plan.engine && plan.card && left(plan.card) && CARDS[plan.card].cost <= coins
      && deck.x < targetCopies(plan, deck.total)) {
    const t = targetCopies(plan, deck.total);
    return r(plan.card, `Your plan card. You want ${t} now (you have ${deck.x}). `
      + (plan.terminal ? 'More would collide: two of them in one hand and only one can be played.'
        : 'It replaces itself when played, so extra copies do not get in the way.'));
  }
  // STRATEGY 2 rule 4a: one Militia beside Witch against his engine.
  if (plan.counter && !s.myCounter && left(plan.counter) && CARDS[plan.counter].cost <= coins)
    return r(plan.counter, 'The opponent is building an engine: one Militia makes him discard down to 3 cards and slows it.');
  // STRATEGY 2 rule 4b: support card once the main card is at target.
  const sp = plan.support;
  if (sp && left(sp.card) && CARDS[sp.card].cost <= coins && (deck.y || 0) < sp.max
      && deck.x >= targetCopies(plan, deck.total))
    return r(sp.card, `Support card (you have ${deck.y || 0} of ${sp.max}). You already have enough ${plan.card}. `
      + (SUPPORT_WHY[sp.card] || ''));
  const full = !plan.engine && plan.card && coins >= CARDS[plan.card].cost ? ` You already have enough ${plan.card}.` : '';
  if (coins >= 3) return P <= 2 && left('Estate')
    ? r('Estate', 'Very late game: even 1 point can decide it.')
    : r(left('Silver') ? 'Silver' : null, 'Silver: cheap money that raises every future hand.' + full);
  if (coins >= 2 && P <= 2 && left('Estate')) return r('Estate', 'Very late game: even 1 point can decide it.');
  // STRATEGY 7: one Moat with $2 when the opponent has Witch or Militia.
  const oppAtt = s.oppAttacks || [];
  if (coins >= 2 && left('Moat') && !s.myMoats && (oppAtt.includes('Witch') || oppAtt.includes('Militia')))
    return r('Moat', `The opponent has ${oppAtt.filter(a => a === 'Witch' || a === 'Militia').join(' and ')}. A Moat in your hand blocks it, and $2 buys nothing better.`);
  return r(null, 'Buy nothing: Copper or an early Estate would only make your deck weaker.'); // never Copper or Curse
}

// state = { plan, coins, buys, deck: { total, money, x }, supply: { name: count }, emptyPiles, myVP, oppVP }
// Returns [{ card, why }] for this turn; a last entry with card null explains why we stop buying.
function explainBuy(state) {
  const s = JSON.parse(JSON.stringify(state));
  s.plan = state.plan || BIG_MONEY;
  s.emptyPiles = s.emptyPiles || 0;
  const out = [];
  for (let i = 0; i < (s.buys || 1); i++) {
    const pick = pickOne(s);
    if (!pick.card) { if (!out.length) out.push(pick); break; }
    const card = pick.card;
    out.push(pick);
    const c = CARDS[card];
    s.coins -= c.cost;
    s.deck.total += 1;
    s.deck.money += c.types.includes('Treasure') ? c.coins : 0;
    if (card === s.plan.card) s.deck.x += 1;
    s.own = s.own || {};
    s.own[card] = (s.own[card] || 0) + 1;
    if (s.plan.support && card === s.plan.support.card) s.deck.y = (s.deck.y || 0) + 1;
    if (card === s.plan.counter) s.myCounter = (s.myCounter || 0) + 1;
    if (card === 'Chapel') s.myChapel = (s.myChapel || 0) + 1;
    if (card === 'Sentry') s.mySentry = (s.mySentry || 0) + 1;
    if (card === 'Moat') s.myMoats = (s.myMoats || 0) + 1;
    s.myVP += c.vp || 0;
    s.supply[card] -= 1;
    if (s.supply[card] === 0) s.emptyPiles += 1;
  }
  return out;
}

// Returns the list of cards to buy this turn (may be empty = buy nothing).
function recommendBuy(state) {
  return explainBuy(state).filter(x => x.card).map(x => x.card);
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
  if (nt.length) return { card: nt[0], why: `${nt[0]} gives back the action it uses, so play it first: you can still play another action after it.` };
  // 2. Throne Room with a target
  const others = hand.filter(n => isAction(n) && n !== 'Throne Room');
  if (has('Throne Room') && others.length) {
    const best = others.slice().sort((a, b) => rank(TR_TARGETS, a) - rank(TR_TARGETS, b))[0];
    return { card: 'Throne Room', target: best, why: `Throne Room plays ${best} twice: double its effect for one action.` };
  }
  // 3. terminals
  let terms = hand.filter(n => isTerminal(n) && n !== 'Throne Room');
  if (!has('Copper')) terms = terms.filter(n => n !== 'Moneylender');
  if (!terms.length) return null;
  if (actionsLeft >= 2) {
    const draw = terms.filter(n => TERM_DRAW.includes(n)).sort((a, b) => rank(TERM_DRAW, a) - rank(TERM_DRAW, b));
    if (draw.length && (draw[0] !== 'Library' || terms.length === 1))
      return { card: draw[0], why: 'You have 2+ actions: draw cards first, you may draw something else worth playing.' };
    const nonLib = terms.filter(n => n !== 'Library').sort((a, b) => rank(TERM_BEST, a) - rank(TERM_BEST, b));
    if (nonLib.length) return { card: nonLib[0], why: 'Your best action card in this hand.' };
  }
  terms.sort((a, b) => rank(TERM_BEST, a) - rank(TERM_BEST, b));
  return { card: terms[0], why: terms.length > 1
    ? `You have only 1 action, so only one of these can be played: ${terms[0]} is the strongest.`
    : 'It uses your action, but you have nothing else to play anyway.' };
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

// STRATEGY 4 "Choice cards". card = the card being played; hand = current hand (may still contain it).
// ctx = { plan, deck: { total, money, x }, supply, emptyPiles, actions } (actions = left before playing).
// Returns { text } or null when the card asks no choice.
function recommendChoice(card, hand, ctx) {
  ctx = ctx || {};
  const plan = ctx.plan || BIG_MONEY, supply = ctx.supply || {}, deck = ctx.deck || { total: 10, money: 7, x: 0 };
  const P = supply.Province ?? 8;
  const late = P <= 4;
  const h = (hand || []).slice();
  const at = h.indexOf(card);
  if (at >= 0) h.splice(at, 1); // the played card leaves the hand
  const count = n => h.filter(x => x === n).length;
  const left = n => (supply[n] ?? 1) > 0 && (n in supply || BASIC.includes(n));
  const planWanted = max => plan.card && supply[plan.card] > 0 && CARDS[plan.card].cost <= max
    && deck.x < targetCopies(plan, deck.total);
  const isVic = n => !!CARDS[n] && !isAction(n) && !CARDS[n].types.includes('Treasure');
  const list = a => a.join(', ');
  const t = text => ({ text });
  const twoDollar = ['Moat', 'Cellar'].find(n => supply[n] > 0) || 'Copper';
  const actionsAfter = (ctx.actions ?? 1) - 1 + (CARDS[card] ? CARDS[card].actions : 0);
  const rank = (lst, n) => { const i = lst.indexOf(n); return i < 0 ? 99 : i; };

  switch (card) {
    case 'Chapel': {
      const tr = [];
      for (const n of ['Curse', ...(late ? [] : ['Estate'])]) for (let i = 0; i < count(n) && tr.length < 4; i++) tr.push(n);
      let money = deck.money;
      for (let i = 0, c = 0; i < count('Copper') && tr.length < 4 && c < 3 && money - 1 >= 7; i++, c++) { tr.push('Copper'); money--; }
      return t(tr.length ? `Trash: ${list(tr)}.` + (h.some(n => !tr.includes(n)) ? ` Keep the rest.` : '')
        : 'Trash nothing: no junk worth removing now.');
    }
    case 'Cellar': {
      const disc = h.filter(n => n === 'Curse' || isVic(n));
      const terms = h.filter(isTerminal).sort((a, b) => rank(TERM_BEST, a) - rank(TERM_BEST, b));
      disc.push(...terms.slice(Math.max(0, actionsAfter)));
      return t(disc.length ? `Discard: ${list(disc)}, then draw that many.` : 'Discard nothing: every card is useful.');
    }
    case 'Remodel': {
      if (late && count('Gold') && left('Province')) return t('Remodel a Gold into a Province (+6 points).');
      if (late && count('Silver') && left('Duchy')) return t('Remodel a Silver into a Duchy (+3 points).');
      if (count('Curse')) return t(`Remodel a Curse into ${late && left('Estate') ? 'an Estate' : 'a ' + twoDollar} (removes -1 point).`);
      if (!late && count('Estate')) {
        const g = planWanted(4) ? plan.card : 'Silver';
        return t(`Remodel an Estate into a ${g}: a dead card becomes a useful one.`);
      }
      const junk = count('Copper') ? 'Copper' : h.find(n => n !== 'Province' && n !== 'Duchy');
      return t(junk ? `Nothing good to remodel. If you play it: ${junk} into ${junk === 'Copper' ? 'a ' + twoDollar : 'a card up to $' + (CARDS[junk].cost + 2)}. Never a Province.`
        : 'Nothing to remodel: do not play it (never remodel a Province).');
    }
    case 'Mine':
      if (count('Silver') && left('Gold')) return t('Mine a Silver into a Gold (goes to your hand: +$1 this turn).');
      if (count('Copper') && left('Silver')) return t('Mine a Copper into a Silver (goes to your hand: +$1 this turn).');
      return t('No Copper or Silver in hand: Mine does nothing now.');
    case 'Workshop':
      if (P <= 3 && left('Estate')) return t('Gain an Estate: the game ends soon, points count now.');
      return t(planWanted(4) ? `Gain a ${plan.card} (your plan card).` : 'Gain a Silver.');
    case 'Artisan': {
      const g = late && left('Duchy') ? 'Duchy' : planWanted(5) ? plan.card
        : ['Laboratory', 'Market'].find(n => supply[n] > 0) || 'Silver';
      const nh = h.concat(g);
      let back = actionsAfter < 1 ? nh.filter(isAction).sort((a, b) => rank(TERM_BEST, a) - rank(TERM_BEST, b))[0] : null;
      if (!back) {
        const coins = nh.reduce((s, n) => s + (CARDS[n] && CARDS[n].types.includes('Treasure') ? CARDS[n].coins : 0), 0);
        const tier = c => c >= 8 ? 8 : c >= 6 ? 6 : c >= 5 ? 5 : c >= 3 ? 3 : 0;
        back = nh.filter(n => CARDS[n] && CARDS[n].types.includes('Treasure') && tier(coins - CARDS[n].coins) === tier(coins))
          .sort((a, b) => CARDS[b].coins - CARDS[a].coins)[0]
          || nh.find(n => n === 'Curse' || isVic(n))
          || nh.slice().sort((a, b) => (CARDS[a] ? CARDS[a].cost : 0) - (CARDS[b] ? CARDS[b].cost : 0))[0];
      }
      return t(`Gain a ${g} to your hand. Put back on your deck: ${back} (you draw it next turn).`);
    }
    case 'Poacher': {
      const n = ctx.emptyPiles || 0;
      if (!n) return t('No empty supply piles: nothing to discard.');
      return t(`After drawing, discard ${n}: the weakest cards (Curses and Victory cards first)`
        + (h.length >= n ? `, e.g. ${list(recommendDiscards(h, n))}.` : '.'));
    }
    case 'Sentry':
      return t(`Top 2 cards: trash Curses${late ? '' : ', Estates'}${deck.money - 1 >= 7 ? ', Coppers' : ''}; discard other Victory cards; put back the rest, best on top.`);
    case 'Harbinger':
      return t(`From your discard pile put on top: Gold, else ${plan.card ? plan.card + ', else ' : ''}Silver. Skip if only junk there.`);
    case 'Vassal':
      return t('If it discards an Action card, play it.');
    case 'Library':
      return t(actionsAfter >= 1 ? 'Keep Actions you draw (you still have an action to play them).'
        : 'Set aside every Action card you draw: you have no action left to play them.');
    default:
      return null;
  }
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
  return { total, money, x: plan.card ? (deck[plan.card] || 0) : 0,
    y: plan.support ? (deck[plan.support.card] || 0) : 0 };
}

// Is the current turn mine? Looks at the last "Turn N - <name>" log header.
// No header yet (game start) counts as mine, so advice shows.
function isMyTurn(lines, me) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const t = lines[i].replace(/\s+/g, ' ').trim().match(/^Turn \d+ - (.+)$/);
    if (t) return isPlayer(t[1], me);
  }
  return true;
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

// STRATEGY 7: VP of a deck { card: copies } (Gardens: 1 per 10 cards).
function deckVP(deck) {
  let vp = 0, total = 0;
  for (const [n, k] of Object.entries(deck)) {
    total += k;
    if (CARDS[n] && CARDS[n].vp) vp += CARDS[n].vp * k;
  }
  return vp + Math.floor(total / 10) * (deck.Gardens || 0);
}

// STRATEGY 7 "His engine": what he is building, from his deck and his gain/trash lines.
// Returns { engine: 'village'|'lab'|'thin'|'sentryVassal'|'money'|null, ready, label }.
function engineOf(deck, lines, opp) {
  let gains = 0, trashed = 0;
  for (const raw of lines) {
    const m = raw.replace(/\s+/g, ' ').trim().replace(/\.$/, '').match(/^(.+?) (buys and gains|gains|trashes) (.+)$/);
    if (!m || !isPlayer(m[1], opp)) continue;
    const k = parseCardList(m[3]).reduce((a, x) => a + x[1], 0);
    if (m[2] === 'trashes') trashed += k; else gains += k;
  }
  const n = c => deck[c] || 0;
  const villages = n('Village') + n('Festival');
  const draws = n('Smithy') + n('Council Room') + n('Library');
  const labs = n('Laboratory');
  const size = Object.values(deck).reduce((a, k) => a + k, 0);
  const found = (engine, label) => {
    const ready = (engine === 'village' || engine === 'lab')
      && 5 + labs + 2 * Math.min(draws, villages + 1) >= size;
    return { engine, ready, label: label + (ready ? ', ready (draws most of his deck)' : '') };
  };
  if (villages >= 2 && draws >= 2) return found('village', `village engine (${villages} villages, ${draws} draw cards)`);
  if (labs >= 3) return found('lab', `Lab engine (${labs} Laboratories)`);
  if ((n('Chapel') || n('Sentry')) && trashed >= 4) return found('thin', `thin deck (trashed ${trashed} cards), may be an engine`);
  if (n('Sentry') && n('Vassal') >= 2) return found('sentryVassal', 'Sentry + Vassal');
  if (gains >= 8) return found('money', 'money, no engine');
  return { engine: null, ready: false, label: '' };
}

// STRATEGY 7: what the log tells about the opponent. Returns { vp, attacks: [names], cursesOnMe, engine, ... }.
function opponentInfo(lines, opp, me) {
  const deck = deckFromLog(lines, opp);
  const attacks = Object.keys(deck).filter(n => deck[n] > 0 && CARDS[n] && CARDS[n].attack);
  const cards = Object.values(deck).reduce((a, k) => a + Math.max(0, k), 0);
  const g = deck.Gardens || 0;
  const rush = g >= 2 || (deck.Workshop || 0) >= 3 || (g >= 1 && cards >= 20); // STRATEGY 7 Gardens rush
  const e = engineOf(deck, lines, opp);
  return { vp: deckVP(deck), attacks, trasher: !!(deck.Chapel || deck.Sentry), cursesOnMe: deckFromLog(lines, me).Curse || 0, rush, cards,
    engine: e.engine, engineReady: e.ready, engineLabel: e.label };
}

// STRATEGY 7: warnings and attack notes. s = buy state (supply, myVP, oppVP); info = opponentInfo.
// Returns [{ text, why }].
function opponentNotes(info, s, oppName) {
  const out = [];
  const P = s.supply.Province;
  const kingdom = n => n in s.supply;
  if (P === 1 && s.oppVP + 6 > s.myVP)
    out.push({ text: `Danger: ${oppName} wins if he takes the last Province.`,
      why: 'Take it first if it leaves you ahead; otherwise grab points so one Province is not enough for him.' });
  else if (P === 2 && s.myVP <= s.oppVP)
    out.push({ text: `2 Provinces left: if you take one, ${oppName} can end the game with the last.`,
      why: 'That is why the advice may say Duchy instead of Province now.' });
  if (info.rush)
    out.push({ text: `${oppName} is rushing Gardens: the game may end on piles, take points sooner.`,
      why: `He has ${info.cards} cards. 3 empty piles (Gardens, Workshop, Estates) end the game, so Duchies come earlier and $4 can deny him a Gardens. Empty piles now: ${s.emptyPiles || 0}.` });
  if (info.attacks.includes('Witch'))
    out.push({ text: `His Witch: you have ${info.cursesOnMe} Curse${info.cursesOnMe === 1 ? '' : 's'} (-${info.cursesOnMe} VP).`,
      why: kingdom('Moat') ? 'A Moat in your hand when he plays Witch blocks the Curse.'
        : 'Nothing here blocks it. Keep buying money; there are only 10 Curses.' });
  if (info.attacks.includes('Militia'))
    out.push({ text: 'His Militia: you will often discard down to 3.',
      why: [kingdom('Moat') && 'Moat blocks it.', kingdom('Library') && 'Library draws you back up to 7 cards.',
        'Gold and Silver keep a 3-card hand strong.'].filter(Boolean).join(' ') });
  if (info.attacks.includes('Bureaucrat'))
    out.push({ text: 'His Bureaucrat: puts a points card from your hand back on your deck.', why: 'Minor; keep buying money.' });
  if (info.attacks.includes('Bandit'))
    out.push({ text: 'His Bandit: can trash a Silver or Gold from your deck.', why: 'Minor; keep buying money.' });
  return out;
}

if (typeof module !== 'undefined') module.exports = {
  militiaPending, deckVP, opponentInfo, opponentNotes,
  CARDS, PLANS, choosePlan, recommendBuy, explainBuy, isMyTurn, TIPS, PLAN_WHY, recommendPlay, recommendDiscards, recommendChoice, targetCopies, parseCardList, deckFromLog, deckSummary, isPlayer,
};

(function () {
  'use strict';
  if (typeof window === 'undefined') return; // Node (tests): no panel
  if (window.__domAdvisorLoaded) return;
  window.__domAdvisorLoaded = VERSION;

  const POS_KEY = 'domAdvisor.pos';
  const TIPS_KEY = 'domAdvisor.tips';
  const LOGS_KEY = 'domAdvisor.logs';
  const MAX_LOGS = 30;

  // ---------- game log saver: keeps the full log of the last MAX_LOGS games ----------
  // A game is identified by players + kingdom + its first log lines; a page reload mid-game continues the same entry.
  function loadLogs() {
    try { return JSON.parse(localStorage.getItem(LOGS_KEY)) || []; } catch (e) { return []; }
  }
  function saveLog(lines, me, opp, kingdom) {
    if (lines.length < 3) return;
    const sig = [me, opp, kingdom.slice().sort().join(','), lines.slice(0, 3).join('|')].join('#');
    const logs = loadLogs();
    let g = logs.find(x => x.sig === sig);
    if (!g) {
      g = { sig, date: new Date().toISOString().slice(0, 16).replace('T', ' '), me, opp, kingdom, lines: [] };
      logs.push(g);
      while (logs.length > MAX_LOGS) logs.shift();
    }
    if (lines.length <= g.lines.length) return; // nothing new (or the page shows fewer lines than saved)
    g.lines = lines;
    try { localStorage.setItem(LOGS_KEY, JSON.stringify(logs)); } catch (e) { /* storage full: skip */ }
  }
  function downloadLogs() {
    const logs = loadLogs();
    const text = logs.map(g => `=== Game ${g.date} | ${g.me} vs ${g.opp}\nKingdom: ${g.kingdom.join(', ')}\n`
      + g.lines.join('\n')).join('\n\n') || 'No games saved yet.';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = 'dominion-logs-' + new Date().toISOString().slice(0, 10) + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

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
      vp: parseInt(txt(p.querySelector('player-info-vp')), 10), // NaN if the site hides VP
      top: p.getBoundingClientRect().top,
    })).sort((a, b) => b.top - a.top);
    if (infos.length < 2) return { error: 'Players not found.' };
    const [me, opp] = infos;

    const lines = [...document.querySelectorAll('.log-line')].map(l => l.textContent);
    try { saveLog(lines, me.name, opp.name, kingdom); } catch (e) { /* never break advice */ }
    // The status-bar coin number did not parse live (read $0 while showing 3), so also use the log.
    coins = Math.max(coins, coinsThisTurn(lines, me.name)) + handTreasure;
    const oppInfo = opponentInfo(lines, opp.name, me.name);
    const plan = choosePlan(kingdom, oppInfo.engine, { trasher: oppInfo.trasher, curses: supply.Curse });
    const myDeck = deckFromLog(lines, me.name);
    const deck = deckSummary(myDeck, plan);
    // STRATEGY 7: page score when shown, else the log count.
    const myVP = isNaN(me.vp) ? deckVP(myDeck) : me.vp;
    const oppVP = isNaN(opp.vp) ? oppInfo.vp : opp.vp;
    return {
      me, opp, hand, actions, handTreasure, oppInfo, militia: militiaPending(lines, me.name), myTurn: isMyTurn(lines, me.name),
      state: { plan, coins, buys, deck, own: myDeck, supply, emptyPiles, myVP, oppVP,
        oppAttacks: oppInfo.attacks, myMoats: myDeck.Moat || 0, oppRush: oppInfo.rush, oppCards: oppInfo.cards,
        mySentry: myDeck.Sentry || 0, myChapel: myDeck.Chapel || 0,
        myCounter: plan.counter ? (myDeck[plan.counter] || 0) : 0 },
    };
  }

  // ---------- panel UI ----------
  const panel = document.createElement('div');
  panel.id = 'dom-advisor-panel';
  Object.assign(panel.style, {
    maxWidth: '320px',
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
  // "?" turns the learning explanations on/off (saved in localStorage).
  let tipsOn = localStorage.getItem(TIPS_KEY) !== 'off';
  const tipBtn = document.createElement('span');
  tipBtn.textContent = '?';
  tipBtn.title = 'Show/hide explanations';
  Object.assign(tipBtn.style, { cursor: 'pointer', marginLeft: 'auto', opacity: tipsOn ? '1' : '0.4' });
  tipBtn.addEventListener('click', () => {
    tipsOn = !tipsOn;
    localStorage.setItem(TIPS_KEY, tipsOn ? 'on' : 'off');
    tipBtn.style.opacity = tipsOn ? '1' : '0.4';
    lastHtml = ''; refresh();
  });
  // "log" downloads the saved logs of past games as a text file.
  const logBtn = document.createElement('span');
  logBtn.textContent = 'log';
  logBtn.title = 'Download saved game logs';
  logBtn.style.cursor = 'pointer';
  logBtn.addEventListener('click', downloadLogs);
  head.append(tipBtn, logBtn, toggle);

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
    if (e.target === toggle || e.target === tipBtn || e.target === logBtn) return;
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
  const why = t => tipsOn ? `<div style="color:#bbb;font-size:12px;margin:0 0 4px 8px">${esc(t)}</div>` : '';
  let lastHtml = '';
  let frozenStats = ''; // stats from my last turn, shown unchanged during the opponent's turn
  function refresh() {
    let html;
    try {
      const r = readPage();
      if (r.error) html = esc(r.error);
      else {
        const s = r.state;
        const planName = s.plan.engine ? 'Engine: ' + [...new Set(s.plan.engine)].join(' + ')
          + (s.plan.chapel ? ' + Chapel' : s.plan.sentry ? ' + Sentry' : '')
          : s.plan.card ? (s.plan.chapel ? 'Chapel + ' : 'Big Money + ') + s.plan.card
          + (s.plan.counter ? ` + 1 ${s.plan.counter}` : '')
          + (s.plan.sentry ? ' + 1 Sentry' : '')
          + (s.plan.support ? ` (support: up to ${s.plan.support.max} ${s.plan.support.card})` : '') : 'Big Money';
        html = `Plan: <b>${esc(planName)}</b><br>`;
        // STRATEGY 7: opponent line (log VP shown next to the page score as a check).
        const oi = r.oppInfo;
        html += `<span style="color:#f9c">${esc(r.opp.name)}: ${s.oppVP} VP`
          + (isNaN(r.opp.vp) ? ' (from log)' : oi.vp !== r.opp.vp ? ` (log ${oi.vp})` : '')
          + `, attacks: ${esc(oi.attacks.length ? oi.attacks.join(', ') : 'none')}</span><br>`;
        if (oi.engineLabel) html += `<span style="color:#f9c">His deck: ${esc(oi.engineLabel)}</span><br>`;
        for (const n of opponentNotes(oi, s, r.opp.name)) html += `<span style="color:#f9c">${esc(n.text)}</span><br>` + why(n.why);
        const disc = r.militia && r.hand.length > 3 ? recommendDiscards(r.hand, r.hand.length - 3) : [];
        if (disc.length) html += `Discard: <b style="color:#f97">${esc(disc.join(', '))}</b><br>`
          + why('Keep the 3 cards that make the most money next turn; points cards and weak cards go first.');
        if (!r.myTurn) {
          // Opponent's turn: no play/buy advice (the board changes would make it flicker).
          html += `<span style="color:#fc6">${esc(r.opp.name)}'s turn: advice comes back on your turn.</span><br>`
            + why(PLAN_WHY[s.plan.engine ? 'engine' : s.plan.chapel ? 'chapel' : s.plan.card || '']) + frozenStats;
        } else {
          const buys = explainBuy(s);
          const buy = buys.filter(x => x.card).map(x => x.card);
          const play = recommendPlay(r.hand, r.actions, s.plan);
          if (play) html += `Play: <b style="color:#7cf">${esc(play.card + (play.target ? ' on ' + play.target : ''))}</b><br>`
            + why(play.why) + why(TIPS[play.card]);
          // STRATEGY 4 "Choice cards": what to pick when the played card (or Throne Room's target) asks.
          const choice = play && recommendChoice(play.target || play.card, r.hand, Object.assign({}, s, { actions: r.actions }));
          if (choice) html += `<span style="color:#7cf">${esc((play.target ? 'Each time: ' : '') + choice.text)}</span><br>`;
          if (!play && r.handTreasure) html += `Play: <b style="color:#7cf">all treasures</b> (Autoplay Treasures)<br>`;
          html += `Buy: <b style="color:#7f7">${esc(buy.length ? buy.join(' + ') : 'nothing')}</b>`
            + ` <span style="color:#aaa">($${s.coins}, ${s.buys} buy${s.buys === 1 ? '' : 's'})</span><br>`;
          const seen = new Set();
          for (const b of buys) {
            html += why(b.why);
            if (b.card && !seen.has(b.card)) { seen.add(b.card); html += why(TIPS[b.card]); }
          }
          frozenStats = `<span style="color:#aaa">Deck ${s.deck.total} cards, $${s.deck.money} money`
            + (s.plan.card ? `, ${s.deck.x}x ${esc(s.plan.card)}` : '')
            + (s.plan.support ? `, ${s.deck.y || 0}x ${esc(s.plan.support.card)}` : '') + `<br>`
            + `VP ${esc(r.me.name)} ${s.myVP} - ${esc(r.opp.name)} ${s.oppVP}`
            + ` | Provinces ${s.supply.Province ?? '?'} | empty ${s.emptyPiles}</span>`;
          html += frozenStats + `<br><span style="color:#aaa">Hand: ${r.hand.length ? esc(r.hand.join(', ')) : 'not found'}`
            + ` | ${r.actions} action${r.actions === 1 ? '' : 's'}</span>`;
        }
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
