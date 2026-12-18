// Madame Stamp: how she picks the intent you must beat, the order she
// stamps on the sack, and what she says while she does it. Her plan is
// always face-up; her mood is the part you learn to read.

import { ORDERS, scorePlay } from './rules.js';

export const LINES = {
  open: [
    'The dawn train waits for no one, sorter.',
    'Seven sacks, or my patience. Whichever runs out first.',
  ],
  intent: [
    'Beat that, if your stamps allow it.',
    'I have sorted this route for thirty years.',
    'Read the order. Then read your hand. Then worry.',
    'A cheap answer now is an expensive night later.',
  ],
  youWin: [
    'Hmph. The sack is yours. This time.',
    'Lucky sorting. The train is still mine.',
    'Take it. I have more mail than mercy.',
  ],
  sheWins: [
    'Returned to sender. As expected.',
    'Your stamps, wasted. My sack, delivered.',
    'Thirty years, sorter. Thirty years.',
  ],
  tie: ['A dead heat. The sack waits, and so do we.'],
  concede: ['Wise. Cowardly, but wise.'],
  matchWin: ['Impossible. The dawn train… with YOUR sacks?'],
  matchLose: ['The office is mine. It always was.'],
};

// Pick her intent from her hand: a 1-2 card play near a target that grows
// as the night deepens. Sometimes she bluffs low to bait your best cards,
// sometimes she slams high and dares you to spend.
export function chooseIntent(hand, round, rng) {
  const target = 7 + Math.min(9, round * 1.1) + (rng() * 4 - 2);
  const bluff = rng();
  const aim = bluff < 0.18 ? target - 5 : bluff > 0.86 ? target + 5 : target;
  let best = null;
  const consider = (cards) => {
    const scored = scorePlay(cards, null, 0);
    const cost = cards.reduce((a, c) => a + c.cost, 0);
    const waste = Math.max(0, scored.total - aim) * 1.4 + Math.max(0, aim - scored.total) * 2;
    const score = waste + cost * 0.7 + (cards.some((c) => c.special) ? 6 : 0);
    if (!best || score < best.score) best = { cards, total: scored.total, score };
  };
  for (const c of hand) if (!c.special) consider([c]);
  for (let i = 0; i < hand.length; i++) {
    for (let j = i + 1; j < hand.length; j++) {
      if (!hand[i].special && !hand[j].special) consider([hand[i], hand[j]]);
    }
  }
  return best;
}

// Her order usually favours a suit she is NOT showing, so the bonus is a
// door she leaves open on purpose: walk through it and spend those cards.
export function chooseOrder(intentCards, round, rng) {
  const shown = new Set(intentCards.map((c) => c.suit));
  const pool = ORDERS.filter((o) => round < 2 ? !o.pairWins : true);
  const weighted = [];
  for (const order of pool) {
    let w = 2;
    if (order.suit && !shown.has(order.suit)) w = 4;
    if (order.plain) w = 1;
    for (let i = 0; i < w; i++) weighted.push(order);
  }
  return weighted[Math.floor(rng() * weighted.length)];
}

export function pickLine(kind, rng) {
  const lines = LINES[kind] || LINES.intent;
  return lines[Math.floor(rng() * lines.length)];
}
