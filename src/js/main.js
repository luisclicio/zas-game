'use strict';
// Starts the game: the pointer, the window's size and the loop. Loads last.

canvas.addEventListener('pointerdown', (event) => {
  const isSecondaryButton = event.pointerType === 'mouse' && event.button !== 0;

  if (isSecondaryButton) {
    return;
  }

  wakeAudio();

  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    // the pointer is already gone
  }

  fingers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY,
    time: event.timeStamp,
    movedAt: event.timeStamp,
    cut: null,
  });
});

canvas.addEventListener('pointermove', (event) => {
  const finger = fingers.get(event.pointerId);

  if (!finger) {
    return;
  }

  // the release can get lost, outside the window for example: a mouse only cuts while pressed
  const isPressed = event.pointerType === 'touch' || (event.buttons & 1) === 1;

  if (!isPressed) {
    liftFinger(event);

    return;
  }

  // a fast finger moves several times between two frames, and each step counts for the cut
  const steps = event.getCoalescedEvents?.() ?? [];

  for (const { clientX, clientY, timeStamp } of steps.length ? steps : [event]) {
    moveFinger(finger, clientX, clientY, timeStamp);
  }
});

function liftFinger(event) {
  const finger = fingers.get(event.pointerId);

  if (!finger) {
    return;
  }

  endCut(finger);
  fingers.delete(event.pointerId);
}

canvas.addEventListener('pointerup', liftFinger);
canvas.addEventListener('pointercancel', liftFinger);
canvas.addEventListener('lostpointercapture', liftFinger);
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

addEventListener('resize', () => {
  resizeTable();

  if (game.phase === 'home') {
    placeHomeFruits();
  }
});

let lastFrameAt = performance.now();

function runFrame(frameAt) {
  // after a slow frame the game slows down instead of jumping
  const seconds = clamp((frameAt - lastFrameAt) / 1000, 0, 0.034);
  const now = performance.now();

  lastFrameAt = frameAt;

  if (!game.paused) {
    step(seconds, now);
  }

  if (currentScreen === 'match') {
    updateMatchScreen();
  }

  draw(now, seconds);
  requestAnimationFrame(runFrame);
}

resizeTable();

// the score is painted with the font, so the first frame waits for it
document.fonts.load('600 40px Fredoka').finally(() => {
  goHome();
  requestAnimationFrame(runFrame);
});
