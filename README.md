# Felix World

**Little Adventures, Big Discoveries.** A playful, installable educational web app for young children.

## Explore the world
- Felix Jungle: animal head matching and feeding the animals.
- Fruit Garden: put fruit halves together.
- Felix City: join vehicle fronts and backs.
- Learning Tree: counting stars and matching shape shadows.
- Surprise Island: tap eggs to hatch baby animals.

Every game is available from the world map. Tap or drag puzzle pieces, listen to instructions, or interact with Felix. Finish a round to earn stars and a collectible sticker for that activity.

## Growing with children
The default adaptive setting starts with two items per game, progresses to three after two completed rounds of that game, and four after five completed rounds. Parents can select a fixed two-, three-, or four-item level. Existing unfinished rounds resume unchanged; new rounds use the selected difficulty.

The parent area offers sound, spoken guidance, reduced animation, difficulty, installation instructions and a deliberate progress reset. No accounts, analytics, advertising, external font requests or purchases. Stars, stickers, per-game round counts, settings and unfinished rounds are stored on this device in browser local storage.

## Run and install
Serve this folder over HTTP(S); no build step or dependencies. For local development:
```sh
python -m http.server 8000
```
Open the hosted page on a phone and use **Parents → Install on this device**. Android browsers may offer an installation prompt; on iPhone use Safari **Share → Add to Home Screen**.

The service worker pre-caches the app shell and original artwork for offline play after the first online visit. Spoken audio is provided by the browser/device and may depend on locally installed voices. The original app icons are retained.

## Code
- `index.html` — accessible screens and dialogs
- `world.css` — responsive world, game and collection UI
- `games.js` — preserved game definitions and original artwork coordinates
- `world.js` — navigation, puzzle input, progression, settings, audio and local persistence
- `sw.js` / `manifest.json` — offline and installable app

## Regression checks
Run `node tests/smoke.cjs` from the repository root. This dependency-free simulated-DOM smoke test checks all seven game flows, wrong/correct answers, drag event hit testing, adaptive levels, saved rounds, stickers, parent controls and offline resource paths. It does not replace real mobile/browser visual, gesture, audio or service-worker installation testing.
