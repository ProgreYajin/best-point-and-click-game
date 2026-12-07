# Saltmoss Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ProgreYajin/best-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ProgreYajin/best-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

*A point-and-click tale of fog, the late post, and one stubborn gull.*

![The harbour at sundown](screenshots/1-harbour-start.jpg)

It is the night of the sixth and the fog is coming in. Tamsin, Saltmoss's night postwoman, has one
letter left to deliver: a blue envelope for Bram Oakhollow, keeper of the lighthouse. But the
lighthouse is dark, two fishing boats are still out past the rocks, and Bram can't see a thing,
because a herring gull in a paper hat has stolen his spectacles.

Light the Saltmoss Light before the boats run aground.

## Playing

Open `game/index.html` from any static server (for example `npx serve game` or
`python3 -m http.server -d game`) in desktop Chrome. No network, no install.

| Input | Does |
| --- | --- |
| Left-click floor | walk there (double-click to run) |
| Left-click a thing | walk to it and use it: take, open, read, talk |
| Right-click a thing | look at it, at once |
| Click an item in the satchel | pick it up; then click a thing (or another item) to use it there |
| Right-click an item | look at it |
| Tab (hold) | show every hotspot's name |
| H or the ? button | a hint for exactly where you are stuck |
| 1-8 | pick up the item in that slot; in a conversation, choose that reply |
| Space / Enter | skip the line being spoken |
| Arrow keys | walk |
| M | sound on/off |

The cursor tells you what a click will do before you click it: an arrow to walk, an eye to look,
a hand to take or use, a speech bubble to talk, a book to read, a direction arrow at exits, the
carried item when you hold one, a pocket watch while a scene plays out. Twinkles mark everything
you can click, and the line under the satchel always names the next thing to do.

## The story and its puzzles

Four painted places: **Saltmoss Harbour** at sundown, **the Keeper's Cottage** by its hearth,
**the Clifftop** under the striped tower, and **the Lamp Room** at the top of its 142 steps.
32 hotspots, 9 items, and puzzles you solve by following the story, not by trying everything on
everything:

- **The Admiral.** The gull guards Bram's spectacles on its nest and pecks anyone who reaches for
  them. Fenwick's barrel on the quay is chalked *FOR THE GULLS*. A sardine is a bribe.
- **Marta's number.** Bram's oil cabinet has a three-wheel lock. His logbook says the code is his
  late wife's number, "painted where the light begins"; over the lighthouse door, Marta painted
  *142 STEPS TO THE STARS*.
- **The letter.** Bram won't let anyone read his daughter's letter to him: he reads it himself
  once he has his spectacles back, learns she is on one of the boats, and hands over the key.
- **The wick and the matches.** The old wick burned down; Bram's post twine soaked in lamp oil
  makes a new one (an item combination). The matches are damp; his hearth dries them.
- **The lamp.** Marta's lighting card gives the order: wick, oil, flame, then wind the clockwork,
  "a light that does not turn is only a candle".

**Bram remembers.** When he asks whether there's any post, Tamsin can tell the truth or lie.
Lie, and he needles her about it ("Still no post for me, I suppose?") until she hands the letter
over and confesses; he brings it up again when he gives her the key, and the ending is written
differently. He also notices if she bribed the gull, opened his cabinet without asking, or
keeps coming back. He has more to say about Marta each time you ask.

## How it's made

Plain HTML, CSS and ES modules with no libraries. Every picture is painted in code on a canvas
(gradients, brush-stroke and stipple textures, soft glows), and every sound is a WebAudio
oscillator or filtered noise. The game's own source, by job:

- `game/src/main.js`: boot and the frame loop
- `game-session.js`: input to walk-then-act, hover labels, cursor choice, scene changes
- `story-state.js`: inventory, flags, and what Bram remembers
- `script-runner.js`: plays lines, choices, pauses and scene changes with snappy pacing
- `puzzles.js`: the rules for every hotspot, item use and combination
- `bram-dialogue.js`: Bram's conversation tree and memory
- `hints.js`: the objective line and the H hint
- `player-walker.js`: floor areas, depth scaling, walking
- `code-lock.js`: the brass combination lock close-up
- `ui-panels.js`, `cursor.js`, `render.js`, `title-and-ending.js`, `audio.js`, `input.js`
- `scenes/*.js`: each place's walkable floor, spawns and hotspots
- `art/*.js`: the painters, one per place, plus characters, item icons, weather and shared brushes
- `shots.js`: stages the screenshots (`?shot=1..4`) by playing the real walkthrough forward

`main.ts` hands the game in for make.fun: it copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`tools/` holds the development scripts: `take-screenshots.mjs` renders the four screenshots in
headless Chromium, and `playtest.mjs` plays the whole game from title to ending with real mouse
clicks and key presses (taking the lie-then-confess branch) and fails on any console error or
network request.

## License

MIT, see [LICENSE](LICENSE). Story, characters, art and sound are original to this game.
