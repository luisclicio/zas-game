// Sets up one scene of the real game, with fictitious records, and freezes it for the picture.
// screenshots.sh runs this function inside the page, with the scene's name.

async (sceneName) => {
  const DAY = '2026-12-25';

  const RECORDS = {
    best: { classic: 342, timed: 187 },
    when: { classic: '2026-12-07', timed: '2026-12-19' },
    zen: 1204,
    played: 9,
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // ---------- setting the table, in fractions of its size ----------

  function putPiece(kind, x, y, rotation = 0.2) {
    table.pieces.push({
      kind,
      x: x * table.width,
      y: y * table.height,
      vx: 0,
      vy: 0,
      gravity: 0,
      radius: PIECE_RADIUS[kind] * table.scale,
      rotation,
      spin: 0,
      still: true,
    });
  }

  function touch(type, x, y) {
    const place = { clientX: x * table.width, clientY: y * table.height };
    const event = new PointerEvent(type, { pointerId: 7, pointerType: 'touch', ...place });

    canvas.dispatchEvent(event);
  }

  async function swipe(from, to) {
    touch('pointerdown', from.x, from.y);

    for (let step = 1; step <= 20; step++) {
      const along = step / 20;

      touch('pointermove', from.x + (to.x - from.x) * along, from.y + (to.y - from.y) * along);
      await wait(3);
    }

    touch('pointerup', to.x, to.y);
  }

  function startMatchWith(mode, state = {}) {
    restart(mode);
    Object.assign(game, { ruleUntil: 0, nextWaveAt: Infinity, ...state });
  }

  /** Three fruits in one cut, and others around it. */
  async function sliceThree({ hasBomb = true } = {}) {
    const isWide = table.width > table.height;

    if (isWide) {
      putPiece('watermelon', 0.4, 0.76);
      putPiece('orange', 0.5, 0.62);
      putPiece('passionfruit', 0.6, 0.48);
      putPiece('cashew', 0.24, 0.56, -0.2);
      putPiece('lime', 0.77, 0.62, 0.3);

      if (hasBomb) {
        putPiece('bomb', 0.71, 0.85, 0.1);
      }

      await swipe({ x: 0.325, y: 0.865 }, { x: 0.665, y: 0.389 });
    } else {
      putPiece('watermelon', 0.27, 0.67);
      putPiece('orange', 0.53, 0.54);
      putPiece('passionfruit', 0.77, 0.42);
      putPiece('cashew', 0.15, 0.45, -0.2);
      putPiece('lime', 0.78, 0.64, 0.3);

      if (hasBomb) {
        putPiece('bomb', 0.6, 0.83, 0.1);
      }

      await swipe({ x: 0.07, y: 0.77 }, { x: 0.93, y: 0.34 });
    }

    // moves the match itself, since the browser may stop animating a hidden window
    const lastCutAt = table.halves.at(-1).cutAt;

    while (game.clock - lastCutAt < 90) {
      step(0.01, performance.now());
    }
  }

  // ---------- the scenes ----------

  const scenes = {
    home: () => wait(150),

    classic: async () => {
      startMatchWith('classic', { score: 122, lives: 2 });
      await sliceThree();
    },

    bomb: async () => {
      startMatchWith('classic', { score: 128, lives: 2 });
      putPiece('cashew', 0.2, 0.46, -0.2);
      putPiece('lime', 0.24, 0.8, 0.3);
      putPiece('bomb', 0.58, 0.62, 0.1);
      await swipe({ x: 0.12, y: 0.72 }, { x: 0.58, y: 0.62 });
      await wait(330);
    },

    timed: async () => {
      startMatchWith('timed', { score: 85, startedAt: game.clock - 52400 });
      await sliceThree();
    },

    zen: async () => {
      startMatchWith('zen');
      await sliceThree({ hasBomb: false });
    },

    daily: async () => {
      restart('daily');
      await wait(150);
    },

    record: async () => {
      clearTable();
      Object.assign(game, { phase: 'over', mode: 'classic', day: DAY });
      Object.assign(game, { score: 361, fruits: 268, comboBonus: 93, bestCombo: 5 });
      showResult({ previous: RECORDS.best.classic, isRecord: true });
      await wait(1300);
    },

    records: () => {
      store.daily = { day: today(), best: 156 };
      showRecords();
    },

    about: async () => {
      showAbout();
      await wait(150);
    },

    advanced: async () => {
      openSettings();
      byId('advancedButton').click();
      await wait(150);
    },

    card: () => {
      const card = drawCard({
        title: MODES.daily.name,
        note: formatDay(DAY),
        score: 156,
        stats: '118 frutas, maior combo 5',
        isRecord: false,
        address: 'luisclicio.github.io/zas-game',
      });

      return card.toDataURL('image/png');
    },
  };

  // ---------- taking one ----------

  for (const dialog of document.querySelectorAll('dialog[open]')) {
    dialog.close('leave');
  }

  await wait(60);
  Object.assign(store, emptyRecords(), RECORDS);
  goHome();

  const result = await scenes[sceneName]();

  document.activeElement?.blur(); // no focus ring in the pictures
  await wait(30);
  game.paused = true;
  draw(performance.now(), 0);

  return result;
};
