// Drawing the counter: top bar, Madame and her intent, the order banner,
// your equation and hand, and the title / win / loss screens.

import { SUITS, SPECIALS } from './cards.js';
import { cardHtml, cardBackHtml, glyphSvg, madameSvg, sorterSvg, sackSvg } from './render-cards.js';
import { equationText, resolveTrick } from './rules.js';
import { preview, canAfford, SACKS_TO_WIN, PATIENCE_START } from './state.js';

function hearts(patience) {
  let out = '';
  for (let i = 0; i < PATIENCE_START; i += 2) {
    const full = patience >= i + 2;
    const half = patience === i + 1;
    out += `<span class="${full || half ? '' : 'lost'}">${half ? '◐' : '♥'}</span>`;
  }
  return out;
}

function sackRow(count) {
  let out = '';
  for (let i = 0; i < SACKS_TO_WIN; i++) out += sackSvg(16, i < count);
  return out;
}

export function topBarHtml(state) {
  return `<div id="topbar">
    <div class="logo">POSTMARK<small>LAST MAIL WINS · FIRST TO 7</small></div>
    <div class="score-block you"><span class="who">YOU</span><span class="num">${state.yourSacks}</span>
      <span class="sack-row">${sackRow(state.yourSacks)}</span></div>
    <div class="score-block her"><span class="who">MADAME</span><span class="num">${state.herSacks}</span>
      <span class="sack-row">${sackRow(state.herSacks)}</span></div>
    <div><div class="patience-label">YOUR PATIENCE ${state.yourPatience}</div>
      <div class="patience" style="color:#c62f3b">${hearts(state.yourPatience)}</div></div>
    <div><div class="patience-label">HER PATIENCE ${state.herPatience}</div>
      <div class="patience" style="color:#5b3a8e">${hearts(state.herPatience)}</div></div>
    <div class="spacer"></div>
    <div class="round-chip">ROUND ${state.round}</div>
    <div class="stamp-chip">✉ ${state.stamps} STAMPS</div>
  </div>`;
}

function intentHtml(state) {
  const cards = state.intent.cards
    .map((c, i) => cardHtml(c, { cls: 'small dealt', style: `animation-delay:${i * 0.12}s` }))
    .join('');
  const worth = 1 + state.sackBonus;
  return `<div id="sack-prize">${sackSvg(74, true)}
      <div class="cap">THIS SACK</div><div class="worth">+${worth} SACK${worth > 1 ? 'S' : ''}</div></div>
    <div id="intent-block">
      <div id="intent-cards">${cards}</div>
      <div class="intent-total"><div class="cap">MADAME PLAYS</div>
        <div class="big">${state.intent.total}</div><div class="cap">BEAT IT</div></div>
    </div>
    <div id="order-banner">
      <span>${glyphSvg('stamp', '#c62f3b', 40)}</span>
      <span><span class="order-cap">DELIVERY ORDER</span><br>
      <span class="order-title">${state.order.title}</span></span>
      <span class="order-text">${state.order.text}</span>
    </div>`;
}

function equationHtml(state) {
  const scored = preview(state);
  if (!scored) {
    return `<div id="equation"><div class="eq-cap">YOUR ANSWER</div>
      <div class="eq-line">Pick 1–3 cards</div>
      <div class="eq-cost">Pair +4 · Run +5 &amp; refund · Same suit +5 · Mixed +2 &amp; draw</div></div>`;
  }
  const afford = canAfford(state, scored);
  // The preview asks the same resolver that will settle the trick, so
  // REGISTERED pairs and RETURN TO SENDER can never disagree with it.
  const cards = state.yourHand.filter((c) => state.selected.includes(c.id));
  const outcome = resolveTrick(cards, scored, state.intent.total, state.order);
  let verdict;
  if (!afford) verdict = `<div class="eq-verdict lose">NOT ENOUGH STAMPS</div>`;
  else if (outcome.winner === 'tie') verdict = `<div class="eq-verdict tie">TIE — SACK CARRIES OVER</div>`;
  else if (outcome.winner === 'you') {
    const why = outcome.pairWins ? ' (REGISTERED PAIR)' : outcome.reversed ? ' (LOW WINS)' : '';
    verdict = `<div class="eq-verdict win">✓ TAKES THE SACK${why}</div>`;
  } else {
    verdict = `<div class="eq-verdict lose">✗ MADAME TAKES IT${outcome.reversed ? ' (LOW WINS)' : ''}</div>`;
  }
  return `<div id="equation"><div class="eq-cap">YOUR ANSWER</div>
    <div class="eq-line">${equationText(scored)} <span style="color:#8fa3ad">vs ${state.intent.total}</span></div>
    ${verdict}
    <div class="eq-cost">Costs ${scored.cost} stamp${scored.cost > 1 ? 's' : ''} · you hold ${state.stamps}</div></div>`;
}

function resultStampHtml(state) {
  const r = state.lastResult;
  if (!r) return '';
  if (r.conceded) {
    return `<div id="result-stamp" class="lose">CONCEDED<small>Madame takes the sack · you draw 3, bank stamps</small></div>`;
  }
  if (r.winner === 'you') {
    return `<div id="result-stamp" class="win">DELIVERED ✓<small>Sack yours${r.extraSack ? ' +1 FRAGILE bonus' : ''} · her patience −${r.damage}</small></div>`;
  }
  if (r.winner === 'madame') {
    return `<div id="result-stamp" class="lose">RETURNED ✗<small>Madame takes the sack · your patience −${r.damage}</small></div>`;
  }
  return `<div id="result-stamp" class="tie">DEAD HEAT<small>Nobody takes it · next sack is worth more</small></div>`;
}

export function tableHtml(state) {
  const herBacks = state.herHand
    .map((c, i) => cardBackHtml('small', `transform:rotate(${(i - 2) * 3}deg)`))
    .join('');
  const yourCards = state.yourHand.map((c, i) => cardHtml(c, {
    id: c.id,
    selected: state.selected.includes(c.id),
    cls: state.screen === 'play' ? 'dealt' : '',
    style: `animation-delay:${i * 0.07}s`,
  })).join('');
  const scored = preview(state);
  const sendDisabled = state.screen !== 'play' || !scored || !canAfford(state, scored);
  return `
  <div class="postmark-ring" style="right:-70px;top:120px;width:280px;height:280px"></div>
  <div class="postmark-ring" style="left:-90px;bottom:-60px;width:300px;height:300px"></div>
  <div class="route-line" style="left:180px;right:180px;top:492px"></div>
  ${topBarHtml(state)}
  <div id="madame-zone">
    <div id="madame-portrait">${madameSvg(158)}<div class="nameplate">MADAME STAMP</div></div>
    <div id="speech">“${state.line}”</div>
    <div id="her-hand">${herBacks}</div>
    <div class="hand-label">HER HAND · ${state.herHand.length} CARDS</div>
  </div>
  <div id="trick-zone">${intentHtml(state)}</div>
  <div id="answer-zone">
    ${equationHtml(state)}
    <button id="send-btn" ${sendDisabled ? 'disabled' : ''}>SEND THE ANSWER ⏎</button>
    <button id="concede-btn" ${state.screen !== 'play' ? 'disabled' : ''}>CONCEDE SACK · DRAW 3 · +2 STAMPS (C)</button>
  </div>
  <div id="your-zone">
    <div id="sorter-portrait">${sorterSvg(118)}<div class="nameplate">YOU · SORTER</div></div>
    <div id="your-hand">${yourCards}</div>
    <div id="hand-hint">Press <b>1–7</b> or click.<br>
      Spend 3, usually draw <b>2</b>.<br>
      <b>M</b> sound · <b>R</b> restart</div>
  </div>
  ${state.screen === 'resolving' ? resultStampHtml(state) : ''}`;
}

export function titleHtml() {
  const chips = Object.values(SUITS).map((s) =>
    `<div class="suit-chip" style="border-color:${s.colour}">${glyphSvg(s.glyph, s.colour, 34)}${s.name}</div>`
  ).join('');
  return `<div class="screen">
    <div class="kicker">THE NIGHT POST OFFICE · EST. 1897</div>
    <h1>POSTMARK</h1>
    <h2>LAST MAIL WINS</h2>
    <p class="tagline">Madame Stamp has run this counter for thirty years. Tonight the dawn
      train takes one sorter's sacks — hers, or yours. Her plan is always face-up.
      Beating it cheaply is the whole game.</p>
    <div class="suit-row">${chips}</div>
    <div class="how-row">
      <div class="how-card"><h3>1 · READ HER ORDER</h3>
        <p>Madame plays her cards face-up and stamps a delivery order on the sack:
        “Telegrams +4”, “Parcels count half”, “A pair beats any total”.</p></div>
      <div class="how-card"><h3>2 · ANSWER WITH 1–3 CARDS</h3>
        <p>Pay their stamp cost. Pairs, runs, same suit and mixed routes each do a
        different job. Overspend and your hand shrinks — you usually draw 2 back. Specials: Return makes low win, Fragile pays an extra sack, Misdirected copies her top card.</p></div>
      <div class="how-card"><h3>3 · TAKE 7 SACKS</h3>
        <p>Higher total takes the sack and dents her patience. First to 7 sacks,
        or patience to zero. Conceding cheap is a real move.</p></div>
    </div>
    <button class="big-btn" id="play-btn">START THE NIGHT SHIFT ⏎</button>
    <div class="keys">MOUSE OR KEYS 1–7 · ENTER SENDS · C CONCEDES · M SOUND</div>
  </div>`;
}

export function endHtml(state) {
  const youWon = state.winner === 'you';
  const reason = youWon
    ? (state.herPatience <= 0
      ? 'Her patience ran out first. Madame Stamp, for once, has nothing to stamp.'
      : 'Seven sacks on the dawn train, all sorted by your hand. The counter is yours.')
    : (state.yourPatience <= 0
      ? 'Your patience ran out. Every letter you touched came back marked RETURNED.'
      : 'Seven sacks, all hers. The dawn train leaves without you, as it always has.');
  return `<div class="screen">
    <div class="kicker">${youWon ? 'THE DAWN TRAIN TAKES YOUR SACKS' : 'RETURNED TO SENDER'}</div>
    <div class="end-verdict ${youWon ? 'win' : 'lose'}">${youWon ? 'YOU WIN' : 'YOU LOSE'}</div>
    <div class="final-score">
      <div class="side"><div class="cap">YOU</div><div class="num">${state.yourSacks}</div>
        <div class="sack-row">${sackRow(state.yourSacks)}</div></div>
      <div class="dash">—</div>
      <div class="side"><div class="cap">MADAME STAMP</div><div class="num">${state.herSacks}</div>
        <div class="sack-row">${sackRow(state.herSacks)}</div></div>
    </div>
    <p class="end-reason">“${state.line}”<br>${reason}<br>
      Patience left — you ${Math.max(0, state.yourPatience)} · her ${Math.max(0, state.herPatience)} ·
      settled in ${state.round} rounds.</p>
    <button class="big-btn" id="again-btn">SORT ANOTHER NIGHT ⏎</button>
    <div class="keys">ENTER OR CLICK TO PLAY AGAIN</div>
  </div>`;
}

export function specialLegend() {
  return Object.values(SPECIALS).map((s) => s.name).join(' · ');
}
