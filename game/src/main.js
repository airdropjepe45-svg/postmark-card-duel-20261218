// Boot and glue: scale the counter to the window, render the current
// screen, route input into the match, and celebrate a delivered sack.

import {
  newMatch, startRound, toggleSelect, sendPlay, concede, advance,
  preview, canAfford,
} from './state.js';
import { tableHtml, titleHtml, endHtml } from './render-table.js';
import { bindInput } from './input.js';
import { sfx, toggleMute } from './sound.js';
import { stagedShot } from './shots.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = shot
  ? stagedShot(shot, Number(params.get('seed')) || 7)
  : newMatch();

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function announce(text) {
  status.textContent = text;
}

function render() {
  if (state.screen === 'title') stage.innerHTML = titleHtml();
  else if (state.screen === 'end') stage.innerHTML = endHtml(state);
  else stage.innerHTML = tableHtml(state);
}

function confettiPostmarks() {
  const colours = ['#c62f3b', '#d99a06', '#0e7c6b', '#1d6fb8', '#f3d9a4'];
  for (let i = 0; i < 42; i++) {
    const bit = document.createElement('div');
    bit.className = 'confetti-bit';
    const size = 7 + Math.random() * 9;
    bit.style.width = `${size}px`;
    bit.style.height = `${size * 0.62}px`;
    bit.style.background = colours[i % colours.length];
    bit.style.left = `${440 + Math.random() * 400}px`;
    bit.style.top = '300px';
    stage.appendChild(bit);
    bit.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      {
        transform: `translate(${(Math.random() - 0.5) * 560}px, ${180 + Math.random() * 260}px) rotate(${Math.random() * 720 - 360}deg)`,
        opacity: 0,
      },
    ], { duration: 1150 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.4,1)' })
      .onfinish = () => bit.remove();
  }
}

function resolveAndAdvance() {
  render();
  const result = state.lastResult;
  if (result && result.winner === 'you' && !result.conceded) {
    sfx.stamp();
    setTimeout(() => { sfx.bell(); confettiPostmarks(); }, 160);
  } else if (result && result.conceded) {
    sfx.concede();
  } else {
    sfx.stamp();
  }
  announce(state.line);
  setTimeout(() => {
    advance(state);
    if (state.screen === 'end') {
      if (state.winner === 'you') sfx.win(); else sfx.lose();
    } else {
      sfx.deal();
    }
    render();
  }, shot ? 60000 : 1900);
}

const handlers = {
  pick(cardId) {
    if (state.screen !== 'play') return;
    toggleSelect(state, cardId);
    sfx.pick();
    render();
  },
  pickIndex(index) {
    if (state.screen !== 'play') return;
    const card = state.yourHand[index];
    if (card) handlers.pick(card.id);
  },
  send() {
    if (state.screen !== 'play') return;
    const scored = preview(state);
    if (!scored || !canAfford(state, scored)) return;
    sendPlay(state);
    resolveAndAdvance();
  },
  concede() {
    if (state.screen !== 'play') return;
    concede(state);
    resolveAndAdvance();
  },
  confirm() {
    if (state.screen === 'title' || state.screen === 'end') handlers.start();
    else handlers.send();
  },
  start() {
    state = newMatch();
    startRound(state);
    sfx.bell();
    sfx.deal();
    announce('The night shift begins. Madame Stamp plays first, face-up.');
    render();
  },
  restart() {
    state = newMatch();
    render();
  },
  mute() {
    announce(toggleMute() ? 'Sound off.' : 'Sound on.');
  },
};

bindInput(stage, handlers);
render();
