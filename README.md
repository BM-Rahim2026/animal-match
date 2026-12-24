# Felix World

**Little Adventures, Big Discoveries.** A playful, installable educational web app for young children.

## Explore the world
- Felix’s Home: care for your companion, decorate a permanent room, and follow Felix’s morning story.
- Music Land: follow and repeat little instrument sequences.
- Felix Jungle: animal head matching, feeding the animals and a new hide-and-seek game.
- Fruit Garden: put fruit halves together.
- Felix City: join vehicle fronts and backs, and try Felix's firefighter, doctor, astronaut and chef outfits, scrub, rinse and dry muddy vehicles, assemble the Magic Train, help animal friends in Little Heroes, and give Teddy a pretend toy check-up.
- Learning Tree: counting stars, matching shape shadows and finding colored objects.
- Surprise Island: tap eggs to hatch baby animals and excavate dinosaur fossils.
- Felix Playground: pop picture bubbles and help Felix prepare a cake, balloons and gift in his first birthday adventure.

- Felix Farm: listen to farm animals in Animal Sound Safari, and pack a picnic with Felix.
- Felix Café: stack ice cream scoops in the requested order and choose a topping, or follow a picture recipe to decorate a pretend pizza.
- Feelings Forest: match Felix’s expressions and hear reassuring feeling names.
- Art Studio: arrange colorful stickers on a background and save the three most recent pictures.
- Space Station: fly a rocket around a small space map, visiting the Moon and planets.
- Ocean World: choose and photograph sea friends in a pretend underwater expedition.

- Felix Market: follow a picture shopping list and count groceries into a pretend basket.
- Magic Garden: plant, water and give sunshine to little plants, then keep them in a collection. Guide butterflies to flowers and keep a butterfly journal.
- Build & Create: freely place toy blocks and customize a friendly robot, saving the most recent creations.
- Felix Railway: drive to little stations and deliver the requested picture parcel.
- Treasure Island: follow picture clues, open pretend chests and collect four treasures.
- Felix Sky Island: steer Felix’s yellow toy airplane through the clouds, collect smiling stars and land on a tropical island.

All thirty-seven games across twenty worlds are available from the world map. Tap or drag puzzle pieces, listen to instructions, or interact with Felix. Finish a round to earn stars and a collectible sticker for that activity.

The Adventure Passport awards a permanent world stamp after completing any one game in that world. It is derived from existing sticker progress, gives credit for earlier phases automatically, and shows each world’s completed-game count; every world is always available.

## Growing with children
The default adaptive setting starts with two items per game, progresses to three after two completed rounds of that game, and four after five completed rounds. The birthday and picnic stories always have three steps; the challenge level changes the number of choices and items to count. Car wash increases the number of vehicles and mud spots, ice cream increases the number of scoops, and the safari increases its animal choices. My Felix expands from two to four care activities; Music Land and Magic Train expand from two to four steps and choices. The house is intentionally free-form with all four decoration slots always accessible, and two bonus styles unlock at 12 and 24 cumulative stars without spending them. Feeling Faces and Color Garden grow from two to four choices; the morning story expands from two to four illustrated steps. Little Artist starts with two placements and grows to four, always with free choice of sticker, background and open position. Space starts with direct destination taps, then grows into step-by-step grid navigation on a larger map. Ocean photography, fossil digging and kindness missions grow from two to four discoveries or friends. Shopping grows from two single groceries to four product types with up to three copies; the pizza recipe, toy clinic, and garden grow from two to four actions or discoveries. Little Builder and Butterfly Adventure expand from two to four free placements, Train Driver from two to four cargo stops, Treasure Hunt from two to four picture clues, and the robot from two to four customizable parts and palette colors. Sky Adventure expands from two to four flight levels and stars, with a final landing and optional direct level taps. Parents can select a fixed two-, three-, or four-item level. Existing unfinished rounds resume unchanged; new rounds use the selected difficulty.

The parent area offers sound, spoken guidance, reduced animation, difficulty, installation instructions and a deliberate progress reset. No accounts, analytics, advertising, external font requests or purchases. Stars, stickers, per-game round counts, settings, care count, room colors, three recent pictures, collected plants, butterfly and treasure journals, the latest toy block and robot designs, and unfinished rounds are stored on this device in browser local storage.

## Run and install
Serve this folder over HTTP(S); no build step or dependencies. For local development:
```sh
python -m http.server 8000
```
Open the hosted page on a phone and use **Parents → Install on this device**. Android browsers may offer an installation prompt; on iPhone use Safari **Share → Add to Home Screen**.

The service worker pre-caches the app shell and original artwork for offline play after the first online visit. Spoken audio is provided by the browser/device and may depend on locally installed voices. The app launcher icon is newly branded Felix World, with 192px, 512px, Apple 180px and separate padded maskable 512px exports. All 211 resource paths are included in the offline cache list. The four original safari sounds are synthesized cartoon approximations, not animal field recordings. A picture hint is always available and appears automatically when sound is off. Music Land generates short original pitched tones through Web Audio; it is also playable visually with sound disabled. Felix has no needs that decay over time.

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
- `learning-play.js` / `learning-play.css` — feelings, color matching, sticker picture studio, and morning story
- `img/learn/` — sixteen original character-expression, color, sticker and morning-story sprites
- `quest-play.js` / `quest-play.css` — space navigation, underwater photos, fossil excavation, kindness missions and passport appearance
- `img/quests/` — sixteen original space, ocean and fossil sprites
- `life-play.js` / `life-play.css` — picture shopping, pizza decoration, toy clinic and permanent plant collection
- `img/life/` — sixteen original grocery, pizza, toy-clinic and garden sprites
- `creative-play.js` / `creative-play.css` — creative block building, train delivery, butterfly meadow, treasure discoveries and toy robot design
- `img/create/` — sixteen original toy-block, railway, butterfly, treasure and robot sprites
- `sky-play.js` / `sky-play.css` — child-paced airplane steering, star collection and island landing
- `img/sky/` — four original plane, cloud, island and smiling star sprites
- `sw.js` / `manifest.json` — offline and installable app

## Regression checks
Run `node tests/smoke.cjs` from the repository root. This dependency-free simulated-DOM smoke test checks all thirty-seven game flows, wrong/correct answers, drag event hit testing, adaptive levels, saved rounds, stickers, parent controls, new story and creative modes, existing-profile migration and offline resource paths. It does not replace real mobile/browser visual, gesture, audio or service-worker installation testing. An optional Playwright phone-sized Chromium check is included in `tests/browser.cjs`. Run it with Playwright installed and an actual Chromium browser available (e.g., `CHROMIUM_PATH=/usr/bin/chromium node tests/browser.cjs`), optionally setting `FELIX_SCREENSHOTS` to a screenshot output folder. This browser script could not execute in the current environment because its Chromium binary was missing.

The newer play modes intentionally avoid time limits and penalties: repeat outfits award a star only once per round; hiding and bubbles gently retry; the stories save intermediate balloon and picnic counts, the wash and ice cream activities save partial progress, and new care, music, train and house rounds resume as well. The home colors persist beyond a completed round. The creative studio saves unfinished work and the three most recent completed pictures locally. The expression activity matches stylized cartoon faces, not a child’s actual emotions, and treats all feelings as welcome. The morning activity is Felix’s illustrated story, not a required morning order for every child. New adventure activities preserve the rocket location, selected photo subject, dig progress and ready-to-help mission state. The Little Heroes missions are fictional everyday kindness activities, and no timer, penalty, or hazardous rescue task is involved.

Phase 7 stores shopping quantities, selected pizza topping and positions, the ready-to-check Teddy state, and each garden plot’s growth. Harvested plants persist in a four-plant collection; no plant decays. The toy clinic is fictional pretend play, not real medical guidance, and the kitchen involves only pretend cooking. Shopping has no payment or purchase interaction.

Phase 8 saves each new activity’s intermediate actions and collects unique butterflies and treasure tokens. Little Builder and robot design keep one most-recent creation on the device; no timers, payments, failure penalties, external services or new sound recordings are introduced. All three new worlds and all previous worlds remain immediately accessible.

Phase 9 introduces Felix Sky Adventure, inspired by the provided monkey-pilot clip. The game uses original illustrations rather than embedding the video. Flights have no timer, crashes, penalties or real aviation instruction. The current plane altitude, flight route and collectible progress are saved locally, including the final landing step. Reduced-motion preferences disable decorative plane and star animations.
