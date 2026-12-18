// Card faces, suit glyphs drawn as shapes (never emoji), card backs, and
// the two sorters who face each other across the counter.

import { SUITS, SPECIALS, cardColour, cardPaper } from './cards.js';

const GLYPHS = {
  plane: '<path d="M50 6 L58 34 L92 52 L92 64 L58 56 L58 78 L70 88 L70 96 L50 90 L30 96 L30 88 L42 78 L42 56 L8 64 L8 52 L42 34 Z"/>',
  box: '<path d="M50 8 L90 28 L90 74 L50 94 L10 74 L10 28 Z"/><path d="M10 28 L50 48 L90 28" fill="none" stroke="#fff8ec" stroke-width="6"/><path d="M50 48 L50 94" fill="none" stroke="#fff8ec" stroke-width="6"/>',
  envelope: '<rect x="6" y="22" width="88" height="58" rx="6"/><path d="M8 26 L50 58 L92 26" fill="none" stroke="#fff8ec" stroke-width="7"/>',
  bolt: '<path d="M58 4 L22 56 L44 56 L38 96 L80 40 L56 40 Z"/>',
  stamp: '<circle cx="50" cy="50" r="38" fill="none" stroke-width="7"/><circle cx="50" cy="50" r="24" fill="none" stroke-width="4"/>',
  fragile: '<path d="M50 8 L88 84 L12 84 Z"/><path d="M50 34 L50 60" stroke="#fff8ec" stroke-width="8"/><circle cx="50" cy="72" r="5" fill="#fff8ec"/>',
  misdirect: '<path d="M18 34 L64 34 L52 18 M82 66 L36 66 L48 82" fill="none" stroke-width="10"/>',
  express: '<path d="M14 30 L58 30 M8 50 L66 50 M14 70 L58 70" fill="none" stroke-width="9"/><path d="M62 22 L90 50 L62 78 Z"/>',
};

export function glyphSvg(kind, colour, size) {
  const body = GLYPHS[kind] || GLYPHS.stamp;
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 100 100" fill="${colour}" stroke="${colour}" aria-hidden="true">${body}</svg>`;
}

function specialGlyph(card) {
  if (card.special === 'return') return 'stamp';
  if (card.special === 'fragile') return 'fragile';
  if (card.special === 'misdirect') return 'misdirect';
  return 'express';
}

// One card face. Value is the largest mark, suit glyph second, stamp cost
// in a perforated corner box: readable when the cover shrinks.
export function cardHtml(card, opts = {}) {
  const colour = cardColour(card);
  const paper = cardPaper(card);
  const glyph = card.special ? specialGlyph(card) : SUITS[card.suit].glyph;
  const value = card.special === 'misdirect' ? '?' : card.value;
  const sub = card.special ? SPECIALS[card.special].text : '';
  const pips = '●'.repeat(card.cost);
  const cls = ['card', opts.cls || '', opts.selected ? 'selected' : '', opts.dim ? 'dim' : ''].join(' ');
  const style = `--suit:${colour};--paper:${paper};${opts.style || ''}`;
  const data = opts.id != null ? `data-card-id="${opts.id}"` : '';
  return `<div class="${cls}" ${data} style="${style}" role="button" aria-label="${card.name} ${value}, cost ${card.cost} stamps">
    <div class="card-band"><span class="card-value">${value}</span>${glyphSvg(glyph, '#fff8ec', 26)}</div>
    <div class="card-art">${glyphSvg(glyph, colour, opts.artSize || 64)}</div>
    <div class="card-name">${card.name}</div>
    ${sub ? `<div class="card-sub">${sub}</div>` : ''}
    <div class="card-cost" title="cost ${card.cost} stamps">${pips}<small>STAMP${card.cost > 1 ? 'S' : ''}</small></div>
  </div>`;
}

export function cardBackHtml(cls = '', style = '') {
  return `<div class="card back ${cls}" style="${style}">
    <div class="back-mark">${glyphSvg('stamp', '#f3d9a4', 44)}<span>POST</span><span>MARK</span></div>
  </div>`;
}

// Madame Stamp: tall hat, spectacles, a stamp raised like a gavel.
export function madameSvg(size = 150) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 160 160" aria-hidden="true">
    <rect x="38" y="6" width="84" height="58" rx="8" fill="#263238"/>
    <rect x="38" y="48" width="84" height="12" fill="#c62f3b"/>
    <ellipse cx="80" cy="68" rx="62" ry="10" fill="#263238"/>
    <circle cx="80" cy="98" r="34" fill="#f2c49b"/>
    <circle cx="66" cy="94" r="11" fill="none" stroke="#263238" stroke-width="4"/>
    <circle cx="94" cy="94" r="11" fill="none" stroke="#263238" stroke-width="4"/>
    <path d="M77 94 L83 94" stroke="#263238" stroke-width="4"/>
    <circle cx="66" cy="94" r="3.5" fill="#263238"/><circle cx="94" cy="94" r="3.5" fill="#263238"/>
    <path d="M66 118 Q80 110 94 118" fill="none" stroke="#7c1620" stroke-width="5" stroke-linecap="round"/>
    <path d="M34 160 Q40 128 80 126 Q120 128 126 160 Z" fill="#5b3a8e"/>
    <rect x="118" y="96" width="10" height="34" rx="4" fill="#9a5a24" transform="rotate(24 123 113)"/>
    <rect x="104" y="122" width="38" height="14" rx="4" fill="#c62f3b" transform="rotate(24 123 129)"/>
  </svg>`;
}

// You: the night sorter, cap backwards, pencil behind one ear.
export function sorterSvg(size = 110) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 160 160" aria-hidden="true">
    <path d="M34 66 Q36 26 80 24 Q124 26 126 66 Z" fill="#0e7c6b"/>
    <rect x="96" y="58" width="52" height="12" rx="6" fill="#0a5c50"/>
    <circle cx="80" cy="98" r="34" fill="#e8a97e"/>
    <circle cx="66" cy="94" r="4" fill="#263238"/><circle cx="94" cy="94" r="4" fill="#263238"/>
    <path d="M66 114 Q80 124 94 114" fill="none" stroke="#7c3f16" stroke-width="5" stroke-linecap="round"/>
    <rect x="112" y="66" width="8" height="34" rx="3" fill="#d99a06" transform="rotate(18 116 83)"/>
    <path d="M34 160 Q40 128 80 126 Q120 128 126 160 Z" fill="#1d6fb8"/>
  </svg>`;
}

export function sackSvg(size = 34, filled = true) {
  const body = filled ? '#b07a3f' : 'none';
  const stroke = filled ? '#6e4517' : '#8fa3ad';
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M38 14 L62 14 L58 30 Q84 44 82 72 Q80 94 50 94 Q20 94 18 72 Q16 44 42 30 Z" fill="${body}" stroke="${stroke}" stroke-width="5"/>
    <path d="M40 30 Q50 38 60 30" fill="none" stroke="${stroke}" stroke-width="5"/>
    ${filled ? '<circle cx="50" cy="64" r="13" fill="none" stroke="#fff3d6" stroke-width="5"/>' : ''}
  </svg>`;
}
