// Mouse and keyboard: click cards or press 1-7, Enter sends the answer,
// C concedes the sack, M mutes, R restarts the night.

export function bindInput(stage, handlers) {
  stage.addEventListener('click', (event) => {
    const cardEl = event.target.closest('[data-card-id]');
    if (cardEl) {
      handlers.pick(Number(cardEl.dataset.cardId));
      return;
    }
    if (event.target.id === 'send-btn') handlers.send();
    else if (event.target.id === 'concede-btn') handlers.concede();
    else if (event.target.id === 'play-btn' || event.target.id === 'again-btn') handlers.start();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '7') handlers.pickIndex(Number(key) - 1);
    else if (key === 'enter' || key === ' ') { event.preventDefault(); handlers.confirm(); }
    else if (key === 'c') handlers.concede();
    else if (key === 'm') handlers.mute();
    else if (key === 'r') handlers.restart();
  });
}
