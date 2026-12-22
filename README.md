# Felix World

**Little Adventures, Big Discoveries.** A playful, installable educational web app for young children.

## Explore the world
- Felix’s Home: care for your companion and decorate a permanent room.
- Music Land: follow and repeat little instrument sequences.
- Felix Jungle: animal head matching, feeding the animals and a new hide-and-seek game.
- Fruit Garden: put fruit halves together.
- Felix City: join vehicle fronts and backs, and try Felix's firefighter, doctor, astronaut and chef outfits, scrub, rinse and dry muddy vehicles, and assemble the Magic Train.
- Learning Tree: counting stars and matching shape shadows.
- Surprise Island: tap eggs to hatch baby animals.
- Felix Playground: pop picture bubbles and help Felix prepare a cake, balloons and gift in his first birthday adventure.

- Felix Farm: listen to farm animals in Animal Sound Safari, and pack a picnic with Felix.
- Felix Café: stack ice cream scoops in the requested order and choose a topping.

All nineteen games across ten worlds are available from the world map. Tap or drag puzzle pieces, listen to instructions, or interact with Felix. Finish a round to earn stars and a collectible sticker for that activity.

## Growing with children
The default adaptive setting starts with two items per game, progresses to three after two completed rounds of that game, and four after five completed rounds. The birthday and picnic stories always have three steps; the challenge level changes the number of choices and items to count. Car wash increases the number of vehicles and mud spots, ice cream increases the number of scoops, and the safari increases its animal choices. My Felix expands from two to four care activities; Music Land and Magic Train expand from two to four steps and choices. The house is intentionally free-form with all four decoration slots always accessible, and two bonus styles unlock at 12 and 24 cumulative stars without spending them. Parents can select a fixed two-, three-, or four-item level. Existing unfinished rounds resume unchanged; new rounds use the selected difficulty.

The parent area offers sound, spoken guidance, reduced animation, difficulty, installation instructions and a deliberate progress reset. No accounts, analytics, advertising, external font requests or purchases. Stars, stickers, per-game round counts, settings, care count, room colors and unfinished rounds are stored on this device in browser local storage.

## Run and install
Serve this folder over HTTP(S); no build step or dependencies. For local development:
```sh
python -m http.server 8000
```
Open the hosted page on a phone and use **Parents → Install on this device**. Android browsers may offer an installation prompt; on iPhone use Safari **Share → Add to Home Screen**.

The service worker pre-caches the app shell and original artwork for offline play after the first online visit. Spoken audio is provided by the browser/device and may depend on locally installed voices. The original app icons are retained. All 132 resource paths are included in the offline cache list. The four original safari sounds are synthesized cartoon approximations, not animal field recordings. A picture hint is always available and appears automatically when sound is off. Music Land generates short original pitched tones through Web Audio; it is also playable visually with sound disabled. Felix has no needs that decay over time.

## Code
- `index.html` — accessible screens and dialogs
- `world.css` — responsive world, game and collection UI
- `games.js` — preserved game definitions and original artwork coordinates
- `world.js` — navigation, puzzle input, progression, settings, audio and local persistence
- `adventures.js` / `adventures.css` — four new interaction modes and their presentation
- `img/adventure/` — twelve original transparent costume, hiding-place and party sprites
- `explorations.js` / `explorations.css` — four additional interaction modes: sound safari, car wash, ice cream and picnic
- `img/play/` — twenty-four original transparent sprites
- `audio/safari/` and `scripts/generate_safari_audio.py` — four original cartoon sound effects and their generator
- `home-play.js` / `home-play.css` — monkey care, music, train patterns, and saved creative room
- `img/home/` — sixteen original transparent toy and room sprites
- `sw.js` / `manifest.json` — offline and installable app

## Regression checks
Run `node tests/smoke.cjs` from the repository root. This dependency-free simulated-DOM smoke test checks all nineteen game flows, wrong/correct answers, drag event hit testing, adaptive levels, saved rounds, stickers, parent controls, new story and creative modes, existing-profile migration and offline resource paths. It does not replace real mobile/browser visual, gesture, audio or service-worker installation testing. An optional Playwright phone-sized Chromium check is included in `tests/browser.cjs`. Run it with Playwright installed and an actual Chromium browser available (e.g., `CHROMIUM_PATH=/usr/bin/chromium node tests/browser.cjs`), optionally setting `FELIX_SCREENSHOTS` to a screenshot output folder. This browser script could not execute in the current environment because its Chromium binary was missing.

The newer play modes intentionally avoid time limits and penalties: repeat outfits award a star only once per round; hiding and bubbles gently retry; the stories save intermediate balloon and picnic counts, the wash and ice cream activities save partial progress, and new care, music, train and house rounds resume as well. The home colors persist beyond a completed round.
