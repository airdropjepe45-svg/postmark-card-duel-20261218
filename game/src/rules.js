// Trick rules: one named combo per play, each combo with its own job,
// Madame's delivery order bending the values, and one legible equation.

import { SUITS } from './cards.js';

// The order Madame stamps on the sack each round. It is face-up: you read
// it and counter it, or concede cheap and keep your hand for a better sack.
export const ORDERS = [
  { id: 'telegram-rush', title: 'TELEGRAM RUSH', text: 'Telegrams +4 each', suit: 'telegram', bonus: 4 },
  { id: 'airmail-rush',  title: 'AIRMAIL RUSH',  text: 'Airmail +3 each',   suit: 'airmail',  bonus: 3 },
  { id: 'letters-first', title: 'LETTERS FIRST', text: 'Letters +3 each',   suit: 'letter',   bonus: 3 },
  { id: 'heavy-parcels', title: 'HEAVY PARCELS', text: 'Parcels +3 each',   suit: 'parcel',   bonus: 3 },
  { id: 'fragile-load',  title: 'FRAGILE LOAD',  text: 'Parcels count half', suit: 'parcel',  halve: true },
  { id: 'registered',    title: 'REGISTERED',    text: 'A PAIR beats any total', pairWins: true },
  { id: 'mixed-bag',     title: 'MIXED BAG',     text: '3 different suits +6', mixedBonus: 6 },
  { id: 'plain-post',    title: 'PLAIN POST',    text: 'No bonus. Beat her total.', plain: true },
];

// What one played card counts for under this order, against this intent.
export function cardValue(card, order, intentTop) {
  if (card.special === 'misdirect') return intentTop;
  if (card.special) return card.value;
  let v = card.value;
  if (order && order.suit === card.suit) {
    if (order.halve) v = Math.ceil(v / 2);
    else v += order.bonus;
  }
  return v;
}

// The named combo in a play of 1-3 cards. Exactly one applies, the best:
// TRIPLE and PAIR are raw power, RUN refunds a stamp, SAME SUIT is steady,
// MIXED ROUTE draws you a card back, so spending three hurts less.
export function findCombo(cards) {
  const suited = cards.filter((c) => c.suit);
  const values = suited.map((c) => c.value);
  const counts = {};
  for (const v of values) counts[v] = (counts[v] || 0) + 1;
  const best = Math.max(0, ...Object.values(counts));
  if (best >= 3) return { id: 'triple', name: 'TRIPLE', bonus: 9, job: '+9' };
  if (best === 2) return { id: 'pair', name: 'PAIR', bonus: 4, job: '+4' };
  if (cards.length === 3 && suited.length === 3) {
    const sorted = values.slice().sort((a, b) => a - b);
    if (sorted[1] === sorted[0] + 1 && sorted[2] === sorted[1] + 1) {
      return { id: 'run', name: 'RUN', bonus: 5, job: '+5 · refund 1 stamp', refund: 1 };
    }
    const suits = new Set(suited.map((c) => c.suit));
    if (suits.size === 1) return { id: 'same-suit', name: 'SAME SUIT', bonus: 5, job: '+5' };
    if (suits.size === 3) return { id: 'mixed', name: 'MIXED ROUTE', bonus: 2, job: '+2 · draw 1', draw: 1 };
  }
  return null;
}

// Score a play: the breakdown the table prints as one equation.
export function scorePlay(cards, order, intentTop) {
  const parts = cards.map((c) => cardValue(c, order, intentTop));
  const sum = parts.reduce((a, b) => a + b, 0);
  const combo = findCombo(cards);
  let bonus = combo ? combo.bonus : 0;
  let orderBonus = 0;
  if (order && order.mixedBonus && combo && combo.id === 'mixed') orderBonus = order.mixedBonus;
  const total = sum + bonus + orderBonus;
  const cost = cards.reduce((a, c) => a + c.cost, 0);
  return { parts, sum, combo, bonus, orderBonus, total, cost };
}

export function equationText(scored) {
  const bits = [scored.parts.join(' + ')];
  if (scored.combo) bits.push(`${scored.combo.name} ${scored.bonus}`);
  if (scored.orderBonus) bits.push(`ORDER ${scored.orderBonus}`);
  return `${bits.join('  ·  ')}  =  ${scored.total}`;
}

// Resolve a trick. Returns who takes the sack and the patience damage:
// margin matters once, capped, so one blowout never ends the match alone.
export function resolveTrick(play, scored, intentTotal, order) {
  const reversed = play.some((c) => c.special === 'return');
  const pairWins = order && order.pairWins && scored.combo &&
    (scored.combo.id === 'pair' || scored.combo.id === 'triple');
  let winner = 'tie';
  if (pairWins) winner = 'you';
  else if (scored.total !== intentTotal) {
    const youHigher = scored.total > intentTotal;
    winner = (youHigher !== reversed) ? 'you' : 'madame';
  }
  const margin = Math.abs(scored.total - intentTotal);
  const damage = winner === 'tie' ? 0 : Math.min(5, Math.max(1, Math.ceil(margin / 2)));
  const extraSack = winner === 'you' && play.some((c) => c.special === 'fragile') ? 1 : 0;
  return { winner, margin, damage, extraSack, reversed, pairWins };
}

export function suitLabel(suit) {
  return SUITS[suit].name;
}
