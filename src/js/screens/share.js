'use strict';
// Sharing the result: the phone's share menu, or the clipboard, or a file.
// The about page shares the game itself with the same menu and the same kind of button.

const ANSWER_MS = 2200;

/** Where to play, once the game is published: a local copy has no address worth sharing. */
function publicAddress({ protocol, hostname, host, pathname } = location) {
  const isIpAddress = /^[\d.]+$|:/.test(hostname);

  if (protocol !== 'https:' || hostname === 'localhost' || isIpAddress) {
    return '';
  }

  return (host + pathname).replace(/index\.html$/, '').replace(/\/$/, '');
}

function createResultCard() {
  const { mode, day, score, fruits, bestCombo } = game;
  const stats = [`${formatNumber(fruits)} ${fruits === 1 ? 'fruta' : 'frutas'}`];

  if (bestCombo) {
    stats.push(`maior combo ${bestCombo}`);
  }

  return drawCard({
    title: MODES[mode].name,
    note: isNewRecord ? 'Novo recorde' : formatDay(day),
    score,
    stats: stats.join(', '),
    isRecord: isNewRecord,
    address: publicAddress(),
  });
}

function toPng(card) {
  return new Promise((resolve, reject) => {
    card.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('The picture could not be made'));
      }
    }, 'image/png');
  });
}

async function shareResult() {
  const button = byId('share');

  try {
    const picture = await toPng(createResultCard());
    const file = new File([picture], `zas-${game.day}.png`, { type: picture.type });

    if (await openShareMenu({ files: [file] })) {
      return;
    }

    if (await copyPicture(picture)) {
      answerOnButton(button, 'Imagem copiada');

      return;
    }

    saveFile(file);
    answerOnButton(button, 'Imagem salva');
  } catch {
    answerOnButton(button, 'Não deu para compartilhar', { isDone: false });
  }
}

/**
 * Only on touch screens, where the menu leads to the chat apps.
 * Returns whether it answered the player.
 */
async function openShareMenu(content) {
  const isTouchScreen = matchMedia('(pointer: coarse)').matches;

  if (!isTouchScreen || !navigator.canShare?.(content)) {
    return false;
  }

  try {
    await navigator.share(content);

    return true;
  } catch (error) {
    return error.name === 'AbortError'; // closing the menu is an answer too
  }
}

/** Fails without https, or where the browser cannot copy pictures. */
async function copyPicture(picture) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ [picture.type]: picture })]);

    return true;
  } catch {
    return false;
  }
}

function saveFile(file) {
  const link = document.createElement('a');

  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

const shareButtons = new Map(
  [...document.querySelectorAll('.share-button')].map((button) => [
    button,
    { label: button.querySelector('span').textContent, timer: 0 },
  ]),
);

/** The button itself tells what happened, and goes back to normal. */
function answerOnButton(button, text, { isDone = true } = {}) {
  resetShareButton(button);
  button.querySelector('span').textContent = text;
  button.classList.toggle('done', isDone);
  announce(text);
  shareButtons.get(button).timer = setTimeout(() => resetShareButton(button), ANSWER_MS);
}

function resetShareButton(button) {
  const { label, timer } = shareButtons.get(button);

  clearTimeout(timer);
  button.querySelector('span').textContent = label;
  button.classList.remove('done');
}

byId('share').addEventListener('click', shareResult);
