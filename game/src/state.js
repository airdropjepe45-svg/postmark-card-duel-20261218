// Match state and turn flow: sacks race, patience, stamps, hands that
// shrink when you overspend, and the concede that buys a better night.

import { buildDeck, shuffle, seededRng } from './cards.js';
import { scorePlay, resolveTrick } from './rules.js';
import { chooseIntent, chooseOrder, pickLine } from './madame.js';

export const SACKS_TO_WIN = 7;
export const PATIENCE_START = 12;
export const STAMP_CAP = 8;

export function newMatch(seed) {
  const rng = seededRng(seed || (Date.now() % 2147483647));
  const deck = shuffle(buildDeck(), rng);
  const state = {
    rng,
    screen: 'title', // title | play | resolving | end
    round: 0,
    deck,
    discard: [],
    yourHand: [],
    herHand: [],
    selected: [], // card ids
    intent: null, // { cards, total }
    order: null,
    yourSacks: 0,
    herSacks: 0,
    sackBonus: 0, // a tied sack carries over, worth more next round
    yourPatience: PATIENCE_START,
    herPatience: PATIENCE_START,
    stamps: 5,
    line: '',
    lastResult: null,
    winner: null,
    log: [],
  };
  state.yourHand = draw(state, 6);
  state.herHand = draw(state, 6);
  return state;
}

export function draw(state, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
    }
    if (state.deck.length) out.push(state.deck.pop());
  }
  return out;
}

export function startRound(state) {
  state.round += 1;
  state.selected = [];
  state.lastResult = null;
  state.stamps = Math.min(STAMP_CAP, state.stamps + 3);
  const intent = chooseIntent(state.herHand, state.round, state.rng);
  state.intent = intent;
  state.order = chooseOrder(intent.cards, state.round, state.rng);
  state.line = state.round === 1 ? pickLine('open', state.rng) : pickLine('intent', state.rng);
  state.screen = 'play';
  return state;
}

export function intentTop(state) {
  return Math.max(...state.intent.cards.map((c) => c.value));
}

export function selectedCards(state) {
  return state.yourHand.filter((c) => state.selected.includes(c.id));
}

export function preview(state) {
  const cards = selectedCards(state);
  if (!cards.length) return null;
  return scorePlay(cards, state.order, intentTop(state));
}

export function canAfford(state, scored) {
  return scored && scored.cost <= state.stamps;
}

export function toggleSelect(state, cardId) {
  const i = state.selected.indexOf(cardId);
  if (i >= 0) state.selected.splice(i, 1);
  else if (state.selected.length < 3) state.selected.push(cardId);
}

// Send your answer. Mutates state to the resolved trick; the table shows
// the stamp slam, then advance() deals the next round or ends the match.
export function sendPlay(state) {
  const cards = selectedCards(state);
  const scored = scorePlay(cards, state.order, intentTop(state));
  const result = resolveTrick(cards, scored, state.intent.total, state.order);
  state.stamps -= scored.cost;
  if (scored.combo && scored.combo.refund) {
    state.stamps = Math.min(STAMP_CAP, state.stamps + scored.combo.refund);
  }
  applyResult(state, result);
  state.yourHand = state.yourHand.filter((c) => !state.selected.includes(c.id));
  state.discard.push(...cards, ...state.intent.cards);
  state.herHand = state.herHand.filter((c) => !state.intent.cards.includes(c));
  const refill = 2 + (scored.combo && scored.combo.draw ? scored.combo.draw : 0);
  state.yourHand.push(...draw(state, Math.min(refill, 7 - state.yourHand.length)));
  state.herHand.push(...draw(state, Math.min(2, 6 - state.herHand.length)));
  state.lastResult = { ...result, scored, cards, conceded: false };
  state.screen = 'resolving';
  return state.lastResult;
}

// Concede the sack: she takes it, you keep your cards, draw deep and
// bank stamps. Losing cheap is a real move, not a failure state.
export function concede(state) {
  const result = { winner: 'madame', margin: 0, damage: 2, extraSack: 0, reversed: false };
  applyResult(state, result);
  state.discard.push(...state.intent.cards);
  state.herHand = state.herHand.filter((c) => !state.intent.cards.includes(c));
  state.yourHand.push(...draw(state, Math.min(3, 7 - state.yourHand.length)));
  state.herHand.push(...draw(state, Math.min(2, 6 - state.herHand.length)));
  state.stamps = Math.min(STAMP_CAP, state.stamps + 2);
  state.lastResult = { ...result, scored: null, cards: [], conceded: true };
  state.line = pickLine('concede', state.rng);
  state.screen = 'resolving';
  return state.lastResult;
}

function applyResult(state, result) {
  const sackValue = 1 + state.sackBonus;
  if (result.winner === 'you') {
    state.yourSacks += sackValue + result.extraSack;
    state.herPatience -= result.damage;
    state.sackBonus = 0;
    state.line = pickLine('youWin', state.rng);
  } else if (result.winner === 'madame') {
    state.herSacks += sackValue;
    state.yourPatience -= result.damage;
    state.sackBonus = 0;
    state.line = pickLine('sheWins', state.rng);
  } else {
    state.sackBonus = Math.min(2, state.sackBonus + 1);
    state.line = pickLine('tie', state.rng);
  }
  state.log.push({ round: state.round, winner: result.winner });
}

export function matchWinner(state) {
  if (state.yourSacks >= SACKS_TO_WIN || state.herPatience <= 0) return 'you';
  if (state.herSacks >= SACKS_TO_WIN || state.yourPatience <= 0) return 'madame';
  return null;
}

export function advance(state) {
  const winner = matchWinner(state);
  if (winner) {
    state.winner = winner;
    state.screen = 'end';
    state.line = pickLine(winner === 'you' ? 'matchWin' : 'matchLose', state.rng);
  } else {
    startRound(state);
  }
  return state;
}
