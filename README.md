# Sunpatch Seasons — a tiny gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/shania00123/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/shania00123/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Seasons is an original gardening game that runs in a desktop browser from static files, with no network request. Tend 24 beds across a 28-day year of four seasons: sow six crops that ripen on different schedules, keep thirsty beds wet, feed tired soil with compost, fill daily market orders, and sell into the season that pays double. Reach 600 coins before winter ends.

- **Six crops, six clocks** — Sunbeans in 2 nights, Moonmelons in 7; every bed shows its crop tag and growth pips, each crop recognisable from seed to ripe fruit.
- **Soil remembers** — moisture and fertility carry between days; dry beds stall, tired beds grow at half speed until composted.
- **Seasons set prices** — every crop pays double in its own season, named on its inventory row, so what you plant now is a bet on the calendar.
- **Daily orders** — a customer wants a set harvest each morning, with a coin bonus for delivering it.
- **Weather** — rain soaks every bed overnight; the watering can holds six charges and refills at the well.

How to play: **click a bed** to apply the selected tool, **1–4** pick Plant / Water / Harvest / Compost, **Q/E** change seed, **Space** ends the day, **WASD/arrows** move the gardener, **R** restart, **M** mute.

The game is original, written for this bounty in plain JavaScript and canvas — no libraries, no downloaded assets, no network calls. Screenshots in `screenshots/` are real renders of the game's own code, staged by `game/src/shots.js` (`?shot=cover|play|action|end&seed=20261201`) and rasterised by `tools/record-shots.mjs` + `tools/render-shots.py`.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=r27sfaxp&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
