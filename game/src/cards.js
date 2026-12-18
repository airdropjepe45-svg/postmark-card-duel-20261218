// The deck of the night post office: four suits told apart by colour AND
// shape, values 1-9, a stamp cost on every card, and four special parcels
// that bend a trick instead of merely adding to it.

export const SUITS = {
  airmail:  { name: 'AIRMAIL',  colour: '#1d6fb8', dark: '#123f6b', paper: '#dceefb', glyph: 'plane' },
  parcel:   { name: 'PARCEL',   colour: '#9a5a24', dark: '#5f3510', paper: '#f3e2cd', glyph: 'box' },
  letter:   { name: 'LETTER',   colour: '#c62f3b', dark: '#7c1620', paper: '#fbe3e1', glyph: 'envelope' },
  telegram: { name: 'TELEGRAM', colour: '#d99a06', dark: '#7a5500', paper: '#fdf0cd', glyph: 'bolt' },
};

export const SPECIALS = {
  return:    { name: 'RETURN TO SENDER', value: 0, cost: 2, text: 'LOW total wins the sack', colour: '#5b3a8e', paper: '#e9e0f7' },
  fragile:   { name: 'FRAGILE',          value: 3, cost: 1, text: 'Win: +1 extra sack',     colour: '#0e7c6b', paper: '#d8f2ec' },
  misdirect: { name: 'MISDIRECTED',      value: 0, cost: 2, text: "Copies Madame's top card", colour: '#37474f', paper: '#e2e8ec' },
  express:   { name: 'EXPRESS',          value: 8, cost: 3, text: 'No combo needed. Just fast.', colour: '#c62f3b', paper: '#fbe3e1' },
};

// A card is { id, suit|null, special|null, value, cost, name }.
export function buildDeck() {
  const deck = [];
  let id = 0;
  for (const suit of Object.keys(SUITS)) {
    for (let value = 1; value <= 9; value++) {
      deck.push({
        id: id++, suit, special: null, value,
        cost: value <= 3 ? 1 : value <= 6 ? 2 : 3,
        name: SUITS[suit].name,
      });
    }
  }
  for (const [special, spec] of Object.entries(SPECIALS)) {
    for (let copy = 0; copy < 2; copy++) {
      deck.push({ id: id++, suit: null, special, value: spec.value, cost: spec.cost, name: spec.name });
    }
  }
  return deck;
}

export function shuffle(deck, rng) {
  const out = deck.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deterministic rng so screenshot stagings and tests replay exactly.
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function cardColour(card) {
  if (card.special) return SPECIALS[card.special].colour;
  return SUITS[card.suit].colour;
}

export function cardPaper(card) {
  if (card.special) return SPECIALS[card.special].paper;
  return SUITS[card.suit].paper;
}
