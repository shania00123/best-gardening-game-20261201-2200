# Sunpatch Seasons

![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/shania00123/best-gardening-game-20261201-2200/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/shania00123/best-gardening-game-20261201-2200/reward.svg)

A complete gardening game for the make.fun bounty
[Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200).

Tend twelve beds through a 28-day year — Spring, Summer, Autumn, Winter.
Plant six crops that pay off on different schedules, keep the soil moist with
a watering can you refill at the well, watch water and soil carry between
days, fill the daily market order for a bonus, and sell your harvest basket
when the season rewards it: a crop sold in its favored season pays double.

## Play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and open
http://localhost:8080. Mouse and keyboard: click a bed to use the current
tool; keys 1–6 pick a seed, P/W/H switch tools, R refills the can, S sells
the basket, E ends the day, arrows move between beds, Enter acts.

## Layout

- `game/` — the game as static files (no network, no build step), split by
  job: `src/crops.js`, `src/garden.js`, `src/market.js`, `src/render.js`,
  `src/input.js`, `src/shots.js`, `src/main.js`, plus `index.html` and
  `style.css`.
- `screenshots/` — four real renders of the game (cover, watering, growth,
  market payoff).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
  Local check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
