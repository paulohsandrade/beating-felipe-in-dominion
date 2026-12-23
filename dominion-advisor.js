const VERSION = '2.1.0';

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
  engine: 'Engine: first throw away Estates and Coppers (Chapel, Sentry...), then build Laboratories and Markets, and keep villages ahead of terminals. When the deck draws itself, buy Provinces.',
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

// STRATEGY 1: mode choice. Engine = a trasher + a draw card + a village (or a Laboratory), or Laboratory + Market/Festival.
// Anything else: Big Money + one support card. kingdomNames: array of the 10 kingdom card names.
const TRASHERS = ['Chapel', 'Sentry', 'Moneylender', 'Remodel'];
const DRAWS = ['Laboratory', 'Smithy', 'Council Room', 'Library'];
const VILLAGES = ['Village', 'Festival'];
const ENGINE_ON = false; // v1.0.10: engine mode off (sim: BM+support beats it 62% and beats the Felipe bot 79% vs 69%)
function choosePlan(kingdomNames) {
  const k = new Set(kingdomNames || []);
  const has = list => list.filter(n => k.has(n));
  const trashers = has(TRASHERS), draws = has(DRAWS), villages = has(VILLAGES);
  const lab = k.has('Laboratory');
  const sentry = k.has('Sentry'); // Big Money: exactly 1 Sentry
  const strong = trashers.filter(n => n === 'Chapel' || n === 'Sentry'); // Remodel/Moneylender alone are too slow for an engine (v1.0.2)
  if (ENGINE_ON && !k.has('Witch') && draws.length && lab && (strong.length || villages.length)) // v1.0.6: no Laboratory = no engine (Chapel+Smithy+Village lost 2 live games: no money)
    return { engine: true, trashers, card: null, terminal: false, max: 0, support: null, counter: null, sentry: false };
  const main = PLANS.find(p => k.has(p.card));
  if (!main) return { ...BIG_MONEY, sentry };
  const sup = SUPPORTS[main.card];
  const sc = sup && sup[0].find(n => k.has(n));
  return { ...main, sentry, support: sc ? { card: sc, max: sup[1] } : null, counter: null };
}

// TUNE: numbers the simulator may adjust (sim/tune.js). Defaults = the hand-set values of v1.0.10.
const TUNE = {
  provMoney: 16,   // Big Money: buy Province at $8 only when deck treasure money >= this (else Gold)
  duchy6P: 4,      // at $6: Duchy instead of Gold when Provinces left <= this
  duchy5P: 5,      // at $5: Duchy when Provinces left <= this
  estateP: 2,      // at $2-$3: Estate when Provinces left <= this
  term2Size: 16,   // terminal plan card: second copy once the deck has this many cards
  nonTermDiv: 5,   // non-terminal plan card: one copy per this many cards
};

// STRATEGY 1b: buy lists that beat Big Money + support in the simulator (BACKLOG 31). The turn-1
// picker tries the ones whose `need` cards are all in the kingdom. menu = [card, max copies], first match.
// prov: money in the deck before buying Provinces; duchy/estate: buy them when Provinces left <= this;
// floor: money the deck keeps when trashing Coppers.
const LISTS = [
  { name: 'Engine-Lab', need: ['Chapel', 'Laboratory', 'Market'], prov: 16, duchy: 4, estate: 2, floor: 6,
    menu: [['Market', 1], ['Chapel', 1], ['Gold', 1], ['Laboratory', 2], ['Gold', 2], ['Market', 2], ['Laboratory', 5], ['Gold', 3], ['Market', 4], ['Silver', 4]] },
  { name: 'Engine-Lab (Sentry)', need: ['Sentry', 'Laboratory', 'Market'], prov: 17, duchy: 4, estate: 2, floor: 3,
    menu: [['Sentry', 1], ['Gold', 2], ['Market', 2], ['Laboratory', 1], ['Gold', 3], ['Market', 4], ['Silver', 4]] },
  { name: 'Money + Sentry + Market', need: ['Sentry', 'Market'], prov: 14, duchy: 4, estate: 2, floor: 3,
    menu: [['Sentry', 2], ['Gold', 2], ['Market', 3], ['Silver', 4]] },
  { name: 'Money + Council Room', need: ['Council Room'], prov: 17, duchy: 4, estate: 4, floor: 10,
    menu: [['Gold', 3], ['Council Room', 2], ['Silver', 5]] },
  { name: 'Money + Council Room (early)', need: ['Council Room'], prov: 17, duchy: 5, estate: 4, floor: 4,
    menu: [['Gold', 2], ['Council Room', 2], ['Gold', 3], ['Silver', 5]] },
];
const listPlan = L => ({ card: null, max: 0, terminal: false, support: null, list: L });
// Money the whole deck produces: treasures + $2 per Festival + $1 per Market.
const ownMoney = o => (o.Copper || 0) + 2 * (o.Silver || 0) + 3 * (o.Gold || 0) + 2 * (o.Festival || 0) + (o.Market || 0);
// What a trasher removes from `cards`: Curses, Estates (not late), Coppers while the deck keeps `floor` money.
function listJunk(cards, ctx, max) {
  const floor = ctx.plan.list.floor, late = ((ctx.supply || {}).Province ?? 8) <= 4, out = [];
  let money = ownMoney(ctx.own || {});
  for (const c of cards) if (out.length < max && (c === 'Curse' || (c === 'Estate' && !late))) out.push(c);
  for (const c of cards) if (out.length < max && c === 'Copper' && money - 1 >= floor) { out.push(c); money--; }
  return out;
}
// One buy following a list (section 4 overrides were already applied by pickOne).
function pickList(s, provinceOk, noProv) {
  const { plan, coins, supply } = s, L = plan.list, own = s.own || {}, P = supply.Province;
  const can = c => (supply[c] || 0) > 0 && CARDS[c].cost <= coins;
  const r = (card, why) => ({ card, why });
  if (coins >= 8 && can('Province') && (ownMoney(own) >= L.prov || P <= 4)) {
    if (provinceOk) return r('Province', '$8 buys a Province (6 points). Your deck is strong enough to start buying points.');
    if (can('Duchy')) return r('Duchy', noProv + ' Duchy is safe points.');
  }
  if (P <= L.duchy && can('Duchy')) return r('Duchy', 'The game ends soon: points beat money now.');
  for (const [c, max] of L.menu) if (can(c) && (own[c] || 0) < max)
    return r(c, `${L.name} list: you have ${own[c] || 0} of ${max} ${c}.`);
  if (P <= L.estate && can('Estate')) return r('Estate', 'Very late game: even 1 point can decide it.');
  return r(null, 'Nothing on the list is affordable: buying more would only weaken the deck.');
}

// STRATEGY 3 (Big Money): how many copies of X we want for this deck size.
function targetCopies(plan, deckTotal) {
  if (!plan.card) return 0;
  const t = plan.terminal ? (deckTotal >= TUNE.term2Size ? 2 : 1) : Math.max(1, Math.floor(deckTotal / TUNE.nonTermDiv));
  return Math.min(t, plan.max);
}

// STRATEGY 2 (Engine): terminals (Chapel does not count) and villages in `own` ({ card: copies }).
function engineCounts(own) {
  const n = c => own[c] || 0;
  const villages = n('Village') + n('Festival');
  const terms = Object.keys(own).reduce((v, c) => v + (!TRASHERS.includes(c) && isTerminal(c) ? own[c] : 0), 0);
  return { n, villages, terms };
}

// STRATEGY 2c: "the deck turns": hand reach covers the deck (slack grows with each Province) and money >= 8.
function engineTurns(s) {
  const { n, villages } = engineCounts(s.own || {});
  const draws = n('Smithy') + n('Council Room') + n('Library') + n('Witch');
  const reach = 5 + n('Laboratory') + 2 * Math.min(draws, villages + 1);
  const money = s.deck.money + 2 * n('Festival') + n('Market');
  return reach >= s.deck.total - (2 + 2 * n('Province')) && money >= 8;
}

// STRATEGY 2b: one buy in Engine mode (endgame rules already handled by the caller).
function pickEngine(s, provinceOk, noProv) {
  const { plan, coins, deck, supply } = s;
  const own = s.own || {};
  const { n, villages, terms } = engineCounts(own);
  const P = supply.Province;
  const left = c => (supply[c] || 0) > 0;
  const can = c => left(c) && CARDS[c].cost <= coins;
  const inK = c => c in supply;
  const r = (card, why) => ({ card, why });
  const gira = engineTurns(s);
  const plusBuy = n('Market') + n('Festival') + n('Council Room') > 0;
  const canTerm = terms === 0 || terms < villages;
  const termBuy = (plusBuy ? ['Smithy', 'Council Room', 'Library'] : ['Council Room', 'Smithy', 'Library']).filter(inK);
  const needVillage = terms >= villages && villages < 5 && termBuy.length > 0;
  const early = deck.total <= 16;
  const moneyNow = deck.money + 2 * n('Festival') + n('Market');

  // Green: when the deck turns (or the game is ending).
  if (coins >= 8 && left('Province') && (gira || P <= 4)) {
    if (provinceOk) return r('Province', gira ? 'Your deck turns (it draws most of itself every turn): buy Provinces now.'
      : 'Only 4 or fewer Provinces left: points now.');
    if (left('Duchy')) return r('Duchy', noProv + ' Duchy is safe points.');
  }
  // v1.0.5: no Duchy while the whole deck holds less than $8 (unless the game is nearly over, P <= 2).
  if (coins >= 5 && coins <= 7 && left('Duchy') && ((gira && P <= 5) || P <= 4) && (moneyNow >= 8 || P <= 2))
    return r('Duchy', 'The deck turns and the game is closing: a Duchy (3 points) now.');

  // Witch war (rule 2b): with Witch in the kingdom and no Chapel, the first Witch comes before any cantrip.
  if (inK('Witch') && !inK('Chapel') && can('Witch') && (supply.Curse || 0) >= 3 && n('Witch') < (villages >= 1 ? 2 : 1))
    return r('Witch', 'Witch: every play gives the opponent a Curse and draws 2. Win the Curse war first, before Markets and Festivals.');

  // Trashing early (rule 2a).
  if (inK('Chapel') && !n('Chapel') && early && left('Chapel') && coins >= 2 && (coins <= 4 || !(inK('Laboratory') || inK('Sentry'))))
    return r('Chapel', 'Chapel: trash Estates and Coppers forever. A small deck brings your good cards back every turn. One is enough.');
  if (inK('Sentry') && can('Sentry') && n('Sentry') < (inK('Chapel') ? 1 : 2) && deck.total <= 20)
    return r('Sentry', 'Sentry: draws a card, keeps your action, and throws out weak cards (trash or discard).');
  if (!inK('Chapel') && early) {
    if (!n('Smithy') && !n('Witch') && !n('Laboratory') && !n('Council Room') && !n('Library')) { /* main draw card first */ }
    else if (inK('Moneylender') && can('Moneylender') && !n('Moneylender'))
      return r('Moneylender', 'Moneylender: trashes a Copper for +$3 this turn. A slow but steady way to thin the deck.');
    else if (inK('Remodel') && can('Remodel') && !n('Remodel'))
      return r('Remodel', 'Remodel: turns Estates (and later Gold) into better cards. A slow trasher, one is enough.');
  }

  // Rule 2d (v1.0.4): the deck already draws itself but has little money: money first, no more Village/Smithy.
  const reachNow = 5 + n('Laboratory') + 2 * Math.min(n('Smithy') + n('Council Room') + n('Library') + n('Witch'), villages + 1);
  const drawCards = n('Smithy') + n('Council Room') + n('Library') + n('Witch');
  const enoughEngine = reachNow >= deck.total || (drawCards + n('Laboratory') >= 2 && villages >= 2) || n('Laboratory') >= 3;
  if (enoughEngine && moneyNow < (plusBuy ? 11 : 8)) {
    if (coins >= 6 && left('Gold')) return r('Gold', `Your deck already draws itself (every card, every turn) but has only $${moneyNow} of money: Gold, not more Villages or Smithies.`);
    if (coins >= 5 && inK('Market') && left('Market')) return r('Market', `Your deck already draws itself but has only $${moneyNow} of money: Market adds $1 and a buy, not more Villages or Smithies.`);
    if (coins >= 3 && left('Silver')) return r('Silver', `Your deck already draws itself but has only $${moneyNow} of money: money now, no more Villages or Smithies.`);
  }

  // Cantrips and villages.
  if (terms > villages && needVillage && can('Festival'))
    return r('Festival', 'You have more terminals than villages: Festival gives 2 actions, +$2 and a buy.');
  const realDraws = n('Laboratory') + n('Smithy') + n('Council Room') + n('Library') + n('Witch');
  const drawWanted = termBuy.some(left) || left('Witch');
  const marketOk = realDraws > 0 || n('Market') < 1 || !drawWanted; // never stack Markets before a real draw card
  if (can('Laboratory') || (can('Market') && marketOk)) {
    const market = inK('Market') && can('Market') && marketOk
      && (!inK('Laboratory') || !can('Laboratory') || (!plusBuy && n('Laboratory') >= 1) || n('Market') < Math.ceil(n('Laboratory') / 2));
    if (market) return r('Market', plusBuy ? 'Market replaces itself and adds $1: it never hurts the engine.'
      : 'You have no extra buy yet: Market gives +$1, +1 card, +1 action and +1 buy.');
    if (can('Laboratory')) return r('Laboratory', 'Laboratory draws 2 cards and keeps your action: the best engine card.');
  }
  if (canTerm) {
    const t = termBuy.find(c => can(c) && (c !== 'Library' || !n('Library')));
    if (t) return r(t, `Terminal draw card (you have ${terms} terminal${terms === 1 ? '' : 's'} and ${villages} village${villages === 1 ? '' : 's'}). `
      + 'The rule: a new terminal only with 0 terminals, or when you have more villages than terminals.');
  }
  if (needVillage) {
    const v = can('Festival') ? 'Festival' : can('Village') ? 'Village' : null;
    if (v) return r(v, `You have ${terms} terminal${terms === 1 ? '' : 's'} and ${villages} village${villages === 1 ? '' : 's'}: `
      + 'buy a village before another terminal, or they collide in your hand.');
  }
  if (inK('Cellar') && can('Cellar') && coins <= 4 && n('Cellar') < (inK('Chapel') ? 1 : 2) && (n('Laboratory') + villages + terms) >= 1)
    return r('Cellar', 'Cellar: discard Estates and Coppers from your hand and draw new cards. Good filter for a growing engine.');

  // Money and late points.
  if (coins >= 2 && P <= 2 && left('Estate')) return r('Estate', 'Very late game: even 1 point can decide it.');
  if (coins >= 8 && left('Gold')) return r('Gold', 'Your deck does not turn yet: Gold keeps your hands rich.');
  if (coins >= 6 && left('Gold')) return r('Gold', 'Gold: the best money; nothing in your engine list is missing.');
  if (coins >= 3 && left('Silver')) return r('Silver', 'Silver: cheap money. Better than nothing.');
  return r(null, 'Buy nothing: Copper or an early Estate would only make your deck weaker.');
}

// One buy. s = { plan, coins, deck: { total, money, x }, own: { card: copies }, supply: { name: count }, emptyPiles, myVP, oppVP }
// Returns { card, why } (card null = buy nothing). `why` is a plain-language reason for learning.
function pickOne(s) {
  const { plan, coins, deck, supply, myVP, oppVP } = s;
  const P = supply.Province;
  const left = n => (supply[n] || 0) > 0;
  const vp = n => CARDS[n].vp;
  const r = (card, why) => ({ card, why });

  // STRATEGY 4 "win now": last Province, or a card that empties a 3rd pile, if it leaves us ahead.
  if (P === 1 && coins >= 8 && myVP + 6 > oppVP)
    return r('Province', 'Last Province: buying it ends the game and you are ahead, so you win.');
  if (s.emptyPiles === 2) {
    const enders = Object.keys(supply).filter(n => supply[n] === 1 && CARDS[n] && CARDS[n].cost <= coins
      && n !== 'Curse' && n !== 'Copper' && myVP + (vp(n) || 0) > oppVP);
    if (enders.length) return r(enders.sort((a, b) => (vp(b) || 0) - (vp(a) || 0) || CARDS[b].cost - CARDS[a].cost)[0],
      'Two piles are already empty. Emptying a third ends the game right now, and you would be ahead.');
  }
  // STRATEGY 4 Penultimate Province Rule (only when ahead), and never the last Province when it leaves us behind or tied.
  const ppr = P === 2 && myVP > oppVP && myVP + 3 > oppVP + 6;
  const lastLoses = P === 1 && myVP + 6 <= oppVP;
  const provinceOk = !ppr && !lastLoses;
  const noProv = ppr
    ? 'Not the Province: after it only 1 is left, and the opponent could take it and win.'
    : 'Not the Province: it is the last one, and the game would end with you not ahead.';
  // STRATEGY 4: P <= 2 and behind -> most VP affordable.
  if (P <= 2 && myVP < oppVP) {
    const late = 'The game is almost over and you are behind: take the most points you can afford.';
    if (coins >= 8 && provinceOk && left('Province')) return r('Province', late);
    if (coins >= 5 && left('Duchy')) return r('Duchy', (coins >= 8 ? noProv + ' ' : '') + late);
    if (coins >= 2 && left('Estate')) return r('Estate', late + ' Even 1 point can decide it.');
    return r(null, 'Nothing affordable gives points.');
  }
  if (plan.engine) return pickEngine(s, provinceOk, noProv);
  if (plan.list) return pickList(s, provinceOk, noProv);

  // STRATEGY 3 Big Money + support.
  if (coins >= 8) {
    if (deck.money >= TUNE.provMoney && provinceOk && left('Province'))
      return r('Province', '$8 buys a Province (6 points), the main way to win. Your deck has enough money to keep doing it.');
    if (!provinceOk && left('Duchy')) return r('Duchy', noProv + ' Duchy is safe points.');
    if (left('Gold')) return r('Gold', `Your deck has only $${deck.money} of money in total. Gold first, so you keep hitting $8 later; points too early clog your deck.`);
  }
  if (coins >= 6) return P <= TUNE.duchy6P && left('Duchy')
    ? r('Duchy', 'Only 4 or fewer Provinces left: the game ends soon, so points beat money now.')
    : r(left('Gold') ? 'Gold' : null, 'Gold is the best money card ($3). It is what gets you to $8.');
  if (coins >= 5 && P <= TUNE.duchy5P && left('Duchy'))
    return r('Duchy', 'Late game (5 or fewer Provinces left): a Duchy (3 points) is worth more than more money now.');
  // One Sentry (after the first Witch in a Witch plan).
  if (plan.sentry && !s.mySentry && coins >= 5 && left('Sentry')
      && (plan.card !== 'Witch' || deck.x >= 1 || !left('Witch')))
    return r('Sentry', 'Sentry: draws a card, keeps your action, and throws out your weak cards so your money comes up more often. One is enough.');
  if (plan.card && left(plan.card) && CARDS[plan.card].cost <= coins && deck.x < targetCopies(plan, deck.total)) {
    const t = targetCopies(plan, deck.total);
    return r(plan.card, `Your plan card. You want ${t} now (you have ${deck.x}). `
      + (plan.terminal ? 'More would collide: two of them in one hand and only one can be played.'
        : 'It replaces itself when played, so extra copies do not get in the way.'));
  }
  const sp = plan.support;
  if (sp && left(sp.card) && CARDS[sp.card].cost <= coins && (deck.y || 0) < sp.max
      && deck.x >= targetCopies(plan, deck.total))
    return r(sp.card, `Support card (you have ${deck.y || 0} of ${sp.max}). You already have enough ${plan.card}. `
      + (SUPPORT_WHY[sp.card] || ''));
  const full = plan.card && coins >= CARDS[plan.card].cost ? ` You already have enough ${plan.card}.` : '';
  if (coins >= 3) return P <= TUNE.estateP && left('Estate')
    ? r('Estate', 'Very late game: even 1 point can decide it.')
    : r(left('Silver') ? 'Silver' : null, 'Silver: cheap money that raises every future hand.' + full);
  if (coins >= 2 && P <= TUNE.estateP && left('Estate')) return r('Estate', 'Very late game: even 1 point can decide it.');
  return r(null, 'Buy nothing: Copper or an early Estate would only make your deck weaker.'); // never Copper or Curse
}

// state = { plan, coins, buys, deck: { total, money, x }, own, supply: { name: count }, emptyPiles, myVP, oppVP }
// Returns [{ card, why }] for this turn; a last entry with card null explains why we stop buying.
function explainBuy(state) {
  const s = { ...state, deck: { ...state.deck }, own: { ...state.own }, supply: { ...state.supply } };
  s.plan = state.plan || BIG_MONEY;
  s.emptyPiles = s.emptyPiles || 0;
  const out = [];
  for (let i = 0; i < (s.buys || 1); i++) {
    let pick;
    try { pick = pickOne(s); } catch (e) { pick = { card: null, why: 'Advice error: ' + e.message }; }
    // Safety net: with $3+ and Silver in the shop, never say "buy nothing" on the first buy.
    if (!pick.card && !out.length && !s.plan.list && s.coins >= 3 && (s.supply.Silver || 0) > 0)
      pick = { card: 'Silver', why: 'Safety fallback: Silver is better than buying nothing.' };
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
    if (card === 'Sentry') s.mySentry = (s.mySentry || 0) + 1;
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

// STRATEGY 10: weaker levels. On some of my turns, take the 3rd/4th best buy instead of the best one.
// Fixed by the turn number, so the advice never flickers.
const LEVELS = { strong: { every: 0, ranks: [] }, medium: { every: 7, ranks: [2] }, weak: { every: 4, ranks: [2, 3] } };

// Returns null (play at full strength) or { card (null = nothing), best, rank }.
function weakBuy(state, level, turn) {
  const L = LEVELS[level];
  if (!L || !L.every || !(turn > 0) || turn % L.every !== 0) return null;
  const best = explainBuy(state)[0].card;
  if (best === 'Province' && state.supply.Province <= 1) return null; // never skip the game-winning buy
  const ok = c => (state.supply[c] || 0) > 0 && CARDS[c].cost <= state.coins;
  const kingdom = Object.keys(state.supply).filter(c => !BASIC_PILES.includes(c) && CARDS[c] && CARDS[c].cost >= 3)
    .sort((a, b) => CARDS[b].cost - CARDS[a].cost);
  const ranked = [best];
  for (const c of ['Province', 'Gold', state.supply.Province <= 5 ? 'Duchy' : null, 'Silver', ...kingdom])
    if (c && ok(c) && !ranked.includes(c)) ranked.push(c);
  if (!ranked.includes(null)) ranked.push(null);
  const want = L.ranks[(turn / L.every) % L.ranks.length];
  const i = Math.min(want, ranked.length - 1);
  return i > 0 ? { card: ranked[i], best, rank: i + 1 } : null;
}
const BASIC_PILES = ['Copper', 'Silver', 'Gold', 'Estate', 'Duchy', 'Province', 'Curse'];

// STRATEGY 4: play order. hand = array of card names (duplicates allowed).
const isAction = n => !!CARDS[n] && CARDS[n].types.includes('Action');
const isTerminal = n => isAction(n) && CARDS[n].actions === 0;
const NONTERM_ORDER = ['Laboratory', 'Market', 'Sentry', 'Poacher', 'Merchant', 'Harbinger', 'Festival', 'Village', 'Cellar'];
const TR_TARGETS = ['Witch', 'Laboratory', 'Council Room', 'Smithy', 'Market', 'Festival', 'Militia', 'Bandit',
  'Sentry', 'Poacher', 'Merchant', 'Village', 'Harbinger', 'Moneylender'];
const TERM_DRAW = ['Smithy', 'Council Room', 'Moat', 'Library'];
const TERM_BEST = ['Witch', 'Militia', 'Smithy', 'Library', 'Council Room', 'Bandit', 'Moneylender'];

// Returns { card, target? } (target = card for Throne Room) or null = play nothing.
function recommendPlay(hand, actionsLeft, plan, ctx) {
  hand = hand || [];
  if (!(actionsLeft >= 1)) return null;
  const has = n => hand.includes(n);
  const rank = (list, n) => { const i = list.indexOf(n); return i < 0 ? 99 : i; };
  // v1.0.4: no useless plays. Chapel/Cellar need a target; draw-only cards need cards left to draw.
  const noDraw = ctx && ctx.drawable !== undefined && ctx.drawable <= 0;
  const without = c => { const r = hand.slice(); r.splice(r.indexOf(c), 1); return r; };
  const useless = c => {
    if (c === 'Chapel') return !!ctx && chapelTrash(without(c), ctx).length === 0;
    if (c === 'Cellar') return noDraw || cellarDiscard(without(c), actionsLeft).length === 0;
    if (c === 'Smithy' || c === 'Library' || c === 'Laboratory' || c === 'Sentry') return noDraw;
    return false;
  };
  // 1. Throne Room target (never a useless one), picked before the non-terminals: a lone Laboratory or
  // Market must still be in hand to be doubled.
  const others = hand.filter(n => isAction(n) && n !== 'Throne Room' && !useless(n)
    && !(n === 'Moneylender' && !has('Copper')));
  const target = has('Throne Room') && others.length
    ? others.slice().sort((a, b) => rank(TR_TARGETS, a) - rank(TR_TARGETS, b))[0] : null;
  // 2. non-terminals, except the one kept for Throne Room
  const nt = NONTERM_ORDER.filter(n => hand.filter(x => x === n).length > (n === target ? 1 : 0) && !useless(n));
  if (nt.length) return { card: nt[0], why: `${nt[0]} gives back the action it uses, so play it first: you can still play another action after it.` };
  if (target)
    return { card: 'Throne Room', target, why: `Throne Room plays ${target} twice: double its effect for one action.` };
  // 2b. Engine mode: a trasher first, while there is junk to throw away
  if (plan && (plan.engine || plan.list) && has('Chapel') && !useless('Chapel'))
    return { card: 'Chapel', why: 'Chapel first: trash junk (Curses, Estates, Coppers) so the engine gets thinner every turn.' };
  // 3. terminals
  let terms = hand.filter(n => isTerminal(n) && n !== 'Throne Room' && !useless(n));
  if (!has('Copper')) terms = terms.filter(n => n !== 'Moneylender');
  if (ctx && terms.includes('Remodel')) { // a Remodel with no worthwhile trade stays in hand
    const rest = hand.slice(); rest.splice(rest.indexOf('Remodel'), 1);
    if (!remodelPlan(rest, ctx, 'Remodel')) terms = terms.filter(n => n !== 'Remodel');
  }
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

// STRATEGY 2a: least treasure money the deck keeps when trashing Coppers ($3, or $4 with no Silver/Gold/Market/Festival).
function minMoney(ctx) {
  const o = (ctx && ctx.own) || {};
  return (o.Silver || o.Gold || o.Market || o.Festival) ? 3 : 4;
}

// Cards the Chapel trashes from `h` (hand without the Chapel). Copper: one by one, and the deck keeps $5+ (v1.0.4).
function chapelTrash(h, ctx) {
  if (ctx && ctx.plan && ctx.plan.list) return listJunk(h, ctx, 4);
  ctx = ctx || {};
  const supply = ctx.supply || {}, deck = ctx.deck || { total: 10, money: 7, x: 0 }, own = ctx.own || {};
  const late = (supply.Province ?? 8) <= 4;
  const count = n => h.filter(x => x === n).length;
  const tr = [];
  for (const n of ['Curse', ...(late ? [] : ['Estate'])]) for (let i = 0; i < count(n) && tr.length < 4; i++) tr.push(n);
  const thr = Math.max(minMoney(ctx), 5);
  let money = deck.money + 2 * (own.Festival || 0) + (own.Market || 0);
  for (let i = 0; i < count('Copper') && tr.length < 4 && money - 1 >= thr; i++) { tr.push('Copper'); money--; }
  return tr;
}

// Cards the Cellar discards from `h` (hand without the Cellar); actionsAfter = actions left after playing it.
function cellarDiscard(h, actionsAfter) {
  const disc = h.filter(n => n === 'Curse' || (!!CARDS[n] && !isAction(n) && !CARDS[n].types.includes('Treasure')));
  const terms = h.filter(isTerminal).sort((a, b) => TERM_BEST.indexOf(a) - TERM_BEST.indexOf(b));
  disc.push(...terms.slice(Math.max(0, actionsAfter)));
  return disc;
}

// STRATEGY 6 Remodel: the only worthwhile trades, or null (= do not play it). h = hand without the played Remodel.
function remodelPlan(h, ctx, played) {
  ctx = ctx || {};
  const plan = ctx.plan || BIG_MONEY, supply = ctx.supply || {}, deck = ctx.deck || { total: 10, money: 7, x: 0 };
  const own = ctx.own || {};
  const cnt = n => h.filter(x => x === n).length;
  const left = n => (supply[n] || 0) > 0;
  const late = (supply.Province ?? 8) <= 4;
  const mid = (supply.Province ?? 8) <= 5;
  const go = (from, to, why) => ({ from, to, why, text: `Remodel ${/^[AEIOU]/.test(from) ? 'an' : 'a'} ${from} into ${/^[AEIOU]/.test(to) ? 'an' : 'a'} ${to}${why ? ' ' + why : ''}.` });
  // closing a pile for the win: Copper is allowed only to take the last Estate/Curse while ahead
  if (cnt('Copper') && (ctx.emptyPiles || 0) === 2) {
    const last = ['Estate', 'Curse'].find(n => supply[n] === 1 && (CARDS[n].vp ?? 0) + (ctx.myVP || 0) > (ctx.oppVP || 0));
    if (last) return go('Copper', last, '(it empties the 3rd pile and you are ahead: the game ends and you win)');
  }
  if (cnt('Curse')) {
    const to = late && left('Estate') ? 'Estate' : left('Moat') ? 'Moat' : left('Estate') ? 'Estate' : null;
    if (to) return go('Curse', to, '(removes -1 point)');
  }
  if (cnt('Gold') && left('Province') && mid) return go('Gold', 'Province', '(+6 points)');
  if (cnt('Silver') && left('Duchy') && late) return go('Silver', 'Duchy', '(+3 points)');
  if (!late && cnt('Estate')) {
    const want = plan.card && left(plan.card) && CARDS[plan.card].cost <= 4 && deck.x < targetCopies(plan, deck.total) ? plan.card
      : plan.engine && !own.Smithy && left('Smithy') && !(own.Witch) ? 'Smithy' : null;
    const to = want || (left('Silver') ? 'Silver' : null);
    if (to) return go('Estate', to, '(a dead card becomes a useful one)');
  }
  if (!late && cnt('Silver')) {
    const five = ['Witch', 'Laboratory', 'Market', 'Festival'].filter(n => left(n) && (n !== 'Witch' || (own.Witch || 0) < 2));
    const to = plan.card && left(plan.card) && CARDS[plan.card].cost === 5 && deck.x < targetCopies(plan, deck.total) ? plan.card : five[0];
    if (to) return go('Silver', to, '(a $5 card for a $3 one)');
  }
  return null;
}

// STRATEGY 6 "Choice cards". card = the card being played; hand = current hand (may still contain it).
// ctx = { plan, deck: { total, money, x }, supply, emptyPiles, actions } (actions = left before playing).
// decideChoice returns DATA (so the simulator can execute it) or null when the card asks no choice:
//   Chapel {trash:[names], keepRest} | Cellar {discard:[names]} | Remodel {from,to,why} or {skip:true}
//   Mine {from,to} or {none:true} | Workshop {gain,estate} (gain null = Silver pile empty) | Artisan {gain,back}
//   Poacher {n, examples:[names]} | Sentry {trash:[names], discardVictory:true} | Harbinger {prefer:[names]}
//   Vassal {playAction:true} | Library {keepActions:bool}
function decideChoice(card, hand, ctx) {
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
  const actionsAfter = (ctx.actions ?? 1) - 1 + (CARDS[card] ? CARDS[card].actions : 0);
  const rank = (lst, n) => { const i = lst.indexOf(n); return i < 0 ? 99 : i; };

  switch (card) {
    case 'Chapel': {
      const tr = chapelTrash(h, ctx);
      return { trash: tr, keepRest: tr.length > 0 && h.some(n => !tr.includes(n)) };
    }
    case 'Cellar':
      return { discard: cellarDiscard(h, actionsAfter) };
    case 'Remodel': {
      const rp = remodelPlan(h, ctx, card);
      return rp ? { from: rp.from, to: rp.to, why: rp.why || '' } : { skip: true };
    }
    case 'Mine':
      if (count('Silver') && left('Gold')) return { from: 'Silver', to: 'Gold' };
      if (count('Copper') && left('Silver')) return { from: 'Copper', to: 'Silver' };
      return { none: true };
    case 'Workshop':
      if (P <= 3 && left('Estate')) return { gain: 'Estate', estate: true };
      return { gain: planWanted(4) ? plan.card : left('Silver') ? 'Silver' : null, estate: false };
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
      return { gain: g, back };
    }
    case 'Poacher': {
      const n = ctx.emptyPiles || 0;
      return { n, examples: n && h.length >= n ? recommendDiscards(h, n) : [] };
    }
    case 'Sentry':
      return { trash: ['Curse', ...(late ? [] : ['Estate']), ...((plan.list ? ownMoney(ctx.own || {}) - 1 >= plan.list.floor
        : deck.money - 1 >= Math.max(minMoney(ctx), 5)) ? ['Copper'] : [])], discardVictory: true };
    case 'Harbinger':
      return { prefer: ['Gold', ...(plan.card ? [plan.card] : []), 'Silver'] };
    case 'Vassal':
      return { playAction: true };
    case 'Library':
      return { keepActions: actionsAfter >= 1 };
    default:
      return null;
  }
}

// Text for the panel. Returns { text } or null when the card asks no choice.
function recommendChoice(card, hand, ctx) {
  const d = decideChoice(card, hand, ctx);
  if (!d) return null;
  ctx = ctx || {};
  const plan = ctx.plan || BIG_MONEY, supply = ctx.supply || {};
  const P = supply.Province ?? 8;
  const late = P <= 4;
  const list = a => a.join(', ');
  const t = text => ({ text });
  switch (card) {
    case 'Chapel':
      return t(d.trash.length ? `Trash: ${list(d.trash)}.` + (d.keepRest ? ` Keep the rest.` : '')
        : 'Trash nothing: no junk worth removing now.');
    case 'Cellar':
      return t(d.discard.length ? `Discard: ${list(d.discard)}, then draw that many.` : 'Discard nothing: every card is useful.');
    case 'Remodel': {
      if (d.skip) return t('Do NOT play Remodel now: nothing worth remodeling (never Copper, never a Province).');
      const an = n => /^[AEIOU]/.test(n) ? 'an' : 'a';
      return t(`Remodel ${an(d.from)} ${d.from} into ${an(d.to)} ${d.to}${d.why ? ' ' + d.why : ''}.`);
    }
    case 'Mine':
      if (d.none) return t('No Copper or Silver in hand: Mine does nothing now.');
      return t(`Mine a ${d.from} into a ${d.to} (goes to your hand: +$1 this turn).`);
    case 'Workshop':
      if (d.estate) return t('Gain an Estate: the game ends soon, points count now.');
      return t(d.gain && d.gain === plan.card ? `Gain a ${plan.card} (your plan card).` : d.gain ? 'Gain a Silver.' : 'Gain nothing useful: Silver pile is empty.');
    case 'Artisan':
      return t(`Gain a ${d.gain} to your hand. Put back on your deck: ${d.back} (you draw it next turn).`);
    case 'Poacher':
      if (!d.n) return t('No empty supply piles: nothing to discard.');
      return t(`After drawing, discard ${d.n}: the weakest cards (Curses and Victory cards first)`
        + (d.examples.length ? `, e.g. ${list(d.examples)}.` : '.'));
    case 'Sentry':
      return t(`Top 2 cards: trash Curses${late ? '' : ', Estates'}${d.trash.includes('Copper') ? ', Coppers' : ''}; discard other Victory cards; put back the rest, best on top.`);
    case 'Harbinger':
      return t(`From your discard pile put on top: Gold, else ${plan.card ? plan.card + ', else ' : ''}Silver. Skip if only junk there.`);
    case 'Vassal':
      return t('If it discards an Action card, play it.');
    case 'Library':
      return t(d.keepActions ? 'Keep Actions you draw (you still have an action to play them).'
        : 'Set aside every Action card you draw: you have no action left to play them.');
    default:
      return null;
  }
}

// ---------- turn-1 plan picker (light simulator, no DOM; STRATEGY 1b) ----------
// Plays the candidate lists against Big Money + support with the same strategy functions the panel uses.
// Only knows the cards those two can buy (Witch, Militia, Bandit, Library... and the list cards).
function simRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// plans = [first player, second player]. Returns the winner's seat, or -1 for a tie.
function simGame(seed, kingdom, plans) {
  const rnd = simRng(seed);
  const supply = { Copper: 46, Silver: 40, Gold: 30, Estate: 8, Duchy: 8, Province: 8, Curse: 10 };
  for (const k of kingdom) supply[k] = k === 'Gardens' ? 8 : 10;
  let empty = 0;
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  const refill = p => { if (!p.deck.length && p.discard.length) { p.deck = shuffle(p.discard); p.discard = []; } return p.deck.length > 0; };
  const draw = (p, n) => { for (let i = 0; i < n && refill(p); i++) p.hand.push(p.deck.pop()); };
  const size = p => p.deck.length + p.hand.length + p.discard.length + p.inPlay.length;
  const vp = p => { const o = p.own; return (o.Estate || 0) + 3 * (o.Duchy || 0) + 6 * (o.Province || 0) - (o.Curse || 0); };
  const out = (z, n) => { z.splice(z.indexOf(n), 1); };
  const gain = (p, c) => {
    if (!(supply[c] > 0)) return;
    if (--supply[c] === 0) empty++;
    p.own[c] = (p.own[c] || 0) + 1;
    p.discard.push(c);
  };
  const players = plans.map(plan => {
    const p = { plan, deck: [], hand: [], discard: [], inPlay: [], own: { Copper: 7, Estate: 3 }, turns: 0 };
    for (let i = 0; i < 10; i++) p.deck.push(i < 7 ? 'Copper' : 'Estate');
    shuffle(p.deck);
    draw(p, 5);
    return p;
  });
  const ctx = (p, q, coins, actions) => {
    const o = p.own, plan = p.plan;
    return { plan, coins, buys: 1, actions, own: o, supply, emptyPiles: empty, myVP: vp(p), oppVP: vp(q), mySentry: o.Sentry || 0,
      drawable: p.deck.length + p.discard.length,
      deck: { total: size(p), money: (o.Copper || 0) + 2 * (o.Silver || 0) + 3 * (o.Gold || 0),
        x: plan.card ? o[plan.card] || 0 : 0, y: plan.support ? o[plan.support.card] || 0 : 0 } };
  };
  const trash = (p, zone, n) => { out(zone, n); p.own[n]--; };

  function play(p, q, card, t) {
    const c = CARDS[card];
    out(p.hand, card); p.inPlay.push(card);
    t.actions += c.actions - 1; t.buys += c.buys; t.coins += c.coins;
    draw(p, c.cards);
    const choice = () => decideChoice(card, p.hand.slice(), ctx(p, q, 0, t.actions + 1));
    switch (card) {
      case 'Council Room': draw(q, 1); break;
      case 'Witch': gain(q, 'Curse'); break;
      case 'Militia': {
        const k = q.hand.length - 3;
        if (k > 0) for (const n of recommendDiscards(q.hand.slice(), k)) { out(q.hand, n); q.discard.push(n); }
        break;
      }
      case 'Chapel': for (const n of choice().trash) trash(p, p.hand, n); break;
      case 'Moneylender': if (p.hand.includes('Copper')) { trash(p, p.hand, 'Copper'); t.coins += 3; } break;
      case 'Sentry': {
        const top = [];
        for (let i = 0; i < 2 && refill(p); i++) top.push(p.deck.pop());
        const d = choice(), keep = [];
        for (const n of top) {
          if (d.trash.includes(n)) p.own[n]--;
          else if (CARDS[n].vp > 0 && !isAction(n)) p.discard.push(n);
          else keep.push(n);
        }
        keep.sort((a, b) => CARDS[a].cost - CARDS[b].cost); // best ends on top
        p.deck.push(...keep);
        break;
      }
      case 'Bandit': {
        gain(p, 'Gold');
        const top = [];
        for (let i = 0; i < 2 && refill(q); i++) top.push(q.deck.pop());
        const t2 = top.filter(n => n === 'Silver' || n === 'Gold').sort((a, b) => CARDS[a].cost - CARDS[b].cost)[0];
        if (t2) trash(q, top, t2);
        q.discard.push(...top);
        break;
      }
      case 'Library': {
        const keepActions = choice().keepActions, aside = [];
        while (p.hand.length < 7 && refill(p)) {
          const n = p.deck.pop();
          (!keepActions && isAction(n) ? aside : p.hand).push(n);
        }
        p.discard.push(...aside);
        break;
      }
    }
  }

  let cur = 0;
  for (let turn = 0; turn < 100 && supply.Province > 0 && empty < 3; turn++, cur ^= 1) {
    const p = players[cur], q = players[cur ^ 1];
    const t = { actions: 1, buys: 1, coins: 0 };
    while (t.actions > 0 && p.hand.some(isAction)) {
      const r = recommendPlay(p.hand.slice(), t.actions, p.plan, ctx(p, q, t.coins, t.actions));
      if (!r) break;
      play(p, q, r.card, t);
    }
    for (const n of p.hand) if (CARDS[n].types.includes('Treasure')) t.coins += CARDS[n].coins;
    while (t.buys > 0) {
      const card = explainBuy(ctx(p, q, t.coins, 0))[0].card;
      if (!card || !(supply[card] > 0) || CARDS[card].cost > t.coins) break;
      t.coins -= CARDS[card].cost; t.buys--;
      gain(p, card);
    }
    p.discard.push(...p.hand, ...p.inPlay);
    p.hand = []; p.inPlay = [];
    draw(p, 5);
    p.turns++;
  }
  const total = p => vp(p) + (p.own.Gardens || 0) * Math.floor(size(p) / 10);
  const [a, b] = players;
  const va = total(a), vb = total(b);
  if (va !== vb) return va > vb ? 0 : 1;
  return a.turns === b.turns ? -1 : a.turns < b.turns ? 0 : 1; // tie: fewer turns wins
}

// Generator (yields after every game, so the caller can pause). Returns
// { plan, name, rate, vs, games, tried: [[name, screening rate]] }.
const PICK_GAMES = 150;     // per candidate (about +-8 points of noise)
const PICK_EARLY = 60;      // a list below 40% after this many games is dropped
const PICK_MIN = 0.53;      // a list must beat Big Money + support by this much on fresh games
function* pickPlan(kingdom, games = PICK_GAMES) {
  const base = choosePlan(kingdom);
  function* rate(plan, foe, seed, early) {
    let s = 0;
    for (let i = 0; i < games; i++) {
      const swap = i % 2; // same shuffles, seats swapped
      const w = simGame(seed + (i >> 1), kingdom, swap ? [foe, plan] : [plan, foe]);
      s += w === -1 ? 0.5 : w === swap ? 1 : 0;
      yield;
      if (early && i + 1 === PICK_EARLY && s / PICK_EARLY < 0.4) return s / PICK_EARLY;
    }
    return s / games;
  }
  const tried = [];
  let best = null;
  for (const L of LISTS) {
    if (!L.need.every(n => kingdom.includes(n))) continue;
    const r = yield* rate(listPlan(L), base, 1000, true);
    tried.push([L.name, r]);
    if (!best || r > best.r) best = { L, r };
  }
  if (best && best.r >= PICK_MIN) { // score the winner again on new shuffles (the best of several is flattered)
    const r = yield* rate(listPlan(best.L), base, 500000, false);
    if (r >= PICK_MIN) return { plan: listPlan(best.L), name: best.L.name, rate: r, vs: 'BM+Support', tried };
  }
  const r = yield* rate(base, BIG_MONEY, 900000, false);
  return { plan: base, name: 'BM+Support', rate: r, vs: 'plain Big Money', tried };
}
function pickPlanSync(kingdom, games) {
  const job = pickPlan(kingdom, games);
  let n;
  do n = job.next(); while (!n.done);
  return n.value;
}

// ---------- rules engine (all 26 cards; also used by sim/ through sim/engine.js) ----------
const Engine = (() => {
function makeRng(seed) { // same generator as sim/rng.js
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = n => Math.floor(next() * n);
  const shuffle = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = int(i + 1);
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  };
  return { next, int, shuffle };
}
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
return { newGame, playTurn, buyPhase, endTurn, winnerOf, run, vpOf, vpOwn, sizeOf, draw, gain, totalCards, IMPLEMENTED, CARDS, makeRng };
})();

// ---------- simple players (rollout opponents and continuation) ----------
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

// The advisor as an engine player: calls the strategy functions of A (this file, or a frozen version in sim/).
// It sees only what a human sees: own deck, supply, VP. planOf(g): plan for the kingdom (else choosePlan).
function advisorPlayer(A, planOf) {
  let plan = null, throneTarget = null;
  const ownCounts = p => {
    const o = {};
    for (const z of [p.deck, p.hand, p.discard, p.inPlay]) for (const c of z) o[c] = (o[c] || 0) + 1;
    return o;
  };
  const total = o => Object.values(o).reduce((a, b) => a + b, 0);
  const ctxOf = (g, p, t, scan) => {
    if (!plan) plan = planOf ? planOf(g) : A.choosePlan(g.kingdom);
    const own = scan ? ownCounts(p) : p.own;
    const money = (own.Copper || 0) + 2 * (own.Silver || 0) + 3 * (own.Gold || 0);
    const deck = { total: p.deck.length + p.hand.length + p.discard.length + p.inPlay.length, money, x: plan.card ? (own[plan.card] || 0) : 0,
      y: plan.support ? (own[plan.support.card] || 0) : 0 };
    const opp = g.players.find(q => q !== p);
    return { plan, coins: t ? t.coins : 0, buys: t ? t.buys : 1, deck, own, supply: g.supply,
      emptyPiles: g.emptyPiles, myVP: scan ? Engine.vpOf(p) : Engine.vpOwn(p), oppVP: scan ? Engine.vpOf(opp) : Engine.vpOwn(opp),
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

// ---------- Monte Carlo rollout for the buy decision (STRATEGY 9) ----------
const ROLLOUT = { screen: 150, final: 1000, step: 50, lead: 0.02, z: 2.5, turns: 100, ms: 1800 };
const SELF = { choosePlan, recommendPlay, explainBuy, recommendDiscards, decideChoice };

// One possible world as seen by player `me`: own draw pile reshuffled (known top cards p.top stay on top);
// opponent hand + draw pile pooled and redealt. Pools are sorted first: no hidden order can leak in.
function sampleWorld(g, me, seed) {
  const c = { rng: Engine.makeRng(seed), seed: g.seed, supply: Object.assign({}, g.supply), kingdom: g.kingdom, trash: g.trash.slice(),
    turn: g.turn, cur: g.cur, log: { push() {} }, over: g.over, emptyPiles: g.emptyPiles, bots: [] };
  c.players = g.players.map(q => {
    const p = { id: q.id, deck: q.deck.slice(), hand: q.hand.slice(), discard: q.discard.slice(), inPlay: q.inPlay.slice(),
      turns: q.turns, own: Object.assign({}, q.own), rng: Engine.makeRng(seed * 31 + q.id + 1) };
    if (q.id === me) {
      const top = [];
      for (const n of q.top || []) { const k = p.deck.indexOf(n); if (k >= 0) top.push(p.deck.splice(k, 1)[0]); }
      p.deck = p.rng.shuffle(p.deck.sort()).concat(top.reverse());
    } else {
      const n = p.hand.length, pool = p.rng.shuffle(p.hand.concat(p.deck).sort());
      p.hand = pool.slice(0, n);
      p.deck = pool.slice(n);
    }
    return p;
  });
  return c;
}

// Plays one sampled world to the end, after `me` (buy phase, turn context t) takes `card` (null = nothing).
// 1 win, 0.5 tie, 0 loss for `me`.
function playout(g, me, t, card, cont, foe, seed) {
  const c = sampleWorld(g, me, seed), p = c.players[me], tt = Object.assign({}, t);
  const bots = c.players.map(q => q.id === me ? cont : foe);
  c.bots = bots.slice();
  c.curT = tt;
  if (card) {
    tt.coins -= CARDS[card].cost;
    tt.buys--;
    Engine.gain(c, p, card);
    Engine.buyPhase(c, p, cont, tt);
  }
  Engine.endTurn(c, p);
  const stop = g.turn + ROLLOUT.turns;
  while (!c.over && c.turn < stop) Engine.playTurn(c, bots[c.cur]);
  const w = Engine.winnerOf(c).winner;
  return w === -1 ? 0.5 : w === me ? 1 : 0;
}

// Generator (one yield per playout, so the panel can run it in short slices). g = engine state in the buy
// phase of player p with turn context t; plan = the plan the rules follow. opt overrides ROLLOUT, opt.now() is
// the clock used for the opt.ms limit. Returns { card, rule, changed, lead, se, n }.
function* rolloutJob(g, p, t, plan, seed, opt) {
  const o = Object.assign({}, ROLLOUT, opt), me = p.id, start = o.now ? o.now() : 0;
  const late = () => o.now && o.now() - start >= o.ms;
  const cont = advisorPlayer(SELF, () => plan);
  const rule = cont.buy(g, p, Object.assign({}, t)) || null;
  const keep = { card: rule, rule, changed: false, lead: 0, se: 0, n: 0 };
  const ok = c => c && g.supply[c] > 0 && CARDS[c].cost <= t.coins && c !== 'Curse' && c !== 'Copper';
  const ideas = ['Province', 'Gold', g.supply.Province <= 5 ? 'Duchy' : null]
    .concat(g.kingdom.slice().sort((a, b) => CARDS[b].cost - CARDS[a].cost).filter(c => CARDS[c].cost >= 4), ['Silver']);
  const cards = [rule];
  for (const c of ideas) if (cards.length < 3 && ok(c) && !cards.includes(c)) cards.push(c);
  if (!cards.includes(null)) cards.push(null);
  if (cards.length < 2) return keep;
  const opp = g.players.find(q => q !== p);
  const terminals = g.kingdom.filter(c => ['Witch', 'Smithy', 'Council Room', 'Library', 'Militia', 'Bandit', 'Sentry'].includes(c));
  const self = g.kingdom.filter(c => (opp.own[c] || 0) > 0);
  const mix = [bigMoney(terminals.length ? { card: terminals[0], max: 2 } : {}), advisorPlayer(SELF, null)];
  // the opponent owning engine cards is closer to the rules player than to money
  mix.push(self.some(c => CARDS[c].types.includes('Action') && !terminals.includes(c)) ? mix[1] : mix[0]);
  const arms = cards.map(card => ({ card, sum: 0, res: [] }));
  const sim = (a, i) => { const r = playout(g, me, t, a.card, cont, mix[i % mix.length], seed + i); a.res.push(r); a.sum += r; };
  for (let i = 0; i < o.screen; i++) for (const a of arms) { sim(a, i); yield; if (late()) return keep; }
  const base = arms[0], rival = arms.slice(1).sort((a, b) => b.sum - a.sum)[0];
  const paired = (a, b) => { // mean and standard error of a - b over the same worlds
    const d = a.map((x, i) => x - b[i]), m = d.reduce((x, y) => x + y, 0) / d.length;
    return { lead: m, se: Math.sqrt(d.reduce((x, y) => x + (y - m) * (y - m), 0) / d.length / d.length) };
  };
  const first = paired(rival.res, base.res);
  if (first.lead <= -2 * first.se) return keep; // nothing close to the rule's buy
  // final: the two best again on fresh worlds; only these results decide (fewer if the time runs out)
  base.res = []; rival.res = [];
  for (let i = 0; i < o.final && !(i >= o.step && i % o.step === 0 && late()); i++) {
    sim(rival, 100000 + i); yield;
    sim(base, 100000 + i); yield;
  }
  const r = paired(rival.res, base.res), n = base.res.length;
  const changed = n >= o.step && r.lead >= o.lead && r.lead >= o.z * r.se && r.se > 0;
  return { card: changed ? rival.card : rule, rule, changed, lead: r.lead, se: r.se, n };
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
  for (const part of text.split(/,\s*(?:and\s+)?|\s+and\s+/)) { // "a, b, and c"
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

// Cards left in each pile, from the log (2 players): start count minus every gain by anybody.
// Returns { name: left } for `names`, or null when the log does not look complete (no "starts with" lines).
function supplyFromLog(lines, names) {
  if (!lines.some(l => /starts with/.test(l))) return null;
  const left = {};
  for (const n of names.concat(BASIC)) {
    left[n] = { Copper: 46, Silver: 40, Gold: 30, Curse: 10 }[n] ?? (n === 'Estate' || n === 'Duchy' || n === 'Province' || n === 'Gardens' ? 8 : 10);
  }
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
    const m = line.match(/^(.+?) (starts with|buys and gains|gains|trashes) (.+)$/);
    if (!m || m[2] === 'trashes' || m[2] === 'starts with') continue;
    for (const [n, k] of parseCardList(m[3])) if (n in left) left[n] = Math.max(0, left[n] - k);
  }
  return left;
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

// My turn already ended but the next "Turn N" header is not on screen yet: my latest draw/shuffle
// came after a buy or a treasure play (or after nothing), so it is the end-of-turn cleanup.
// A draw after an Action card (Smithy, Lab...) is mid-turn.
function turnOver(lines, me) {
  let drew = false;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].replace(/\s+/g, ' ').trim();
    const t = line.match(/^Turn \d+ - (.+)$/);
    if (t) return drew && isPlayer(t[1], me);
    const m = line.replace(/\(\+\$\d+\)/g, '').trim().replace(/\.$/, '').match(/^(.+?) (draws|shuffles|plays|buys and gains) (.+)$/);
    if (!m || !isPlayer(m[1], me)) continue;
    if (m[2] === 'draws' || m[2] === 'shuffles') { drew = true; continue; }
    if (!drew) return false;
    if (m[2] !== 'plays') return true;
    const played = parseCardList(m[3]);
    if (played.length) return !played.some(([c]) => CARDS[c] && CARDS[c].types.includes('Action'));
  }
  return false; // game start: no header yet
}

// Coins I still have this turn: sum of "(+$N)" and "gets +$N" since the last "Turn N - <me>" header, minus what I
// bought (verified wording: "e plays 3 Coppers. (+$3)"). 0 if the current turn is not mine.
function coinsThisTurn(lines, me) {
  let sum = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].replace(/\s+/g, ' ').trim();
    const t = line.match(/^Turn \d+ - (.+)$/);
    if (t) return isPlayer(t[1], me) ? Math.max(0, sum) : 0;
    for (const m of line.matchAll(/\(\+\$(\d+)\)/g)) sum += +m[1];
    // Action cards (Market, Moneylender...) log their coins as a separate "e gets +$1." line.
    const g = line.match(/^(.+?) gets \+\$(\d+)\.?$/);
    if (g && isPlayer(g[1], me)) sum += +g[2];
    const b = line.replace(/\.$/, '').match(/^(.+?) buys and gains (.+)$/);
    if (b && isPlayer(b[1], me)) for (const [c, k] of parseCardList(b[2])) sum -= k * ((CARDS[c] && CARDS[c].cost) || 0);
  }
  return Math.max(0, sum);
}

// Cards I played this turn (count), from the log lines since my last "Turn N" header.
function playedThisTurn(lines, me) {
  let k = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].replace(/\s+/g, ' ').trim();
    const t = line.match(/^Turn \d+ - (.+)$/);
    if (t) return isPlayer(t[1], me) ? k : 0;
    const m = line.replace(/\(\+\$\d+\)/g, '').trim().replace(/\.$/, '').match(/^(.+?) plays (.+)$/);
    if (m && isPlayer(m[1], me)) for (const [, c] of parseCardList(m[2])) k += c;
  }
  return k;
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

// What the log tells about the opponent (display only; never changes our buys).
// Returns { vp, attacks: [names], cards, deck, cursesOnMe }.
function opponentInfo(lines, opp, me) {
  const deck = deckFromLog(lines, opp);
  const attacks = Object.keys(deck).filter(n => deck[n] > 0 && CARDS[n] && CARDS[n].attack);
  const cards = Object.values(deck).reduce((a, k) => a + Math.max(0, k), 0);
  return { vp: deckVP(deck), attacks, cards, deck, cursesOnMe: deckFromLog(lines, me).Curse || 0 };
}

// STRATEGY 5: endgame warnings. s = buy state (supply, myVP, oppVP). Returns [{ text, why }].
function opponentNotes(info, s, oppName) {
  const out = [];
  const P = s.supply.Province;
  if (P === 1 && s.oppVP + 6 > s.myVP)
    out.push({ text: `Danger: ${oppName} wins if he takes the last Province.`,
      why: 'Take it first if it leaves you ahead; otherwise grab points so one Province is not enough for him.' });
  else if (P === 2 && s.myVP <= s.oppVP)
    out.push({ text: `2 Provinces left: if you take one, ${oppName} can end the game with the last.`,
      why: 'Still buy it with $8: waiting lets him take it first.' });
  return out;
}

// ---------- live state from the log (v2.0 S3) ----------
// Cards that draw right after being played (Cellar draws after its discard).
const DRAWERS = ['Village', 'Smithy', 'Laboratory', 'Market', 'Council Room', 'Witch', 'Moat', 'Sentry', 'Merchant', 'Poacher', 'Harbinger', 'Library'];

// Rebuilds my zones from the log. The log has no cleanup lines: a draw by the turn's owner that was not
// caused by a card is the end-of-turn cleanup. Returns { owned, hand, inPlay, discard, drawPile, aside } as
// { card: copies }, top (cards known to be on top of the deck), uncertain and why (first mismatch).
function liveState(lines, me) {
  const z = { hand: {}, inPlay: {}, discard: {}, drawPile: {}, aside: {} };
  const owned = {};
  let top = [], why = null, owner = null, ctx = null, prev = null, cleaned = false, started = false;
  const size = o => Object.values(o).reduce((a, k) => a + k, 0);
  const fail = (msg, i) => { if (!why) why = `line ${i + 1}: ${msg}`; };
  const add = (o, n, k = 1) => { o[n] = (o[n] || 0) + k; };
  const take = (o, n, k, i, zone) => {
    const have = o[n] || 0;
    if (have < k) fail(`${k} ${n} not in ${zone} (has ${have})`, i);
    if (have > k) o[n] = have - k; else delete o[n];
  };
  const move = (from, to, n, k, i) => { take(z[from], n, k, i, from); add(z[to], n, k); };
  const parse = raw => {
    const line = raw.replace(/\s+/g, ' ').trim().replace(/\(\+\$\d+\)/g, '').trim().replace(/\.$/, '');
    if (line.startsWith('>>>')) return null;
    const t = line.match(/^Turn \d+ - (.+)$/);
    if (t) return { turn: t[1] };
    const m = line.match(/^(.+?) (starts with|shuffles|draws|plays|buys and gains|gains|trashes|discards|topdecks|looks at|reveals|sets) (.+)$/);
    return m ? { who: m[1], verb: m[2], rest: m[3] } : null;
  };
  const events = lines.map(parse);
  const next = i => { for (let j = i + 1; j < events.length; j++) if (events[j]) return events[j]; return null; };
  const cleanup = () => {
    for (const zone of ['hand', 'inPlay']) { for (const [n, k] of Object.entries(z[zone])) add(z.discard, n, k); z[zone] = {}; }
    cleaned = true;
  };

  lines.forEach((raw, i) => {
    const e = events[i];
    // other lines ("gets +1 Action") still break the "played -> draws" link
    if (!e) { if (/ gets /.test(raw) && !/^\s*>>>/.test(raw)) prev = null; return; }
    if (e.turn) { owner = e.turn; ctx = null; prev = null; cleaned = false; return; }
    const mine = isPlayer(e.who, me);
    const caused = prev && prev.who === e.who
      && ((prev.verb === 'plays' && DRAWERS.includes(ctx)) || (prev.verb === 'discards' && ctx === 'Cellar'));
    const ownerIdle = mine && owner && isPlayer(owner, me) && !caused && !cleaned;
    const cards = parseCardList(e.rest);
    if (e.verb === 'shuffles') { // does not touch prev: a shuffle can sit between a card and its draw
      if (!mine) return;
      const n = next(i);
      if (ownerIdle && n && n.verb === 'draws' && n.who === e.who) cleanup();
      for (const [c, k] of Object.entries(z.discard)) add(z.drawPile, c, k);
      z.discard = {}; top = [];
      return;
    }
    prev = e;
    if (e.verb === 'plays') ctx = cards.length ? cards[cards.length - 1][0] : ctx;
    if (!mine) return;
    if (e.verb === 'starts with') {
      started = true;
      for (const [c, k] of cards) { add(owned, c, k); add(z.discard, c, k); }
    } else if (e.verb === 'draws') {
      const isCleanup = (owner && isPlayer(owner, me) && !caused && !cleaned) || (ownerIdle && !cleaned);
      if (isCleanup) cleanup();
      const got = cards.reduce((a, [, k]) => a + k, 0);
      if (!got) return fail('cards drawn are not named', i);
      if ((isCleanup || (cleaned && !caused && isPlayer(owner, me))) && got !== Math.min(5, size(z.drawPile) + size(z.discard)))
        fail(`cleanup drew ${got}`, i);
      for (const [c, k] of cards) {
        move('drawPile', 'hand', c, k, i);
        for (let j = 0; j < k; j++) { const p = top.indexOf(c); if (p >= 0) top.splice(p, 1); }
      }
    } else if (e.verb === 'plays') {
      if (/ again$/.test(e.rest)) return; // Throne Room: the card is already in play
      for (const [c, k] of cards) move(ctx === 'Vassal' && !z.hand[c] ? 'discard' : 'hand', 'inPlay', c, k, i);
    } else if (e.verb === 'buys and gains' || e.verb === 'gains') {
      const bought = e.verb !== 'gains';
      for (const [c, k] of cards) {
        add(owned, c, k);
        if (!bought && ctx === 'Bureaucrat' && c === 'Silver') { add(z.drawPile, c, k); top.unshift(c); }
        else add(!bought && (ctx === 'Mine' || ctx === 'Artisan') ? z.hand : z.discard, c, k);
      }
    } else if (e.verb === 'trashes' || e.verb === 'discards') {
      for (const [c, k] of cards) {
        const from = z.aside[c] ? 'aside' : ctx === 'Vassal' && e.verb === 'discards' ? 'drawPile' : 'hand';
        if (e.verb === 'discards') move(from, 'discard', c, k, i);
        else { take(z[from], c, k, i, from); take(owned, c, k, i, 'owned'); }
      }
    } else if (e.verb === 'topdecks') {
      for (const [c, k] of cards) {
        move(z.aside[c] ? 'aside' : ctx === 'Harbinger' ? 'discard' : 'hand', 'drawPile', c, k, i);
        for (let j = 0; j < k; j++) top.unshift(c);
      }
    } else if (e.verb === 'sets') { // Library (own wording not seen in a log yet): the looked-at card was not kept
      for (const [c, k] of parseCardList(e.rest.replace(/ aside.*$/, ''))) move('hand', 'aside', c, k, i);
    } else if (e.verb === 'looks at' || (e.verb === 'reveals' && ctx === 'Bandit')) {
      for (const [c, k] of cards) {
        // Library: a looked-at card goes to the hand (no "draws" line) unless a "sets aside" line follows
        move('drawPile', ctx === 'Library' ? 'hand' : 'aside', c, k, i);
        for (let j = 0; j < k; j++) { const p = top.indexOf(c); if (p >= 0) top.splice(p, 1); }
      }
    }
  });
  if (!started) why = why || 'log does not start at the beginning of the game';
  return Object.assign({ owned, top, uncertain: !!why, why }, z);
}

// v2.0 S5: the live state as an engine game at my buy phase, for rolloutJob. Opponent: cards from the log, 5 of
// them in hand (the rollout redeals them). Returns { g, p, t }.
function worldFromLog(lines, me, opp, live, state, kingdom, actions) {
  const list = o => Object.entries(o).flatMap(([n, k]) => Array(k).fill(n));
  const names = BASIC.concat(kingdom);
  const supply = {};
  for (const n of names) supply[n] = state.supply[n] || 0;
  const own = o => Object.fromEntries(names.map(n => [n, o[n] || 0]));
  let mine = 0, theirs = 0;
  for (const l of lines) {
    const m = l.replace(/\s+/g, ' ').trim().match(/^Turn \d+ - (.+)$/);
    if (m) isPlayer(m[1], me) ? mine++ : theirs++;
  }
  const his = list(deckFromLog(lines, opp));
  const p = { id: 0, deck: list(live.drawPile), top: live.top.slice(), hand: list(live.hand),
    discard: list(live.discard).concat(list(live.aside)), inPlay: list(live.inPlay), turns: Math.max(0, mine - 1), own: own(live.owned) };
  const q = { id: 1, deck: his.slice(5), hand: his.slice(0, 5), discard: [], inPlay: [], turns: theirs, own: own(deckFromLog(lines, opp)) };
  const g = { seed: 1, supply, kingdom, trash: [], turn: p.turns + q.turns, cur: 0, over: false,
    emptyPiles: names.filter(n => !supply[n]).length, players: [p, q] };
  const merchants = live.inPlay.Merchant || 0;
  return { g, p, t: { actions, buys: state.buys, coins: state.coins, merchants, silverPlayed: live.inPlay.Silver || 0 } };
}

if (typeof module !== 'undefined') module.exports = {
  worldFromLog, liveState,
  militiaPending, deckVP, opponentInfo, opponentNotes, LISTS, listPlan, pickPlan, pickPlanSync, simGame,
  weakBuy, LEVELS, advisorPlayer, bigMoney, supplyFromLog, CARDS, PLANS, TRASHERS, choosePlan, recommendBuy, explainBuy, isMyTurn, turnOver, coinsThisTurn, TIPS, PLAN_WHY, recommendPlay, recommendDiscards, recommendChoice, decideChoice, targetCopies, parseCardList, deckFromLog, deckSummary, isPlayer,
};

(function () {
  'use strict';
  if (typeof window === 'undefined') return; // Node (tests): no panel
  if (window.__domAdvisorLoaded) return;
  window.__domAdvisorLoaded = VERSION;

  const POS_KEY = 'domAdvisor.pos';
  const TIPS_KEY = 'domAdvisor.tips';
  const ROLL_KEY = 'domAdvisor.rollout';
  const LEVEL_KEY = 'domAdvisor.level';
  const LOGS_KEY = 'domAdvisor.logs';
  const MAX_LOGS = 30;

  // ---------- game log saver: keeps the full log of the last MAX_LOGS games ----------
  // A game is identified by players + kingdom + its first log lines; a page reload mid-game continues the same entry.
  function loadLogs() {
    try { return JSON.parse(localStorage.getItem(LOGS_KEY)) || []; } catch (e) { return []; }
  }
  function saveLog(lines, me, opp, kingdom) {
    if (lines.length < 3) return null;
    const sig = [me, opp, kingdom.slice().sort().join(','), lines.slice(0, 3).join('|')].join('#');
    const logs = loadLogs();
    let g = logs.find(x => x.sig === sig);
    if (!g) {
      g = { sig, date: new Date().toISOString().slice(0, 16).replace('T', ' '), me, opp, kingdom, lines: [] };
      logs.push(g);
      while (logs.length > MAX_LOGS) logs.shift();
    }
    if (lines.length > g.lines.length) { // else: nothing new (or the page shows fewer lines than saved)
      g.lines = lines;
      try { localStorage.setItem(LOGS_KEY, JSON.stringify(logs)); } catch (e) { /* storage full: skip */ }
    }
    return sig;
  }
  // v1.0.6: remember what the panel advised on my turn, with the log line it appeared after, so the
  // downloaded log shows advice next to the moves. Only changes are stored.
  function noteAdvice(sig, at, text) {
    if (!sig) return;
    const logs = loadLogs();
    const g = logs.find(x => x.sig === sig);
    if (!g) return;
    g.advice = g.advice || [];
    const last = g.advice[g.advice.length - 1];
    if (last && last.text === text) return;
    g.advice.push({ at, text });
    while (g.advice.length > 400) g.advice.shift();
    try { localStorage.setItem(LOGS_KEY, JSON.stringify(logs)); } catch (e) { /* storage full: skip */ }
  }
  function gameText(g) {
    const adv = (g.advice || []).slice().sort((a, b) => a.at - b.at);
    const out = [];
    let k = 0;
    g.lines.forEach((l, i) => {
      while (k < adv.length && adv[k].at <= i) out.push('  >>> ADVISOR v' + VERSION + ': ' + adv[k++].text);
      out.push(l);
    });
    while (k < adv.length) out.push('  >>> ADVISOR v' + VERSION + ': ' + adv[k++].text);
    return `=== Game ${g.date} | ${g.me} vs ${g.opp}\nKingdom: ${g.kingdom.join(', ')}\n` + out.join('\n');
  }
  // Click = only the current (or last) game; Shift+click = every saved game.
  function downloadLogs(ev) {
    const logs = loadLogs();
    const pick = ev && ev.shiftKey ? logs : logs.slice(-1);
    const text = pick.map(gameText).join('\n\n') || 'No games saved yet.';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = 'dominion-log-' + new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-') + (ev && ev.shiftKey ? '-all' : '') + '.txt';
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
    const lines = [...document.querySelectorAll('.log-line')].map(l => l.textContent);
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
      supply[n] = cnt; // NaN = no counter shown; fixed below with the log
    }
    const kingdom = Object.keys(supply).filter(n => !BASIC.includes(n));
    // The log counts every gain (remaining = start - gained) and is the main source.
    // The page counter is only trusted when it is a real number; a missing one is never read as "empty"
    // (v1.0.1 bug: an unreadable counter became 0 and the advisor said "buy nothing").
    const fromLog = supplyFromLog(lines, Object.keys(supply));
    const startOf = n => ({ Copper: 46, Silver: 40, Gold: 30, Curse: 10 }[n] ?? (['Estate', 'Duchy', 'Province', 'Gardens'].includes(n) ? 8 : 10));
    for (const n of Object.keys(supply)) {
      if (fromLog) supply[n] = isNaN(supply[n]) ? fromLog[n] : Math.min(supply[n], fromLog[n]);
      else if (isNaN(supply[n])) supply[n] = startOf(n);
    }
    for (const n of BASIC) if (!(n in supply)) supply[n] = fromLog ? fromLog[n] : startOf(n);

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

    let logSig = null;
    try { logSig = saveLog(lines, me.name, opp.name, kingdom); } catch (e) { /* never break advice */ }
    // The status-bar coin number did not parse live (read $0 while showing 3), so also use the log.
    coins = Math.max(coins, coinsThisTurn(lines, me.name)) + handTreasure;
    const oppInfo = opponentInfo(lines, opp.name, me.name);
    const pick = turnOnePick(kingdom);
    const plan = (pick && pick.plan) || choosePlan(kingdom);
    const myDeck = deckFromLog(lines, me.name);
    const deck = deckSummary(myDeck, plan);
    // STRATEGY 7: page score when shown, else the log count.
    // Cards still to draw (draw pile + discard): whole deck minus hand minus cards in play.
    const drawable = hand.length ? Math.max(0, deck.total - hand.length - playedThisTurn(lines, me.name)) : undefined;
    const myVP = isNaN(me.vp) ? deckVP(myDeck) : me.vp;
    const oppVP = isNaN(opp.vp) ? oppInfo.vp : opp.vp;
    // v2.0 S3: not used by the rules yet (rollout comes with S5).
    let live = null;
    try {
      live = liveState(lines, me.name);
      const seen = Object.keys(CARDS).every(c => (live.hand[c] || 0) === hand.filter(x => x === c).length);
      live.synced = seen; // screen and log agree on the hand; the screen can lag a refresh
    } catch (e) { /* never break advice */ }
    return {
      live, lines, kingdom, logSig, pick, lineCount: lines.length, me, opp, hand, actions, handTreasure, oppInfo, militia: militiaPending(lines, me.name), myTurn: buys > 0 && isMyTurn(lines, me.name) && !turnOver(lines, me.name),
      state: { plan, coins, buys, deck, drawable, own: myDeck, supply, emptyPiles, myVP, oppVP,
        mySentry: myDeck.Sentry || 0 },
    };
  }

  // ---------- turn-1 pick: runs once per kingdom, in short slices so the page never freezes ----------
  const picks = {};
  function turnOnePick(kingdom) {
    if (kingdom.length !== 10) return null;
    const key = kingdom.slice().sort().join(',');
    if (picks[key]) return picks[key];
    const pick = picks[key] = { plan: null };
    const job = pickPlan(kingdom), t0 = performance.now(), ch = new MessageChannel();
    ch.port1.onmessage = () => {
      try {
        const end = performance.now() + 12;
        let n;
        do n = job.next(); while (!n.done && performance.now() < end);
        if (!n.done) return ch.port2.postMessage(0);
        Object.assign(pick, n.value, { ms: Math.round(performance.now() - t0) });
        console.log('[Dom Advisor] plan picked in ' + pick.ms + ' ms', pick.name, pick.rate, pick.tried);
      } catch (e) {
        pick.error = e.message; // keep the normal plan
        console.error('[Dom Advisor] plan test failed', e);
      }
      refresh();
    };
    ch.port2.postMessage(0);
    return pick;
  }

  // ---------- rollout (v2.0 S5): runs in ~10 ms slices; a new screen state drops the old job ----------
  let roll = { key: null, res: null, error: null };
  function startRoll(key, r) {
    if (roll.key === key) return;
    const mine = roll = { key, res: null, error: null };
    if (!key) return;
    let job;
    try {
      const w = worldFromLog(r.lines, r.me.name, r.opp.name, r.live, r.state, r.kingdom, r.actions);
      job = rolloutJob(w.g, w.p, w.t, r.state.plan, r.lineCount * 100003 + 1, { now: () => performance.now() });
    } catch (e) { mine.error = e.message; return; }
    const ch = new MessageChannel();
    ch.port1.onmessage = () => {
      if (roll !== mine) return; // screen changed: stop here
      try {
        const end = performance.now() + 10;
        let n;
        do n = job.next(); while (!n.done && performance.now() < end);
        if (!n.done) return ch.port2.postMessage(0);
        mine.res = n.value;
      } catch (e) {
        mine.error = e.message;
        console.error('[Dom Advisor] rollout failed', e);
      }
      refresh();
    };
    ch.port2.postMessage(0);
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
  logBtn.title = 'Download the current/last game log with advice (Shift+click: all saved games)';
  logBtn.style.cursor = 'pointer';
  logBtn.addEventListener('click', downloadLogs);
  // "rollout" turns the simulated-games buy check on/off (off = rules only, as in v1.1.2).
  let rollOn = localStorage.getItem(ROLL_KEY) !== 'off';
  const rollBtn = document.createElement('span');
  rollBtn.textContent = 'rollout';
  rollBtn.title = 'On/off: check each buy with simulated games';
  Object.assign(rollBtn.style, { cursor: 'pointer', opacity: rollOn ? '1' : '0.4' });
  rollBtn.addEventListener('click', () => {
    rollOn = !rollOn;
    localStorage.setItem(ROLL_KEY, rollOn ? 'on' : 'off');
    rollBtn.style.opacity = rollOn ? '1' : '0.4';
    lastHtml = ''; refresh();
  });
  // STRATEGY 10: level button, strong -> medium -> weak.
  let level = localStorage.getItem(LEVEL_KEY);
  if (!LEVELS[level]) level = 'strong';
  const levelBtn = document.createElement('span');
  levelBtn.textContent = level;
  levelBtn.title = 'Strength: strong / medium (3rd best buy every 7th turn) / weak (3rd or 4th best every 4th turn)';
  levelBtn.style.cursor = 'pointer';
  levelBtn.addEventListener('click', () => {
    const names = Object.keys(LEVELS);
    level = names[(names.indexOf(level) + 1) % names.length];
    localStorage.setItem(LEVEL_KEY, level);
    levelBtn.textContent = level;
    lastHtml = ''; refresh();
  });
  head.append(tipBtn, levelBtn, rollBtn, logBtn, toggle);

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
    if (p) {
      // clamp to the visible window so a bad/off-screen saved position still shows the panel
      const w = panel.offsetWidth || 300;
      const clamp = (v, max) => Math.max(0, Math.min(parseFloat(v) || 0, Math.max(0, max)));
      Object.assign(panel.style, {
        left: clamp(p.left, window.innerWidth - w) + 'px',
        top: clamp(p.top, window.innerHeight - 40) + 'px',
        right: 'auto',
      });
    }
  } catch (e) { /* ignore */ }

  // drag by header
  head.addEventListener('mousedown', (e) => {
    if (e.target === toggle || e.target === tipBtn || e.target === rollBtn || e.target === logBtn || e.target === levelBtn) return;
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
        const pick = r.pick;
        const planName = s.plan.list ? s.plan.list.name : s.plan.engine
          ? 'Engine' + (s.plan.trashers.length ? ' (trash: ' + s.plan.trashers.join(', ') + ')' : '')
          : s.plan.card ? 'Big Money + ' + s.plan.card
          + (s.plan.sentry ? ' + 1 Sentry' : '')
          + (s.plan.support ? ` (support: up to ${s.plan.support.max} ${s.plan.support.card})` : '') : 'Big Money';
        const rate = !pick ? '' : pick.error ? ' (plan test failed)' : !pick.plan ? ' (testing plans...)'
          : ` (${Math.round(pick.rate * 100)}% vs ${pick.vs})`;
        html = `Plan: <b>${esc(planName)}</b><span style="color:#aaa">${esc(rate)}</span><br>`;
        const planWhy = s.plan.list ? 'Buy in this order, up to the number shown: '
          + s.plan.list.menu.map(([c, m]) => c + ' (' + m + ')').join(', ') + '. Points come first once the deck is strong.'
          : PLAN_WHY[s.plan.engine ? 'engine' : s.plan.card || ''];
        if (s.plan.list) html += why(planWhy);
        // STRATEGY 7: opponent line (log VP shown next to the page score as a check).
        const oi = r.oppInfo;
        html += `<span style="color:#f9c">${esc(r.opp.name)}: ${s.oppVP} VP`
          + (isNaN(r.opp.vp) ? ' (from log)' : oi.vp !== r.opp.vp ? ` (log ${oi.vp})` : '')
          + `, attacks: ${esc(oi.attacks.length ? oi.attacks.join(', ') : 'none')}</span><br>`;
        const his = Object.entries(oi.deck).filter(([n, k]) => k > 0 && n !== 'Copper' && n !== 'Estate').map(([n, k]) => k + ' ' + n);
        if (his.length) html += `<span style="color:#f9c">His deck (${oi.cards} cards): ${esc(his.join(', '))}</span><br>`;
        for (const n of opponentNotes(oi, s, r.opp.name)) html += `<span style="color:#f9c">${esc(n.text)}</span><br>` + why(n.why);
        const disc = r.militia && r.hand.length > 3 ? recommendDiscards(r.hand, r.hand.length - 3) : [];
        if (disc.length) html += `Discard: <b style="color:#f97">${esc(disc.join(', '))}</b><br>`
          + why('Keep the 3 cards that make the most money next turn; points cards and weak cards go first.');
        if (!r.myTurn) {
          // Opponent's turn: no play/buy advice (the board changes would make it flicker).
          html += `<span style="color:#fc6">${esc(r.opp.name)}'s turn: waiting for your turn...</span><br>`
            + (s.plan.list ? '' : why(planWhy)) + frozenStats;
        } else {
          let buys = explainBuy(s);
          const play = recommendPlay(r.hand, r.actions, s.plan, s);
          // STRATEGY 9: only at the buy decision (nothing left to play), with screen and log agreeing.
          const turn = r.lines.filter(l => l.startsWith('Turn ') && l.trim().endsWith('- ' + r.me.name)).length;
          const weak = weakBuy(s, level, turn);
          if (weak) buys = [{ card: weak.card, why: `Weaker level: this turn takes option #${weak.rank} instead of the best.` }];
          const can = !weak && rollOn && !play && s.buys > 0 && r.live && r.live.synced && !r.live.uncertain
            && r.kingdom.length === 10 && !(pick && !pick.plan && !pick.error);
          startRoll(can ? [r.logSig, r.lineCount, s.coins, s.buys, s.plan.list ? s.plan.list.name : s.plan.card].join('#') : null, r);
          let rollNote = '';
          let mc = null; // Monte Carlo box: [color, big text]
          if (weak) rollNote = `${level} turn: #${weak.rank} instead of the best (${weak.best || 'nothing'})`;
          else if (can) {
            const res = roll.res;
            if (roll.error) rollNote = 'rollout failed (rules advice shown)';
            else if (!res) { rollNote = 'rollout: testing...'; mc = ['#888', 'Monte Carlo: testing...']; }
            else if (res.changed) {
              rollNote = `rollout: ${res.card || 'nothing'} instead of ${res.rule || 'nothing'} (+${Math.round(res.lead * 100)} pts win chance)`;
              buys = [{ card: res.card, why: `${res.n} simulated games each: ${res.card || 'buying nothing'} wins more often.` }];
              mc = ['#fa0', `Monte Carlo: buy ${res.card || 'nothing'}, not ${res.rule || 'nothing'} (+${Math.round(res.lead * 100)} pts)`];
            } else { rollNote = 'rollout: agrees with the rules'; mc = ['#7f7', `Monte Carlo agrees: ${res.rule || 'nothing'}`]; }
          } else if (rollOn && !play && r.live && (r.live.uncertain || !r.live.synced)) rollNote = 'rollout off now: screen and log differ';
          const buy = buys.filter(x => x.card).map(x => x.card);
          if (play) html += `Play: <b style="color:#7cf">${esc(play.card + (play.target ? ' on ' + play.target : ''))}</b><br>`
            + why(play.why) + why(TIPS[play.card]);
          // STRATEGY 4 "Choice cards": what to pick when the played card (or Throne Room's target) asks.
          const choice = play && recommendChoice(play.target || play.card, r.hand, Object.assign({}, s, { actions: r.actions }));
          if (choice) html += `<span style="color:#7cf">${esc((play.target ? 'Each time: ' : '') + choice.text)}</span><br>`;
          if (!play && r.handTreasure) html += `Play: <b style="color:#7cf">all treasures</b> (Autoplay Treasures)<br>`;
          html += `<span style="font-size:18px">Buy: <b style="color:#7f7">${esc(buy.length ? buy.join(' + ') : 'nothing')}</b></span>`
            + ` <span style="color:#aaa">($${s.coins}, ${s.buys} buy${s.buys === 1 ? '' : 's'})</span><br>`;
          if (mc) html += `<div style="margin:4px 0;padding:5px 8px;border:2px solid ${mc[0]};border-radius:5px;`
            + `color:${mc[0]};font-size:16px;font-weight:bold">${esc(mc[1])}</div>`;
          else if (rollNote) html += `<span style="color:#aaa;font-size:12px">${esc(rollNote)}</span><br>`;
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
          try {
            noteAdvice(r.logSig, r.lineCount, `Play: ${play ? play.card + (play.target ? ' on ' + play.target : '') : (r.handTreasure ? 'all treasures' : '-')}`
              + ` | Buy: ${buy.length ? buy.join(' + ') : 'nothing'} ($${s.coins}, ${s.buys} buy)`
              + ` | Why: ${buys.length ? buys[0].why : ''}`
              + ` | Hand: ${r.hand.join(', ') || '?'} | ${r.actions} act | Deck ${s.deck.total} cards $${s.deck.money} | VP ${s.myVP}-${s.oppVP} | P ${s.supply.Province ?? '?'} | ${s.plan.list ? s.plan.list.name : s.plan.engine ? 'Engine' : 'BM ' + (s.plan.card || '')}`
              + (rollNote && (weak || roll.res) ? ` | ${rollNote}` : ''));
          } catch (e) { /* never break advice */ }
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
