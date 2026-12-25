<p align="center">
  <img src="src/icon.svg" width="96" alt="">
</p>

<h1 align="center">Zás</h1>

<p align="center">
  A calm fruit slicing game that installs from the browser and plays offline, with no ads, no accounts and nothing to buy.<br>
  <a href="https://luisclicio.github.io/zas-game/"><b>Play</b></a> · <a href="README.pt-BR.md">Leia em português</a>
</p>

![Three fruits sliced in one cut, on a computer](docs/screenshots/desktop-classic.png)

Zás is made of cut paper: your finger opens a slit in the table, and the fruit in its way falls in two. Cashew, jaboticaba, passion fruit, lime, orange and watermelon fly up; the bomb does too, and that one you leave alone. It plays with a finger or a mouse, on phones and computers. The game's text is in Brazilian Portuguese.

Built with plain HTML, CSS and JavaScript: no build and no dependencies.

## Features

**Modes**
- **Clássico**: three lives. A missed fruit or a sliced bomb costs one.
- **Contra o tempo**: 60 seconds to slice all you can. The bomb takes 10 points.
- **Zen**: no bombs, no score and no end.
- **Desafio do dia**: everyone gets the same fruit, new every day. Try as often as you like; the day's best counts.

**The cut**
- Three or more fruits in one cut make a combo, and score double.
- Stopping or turning back ends the cut, so scrubbing the screen gets you nowhere.
- Fruit is a little easier to hit than it looks, and the bomb a little harder.

**Results**
- Records for each mode, kept on your device.
- Share a result as a picture: through the phone's share menu, copied, or saved as a file.

**About page**
- A button to share the game, with a banner on the link.
- A word on each fruit, who made the game and where its code is.

**On your device**
- Installs from the browser, as an app with its own icon and window.
- Plays without a connection after the first visit.
- Updates by itself: a new version downloads in the background and opens on the home, never in the middle of a match.

**Comfort**
- Pauses by itself when you leave, and comes back slowly.
- The phone's back button pauses the match or closes what is open, and leaves the game only from the home.
- Sound, vibration and a reduced motion option, which starts on if your system asks for it.
- Advanced settings for the fruit's speed, the cut and the hit areas.

| Home | Combo | Bomb |
|---|---|---|
| ![Home, with one fruit for each mode](docs/screenshots/home.png) | ![Three fruits in one cut](docs/screenshots/classic.png) | ![The bomb tears the table](docs/screenshots/bomb.png) |

| Contra o tempo | Zen | Desafio do dia |
|---|---|---|
| ![The last seconds of a timed match](docs/screenshots/timed.png) | ![Zen, with no score on the table](docs/screenshots/zen.png) | ![The daily challenge's opening](docs/screenshots/daily.png) |

| New record | Records | Advanced settings |
|---|---|---|
| ![A new record](docs/screenshots/record.png) | ![The records of each mode](docs/screenshots/records.png) | ![The advanced settings](docs/screenshots/advanced.png) |

| About | The picture you share |
|---|---|
| <img src="docs/screenshots/about.png" alt="The about page, with the fruits" width="320"> | <img src="docs/screenshots/share-card.png" alt="A result of the daily challenge as a picture" width="320"> |

## Install

Open [the game](https://luisclicio.github.io/zas-game/), go to Ajustes and choose "Instalar no aparelho". On an iPhone or iPad, use Safari's share menu and "Add to Home Screen". Browsers that cannot install, such as Firefox on a computer, play it as a page.

## Run it

Open `src/index.html` in a browser. To play on a phone in the same network, serve the folder and open `http://<your computer's address>:8123`:

```sh
just play       # or: python3 -m http.server 8123 --directory src
```

## Development

[`just`](https://just.systems) lists every command. The ones used most:

```sh
just setup          # installs the tools that format and check the code
just test           # plays the game in a real browser, at three sizes, and offline
just format         # formats everything
just lint           # checks the code without changing it
just screenshots    # retakes the pictures of this page
```

The game needs none of the tools. The tests and the pictures need `python3`, `node` and [agent-browser](https://github.com/vercel-labs/agent-browser), and open visible windows: keep them in view, because browsers slow hidden ones down. Formatting Python uses [`uv`](https://docs.astral.sh/uv/).

### How it is made

- `src/`: the game, and all that is published.
- `tests/`: the checks, which run inside the page.
- `docs/`: this page's pictures, and the scripts that make them, the icons and the banner of shared links (`src/banner.png`).
- `.ui-studio/`: the mockups, generated from Python ([how](.ui-studio/README.md)).

The state lives in two objects, in `match/state.js`: `game` (the phase, the score, the clock) and `table` (the fruit, the cuts and all that is painted). In every frame, `main.js` calls `step`, which moves the match on, and `draw`, which paints it.

The files of `src/js/` are plain scripts that share one scope, in the order set in `index.html`. That keeps the game opening straight from the disk, where browsers refuse modules.

| File | What it does |
|---|---|
| `config.js` | What tunes the game: modes, rhythm, sizes, advanced settings |
| `helpers.js` | Random numbers, dates and small calculations |
| `store.js` | Records and settings, kept on the device |
| `canvas.js` | The canvas, and the brushes for pieces and text |
| `sound.js` | Paper sounds, made from noise, and vibration |
| `install.js` | Installing on the device, and turning the offline copy on |
| `main.js` | The pointer and the loop |
| `art.js` | Fruit and colours, generated by `just art`: do not edit |
| **`match/`** | |
| `state.js` | The state of the match and of the table |
| `match.js` | How a match starts, moves and ends |
| `waves.js` | Which pieces come, and the arc of each one |
| `gesture.js` | The cut, from the finger to the sliced fruit |
| `bomb.js` | The tear left by the bomb |
| `draw.js` | Paints the table |
| **`screens/`** | |
| `screens.js` | What every screen uses |
| `home.js`, `match-screen.js`, `pause.js`, `result.js`, `records.js`, `settings.js` | One screen each |
| `share-card.js`, `share.js` | The result as a picture, and how it is shared |

`src/sw.js` keeps the whole game on the device. A new file of the game has to enter its `FILES`; the tests check that none is missing. It runs only over https, so a local copy never shows old files; add `?pwa` to the address to try it.

The daily challenge has no server: each wave is drawn from the date and its number, in fractions of the table. Changing `PACE`, `startWave`, the seed or the order of `PIECE_RADIUS` changes everyone's sequence.

The records in the screenshots are fictitious.

## Publishing

Every push to `main` publishes `src/` on GitHub Pages, through `.github/workflows/pages.yml`, which also gives the offline copy its new version.

## Planned

- Music.

## License

[MIT](LICENSE). The game ships the Fredoka font, under the [SIL Open Font License](src/fonts/OFL-fredoka.txt).
