// Screenshot stagings (?shot=cover|title|win|lose&seed=n). Each one builds
// a real match through the game's own state functions, then sets the exact
// moment the camera should see: a combo about to take the sack, the title,
// and both endings. Nothing here is a mockup; remove the query and the
// same states occur in play.

import { newMatch, startRound } from './state.js';
import { ORDERS } from './rules.js';

function card(suit, value, id) {
  return {
    id, suit, special: null, value,
    cost: value <= 3 ? 1 : value <= 6 ? 2 : 3,
    name: suit.toUpperCase(),
  };
}

export function stagedShot(name, seed) {
  const state = newMatch(seed || 7);
  if (name === 'title') {
    state.screen = 'title';
    return state;
  }
  startRound(state);
  if (name === 'cover') {
    // Round 6, sacks 4-3, Madame shows 14 under TELEGRAM RUSH; your pair of
    // telegram 6s answers 10 + 10 + PAIR 4 = 24... trimmed below to a
    // closer, tenser equation by her stronger intent.
    state.round = 6;
    state.yourSacks = 4;
    state.herSacks = 3;
    state.yourPatience = 9;
    state.herPatience = 7;
    state.stamps = 6;
    state.intent = { cards: [card('parcel', 8, 901), card('letter', 9, 902)], total: 17 };
    state.order = ORDERS.find((o) => o.id === 'telegram-rush');
    state.yourHand = [
      card('telegram', 4, 911), card('telegram', 4, 912), card('airmail', 9, 913),
      card('letter', 7, 914), card('parcel', 5, 915), card('telegram', 2, 916),
    ];
    state.selected = [911, 912];
    state.line = 'Read the order. Then read your hand. Then worry.';
    state.screen = 'play';
    return state;
  }
  if (name === 'win') {
    state.round = 11;
    state.yourSacks = 7;
    state.herSacks = 5;
    state.yourPatience = 5;
    state.herPatience = 3;
    state.winner = 'you';
    state.line = 'Impossible. The dawn train… with YOUR sacks?';
    state.screen = 'end';
    return state;
  }
  if (name === 'lose') {
    state.round = 12;
    state.yourSacks = 4;
    state.herSacks = 7;
    state.yourPatience = 2;
    state.herPatience = 8;
    state.winner = 'madame';
    state.line = 'The office is mine. It always was.';
    state.screen = 'end';
    return state;
  }
  return state;
}
