'use strict';
// About the game: sharing it, its pieces, who made it and its code.

function showAbout() {
  clearTable();
  game.phase = 'about';
  resetShareButton(byId('shareGame'));
  showScreen('about');
  byId('about').scrollTop = 0;
  focusOn('aboutBack');
}

/** On a phone, its share menu. On a computer, or without the menu, the address is copied. */
async function shareGame() {
  const button = byId('shareGame');

  const content = {
    title: 'Zás',
    text: 'Corte as frutas, fuja da bomba. Sem anúncios.',
    url: GAME_ADDRESS,
  };

  if (await openShareMenu(content)) {
    return;
  }

  try {
    await navigator.clipboard.writeText(GAME_ADDRESS);
    answerOnButton(button, 'Link copiado');
  } catch {
    answerOnButton(button, 'Não deu para copiar', { isDone: false });
  }
}

for (const row of document.querySelectorAll('#about [data-piece]')) {
  row.insertAdjacentHTML('afterbegin', pieceSvg(row.dataset.piece));
}

byId('aboutButton').addEventListener('click', showAbout);
byId('aboutBack').addEventListener('click', goHome);
byId('shareGame').addEventListener('click', shareGame);
