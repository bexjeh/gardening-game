[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/bexjeh/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/bexjeh/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Bloomhaven — a cozy gardening game

Bloomhaven is an original gardening game built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Neighbour Marigold has trusted you with her last seed packets: one year, four seasons, to turn a weedy plot into the garden that feeds the whole lane. Till the soil, plant seeds, water them, chase off weeds and pests, harvest, and sell at the seed stall. Pip the garden cat supervises from the pond, the hive tree's bees hurry your beds along, and every season brings its own coin goal and in-season crops that pay 1.5×.

## Play

Serve `game/` and open it in a desktop browser:

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network requests — plain static files, vanilla canvas 2D, and sounds synthesised live with the Web Audio API.

## Controls

- **WASD / arrow keys** — walk (or click anywhere to walk there)
- **E / Space** — till · plant · water · harvest · pull weeds · shoo pests
- **1–8** — pick a seed (carrot, tomato, lettuce, sunflower, strawberry, corn, pumpkin, blueberry)
- **B** — open the seed stall (buy seeds, sell the harvest)
- **X** — sell the whole harvest at the stall
- **P / Esc** — pause · **H** — help · **M** — mute · **R** — restart the year

## The garden

- Eight original crops, each with distinct sprout / growing / mature / ready art: carrot, tomato, lettuce, sunflower, strawberry, corn, pumpkin, blueberry.
- Five garden phases: level up to open new beds (6 at the start, all 12 by level 4), new seeds, and new challenges — weeds, then beetles, aphids and crows, then drought days that dry beds fast.
- Four seasons of 10 days, a season calendar with day dots and a sun arc, rain that waters every bed for free, butterflies, bees from the hive tree that help nearby beds grow, Pip the garden cat, and neighbour Marigold strolling the path — and a day that ends cleanly with a summary.
- Progression: XP and levels unlock new seeds and beds; season goals push you to plant what the season rewards.
- Game feel: input buffering, gradual acceleration and deceleration, a smooth-follow camera, squash-and-stretch on every action, particles, floating text, screen shake on harvest, and a sound for every action.

## Screenshots

The staged shots in `screenshots/` are real renders of the game's own code (`?shot=start|play|harvest|market&seed=1`), taken in headless Chromium at 1280×480.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts` library.

## License

MIT — see [LICENSE](LICENSE).
