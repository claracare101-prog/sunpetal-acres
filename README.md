# Sunpetal Acres

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/claracare101-prog/sunpetal-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/claracare101-prog/sunpetal-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A tiny gardening game: till 24 beds, plant six crops on different schedules,
keep them watered, and harvest when they glow gold — through four seasons,
each paying +50% for two crops and punishing one. Rain waters everything
free; weeds and pests need a click; sell the harvest at the market.

## How to play

- **Click a bed** — it does the smart thing: till, plant, water, or harvest.
- **1–6** select a seed · **W** water the nearest bed · **H** harvest it.
- **WASD / arrow keys** walk the gardener (watering can in hand).
- **Space** ends the day: watered crops grow, soil dries, weather rolls on.
- **P** pause · **M** mute.
- **Enter** starts, and moves to the next season after the season summary.

Crops: Radish (2 days), Lettuce (3), Carrot (4), Sunflower (4),
Tomato (5), Pumpkin (7). Soil moisture and fertility carry between days,
so a watered bed keeps working tomorrow.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node tests/smoke.mjs # headless logic checks
```

No build step, no network requests, no external assets — all art is drawn
in code (Canvas 2D) and all sounds are synthesised (WebAudio).
