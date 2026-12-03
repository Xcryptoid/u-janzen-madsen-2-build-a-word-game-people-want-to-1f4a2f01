[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Xcryptoid/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Xcryptoid/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordgrow

A word game where every word grows from the last one: use **every letter** of the
current word, add **exactly one new letter**, and you have the next word. CAT →
CART → CRATE → TRACES → CREATES. Ninety seconds on the clock, +4s per word, three
strikes, and a hint that costs 5 points and your streak.

## How to play

- Type letters to build your word, ENTER to grow the chain.
- The ghost tiles show the letters you must use, plus one empty slot for the new
  letter. Typed letters claim their ghost tiles.
- A legal word scores its length × 10 plus your streak × 5, and adds 4 seconds.
- A wrong word costs a strike and resets the streak. Three strikes ends the run.
- / (or the HINT button) reveals one legal next word for 5 points.
- ESC pauses. R starts a new run after it ends. The alphabet strip at the bottom is
  clickable, so the game plays with mouse or touch alone.

## The dictionary

`game/src/words.js` holds a hand-written dictionary of about 3,000 common English
words in buckets by length (3–12 letters), plus the helpers the game uses: `isWord`,
`isOneLetterGrowth`, and `findNext`. A move is legal only when the word is in the
dictionary and its letters are exactly the previous word's letters plus one new
letter — so the hint can never suggest a word the game would not accept. Chains
from the common start words reach 9 words and 11 letters (CAT → CART → CRATE →
CARPET → CAPTURE → CAPTURES → CAPTURERS → RECAPTURES → RECAPTURERS).

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are staged by the autopilot in `game/src/shots.js`:
`?shot=start`, `?shot=play`, `?shot=end` (each with `&seed=1` for the same frame
every time). The entrypoint `main.ts` copies `game/` and `screenshots/` to the
output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page, a canvas and a screen-reader status line.
- `game/src/main.js` — boot and the fixed-step frame loop.
- `game/src/world.js` — the rules: state, validation, scoring, clock, strikes, hints.
- `game/src/words.js` — the dictionary and the legality checks.
- `game/src/render.js` — the four screens (title, play, paused, over) on one canvas.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/shots.js` — the autopilot that stages the screenshots.
- `game/src/config.js` — tuning: field size, clock, strikes, scoring, palette keys.
- `game/src/random.js` — the seeded RNG.
- `main.ts` — the entrypoint that hands the game in.
- `serve.ts` — a tiny static server for local play.
- `shots.json` — the three screenshot scenes.
