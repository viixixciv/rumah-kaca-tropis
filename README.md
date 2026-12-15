# Rumah Kaca Tropis — 3 Scenes, 30 Differences, 1 Glasshouse Cat

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/viixixciv/rumah-kaca-tropis/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/viixixciv/rumah-kaca-tropis/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt inside a tropical glasshouse, built for the
make.fun **Best Spot the Difference Game** bounty. Both pictures are drawn by
the same vector scene code; the right-hand panel applies only the registered
differences, so every change is a fair, named spot — the butterfly that flew
away, the cat's lost collar, the sign that points the other way.

![Cover](screenshots/1-cover.jpg)

## The game

- **3 scenes, 30 differences**: Orchid Dome in the morning (8), Fern Grotto
  while rain drums on the glass (10), and the Sunset Conservatory at golden
  hour with fireflies (12). Each scene re-lights the same glasshouse — cat,
  pond frog, sunbird, snail and all.
- **Giant counter**: a "N LEFT TO FIND" pill with progress dots sits over the
  panels; found differences get numbered golden rings in **both** pictures.
- **Full keyboard play**: arrow keys / WASD move a red crosshair, `Tab`
  switches panel, `Enter` guesses — no mouse required. Mouse/touch clicks
  work in either picture too.
- **Combo scoring**: consecutive finds multiply up to ×4; a wrong click costs
  5 seconds and breaks the chain. Clearing a scene pays a time bonus and
  earns 1–3 stars.
- **Stingy hints** (`H`): 3 / 3 / 2 per scene, each pulsing a golden ring
  around a hiding difference for −10 seconds.
- **Dew lens** (`L`): a 2.1× magnifying lens that follows mouse or crosshair
  for close work on tiny spots.
- **Sound**: soft WebAudio chimes for finds, misses and scene clears
  (mutable, no audio files).

## Controls

Mouse/touch: click a difference in either picture. Keyboard: `←↑↓→`/`WASD`
aim, `Enter` guess, `Tab` switch panel, `H` hint, `L` lens, `R` restart.

## Run it

Static, no dependencies, fully offline: serve the folder and open
`game/index.html`, or `node serve.ts` for the local dev server.
`node main.ts` writes the make.fun dossier to `/output`
(set `MAKEFUN_OUTPUT_DIR` locally). Tests: `node tests/game.test.mjs`.
Screenshots: `node tools/render-shots.mjs` (headless Chromium via CDP).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
