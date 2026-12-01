// Bloomhaven — staged screenshot scenes behind ?shot=start|play|harvest|market.
// Each scene sets the real game state (beds, crops, inventory, clock) and
// lets the real rules run forward a fixed number of steps from a fixed
// seed, so every shot is a genuine render of the running game and the same
// seed always gives the same frame.
import { STEP } from './config.js';
import { createPlayer } from './player.js';
import { updateWorld } from './world.js';

function setBed(world, index, tilled, cropType, growth, water, weed, pest) {
  const bed = world.beds[index];
  bed.tilled = tilled;
  bed.water = water;
  bed.weed = !!weed;
  bed.pest = !!pest;
  bed.crop = cropType ? { type: cropType, growth, stage: growth >= 1 ? 3 : growth >= 0.66 ? 2 : growth >= 0.33 ? 1 : 0 } : null;
  return bed;
}

/** Garden overview for the title screen: beds at every stage behind the logo. */
function stageStart(world, player) {
  setBed(world, 0, true, 'carrot', 0.12, 0.8);
  setBed(world, 1, true, 'tomato', 0.45, 0.9);
  setBed(world, 2, true, 'sunflower', 0.8, 0.7);
  setBed(world, 3, true, 'strawberry', 1, 0.4);
  setBed(world, 4, true, 'pumpkin', 0.2, 0.85);
  setBed(world, 5, true, 'carrot', 1, 0.5);
  setBed(world, 6, true, 'tomato', 0.7, 0.6);
  setBed(world, 7, true, null, 0, 0);
  setBed(world, 8, false, null, 0, 0);
  setBed(world, 9, true, 'sunflower', 0.35, 0.75);
  setBed(world, 10, true, 'strawberry', 0.9, 0.5);
  setBed(world, 11, true, 'pumpkin', 1, 0.3);
  world.day = 3;
  world.timeOfDay = 0.3;
  world.weather = 'sunny';
  world.coins = 86;
  world.seeds = { carrot: 4, tomato: 3, sunflower: 2, strawberry: 1, pumpkin: 0 };
  world.harvest = { carrot: 2, tomato: 1, sunflower: 0, strawberry: 0, pumpkin: 0 };
  world.xp = 45;
  world.level = 1;
  player.x = 700; player.y = 540;
  player.facing = 1;
  return 'title';
}

/** Mid-play: the gardener watering a tomato bed, every stage visible, full HUD. */
function stagePlay(world, player) {
  setBed(world, 0, true, 'carrot', 0.1, 0.9);
  setBed(world, 1, true, 'tomato', 0.5, 0.3);
  setBed(world, 2, true, 'sunflower', 0.75, 0.8);
  setBed(world, 3, true, 'strawberry', 1, 0.4);
  setBed(world, 4, true, 'pumpkin', 0.25, 0.9);
  setBed(world, 5, true, 'carrot', 1, 0.5);
  setBed(world, 6, true, 'tomato', 0.9, 0.6);
  setBed(world, 7, true, 'tomato', 0.4, 0.2, true);
  setBed(world, 8, true, null, 0, 0);
  setBed(world, 9, true, 'sunflower', 0.55, 0.7);
  setBed(world, 10, true, 'strawberry', 0.65, 0.45);
  setBed(world, 11, true, 'pumpkin', 1, 0.35);
  world.day = 14; // Summer, day 4
  world.timeOfDay = 0.35;
  world.weather = 'sunny';
  world.coins = 142;
  world.seasonCoins = 96;
  world.seeds = { carrot: 5, tomato: 4, sunflower: 2, strawberry: 2, pumpkin: 1 };
  world.harvest = { carrot: 3, tomato: 2, sunflower: 1, strawberry: 1, pumpkin: 0 };
  world.xp = 120;
  world.level = 2;
  world.selectedSeed = 'tomato';
  // Stand between the tomato and sunflower beds, facing the sunflower —
  // it is the nearest bed, so the hint and highlight agree with the spray.
  const bed = world.beds[1];
  player.x = bed.x + bed.w / 2 + 130;
  player.y = bed.y + bed.h / 2 + 40;
  player.facing = 1;
  player.swing = 0.7;
  return 'play';
}

/** Harvest moment: a ready pumpkin bed, basket full, coins high. */
function stageHarvest(world, player) {
  setBed(world, 0, true, 'carrot', 1, 0.4);
  setBed(world, 1, true, 'tomato', 1, 0.5);
  setBed(world, 2, true, 'sunflower', 1, 0.4);
  setBed(world, 3, true, 'strawberry', 1, 0.45);
  setBed(world, 4, true, 'pumpkin', 1, 0.3);
  setBed(world, 5, true, 'carrot', 0.7, 0.6);
  setBed(world, 6, true, 'tomato', 0.85, 0.5);
  setBed(world, 7, true, 'pumpkin', 0.45, 0.8);
  setBed(world, 8, true, null, 0, 0);
  setBed(world, 9, true, 'sunflower', 0.6, 0.7);
  setBed(world, 10, true, 'strawberry', 0.95, 0.4);
  setBed(world, 11, true, 'pumpkin', 0.3, 0.9);
  world.day = 25; // Autumn, day 5
  world.timeOfDay = 0.55;
  world.weather = 'sunny';
  world.coins = 486;
  world.seasonCoins = 288;
  world.seeds = { carrot: 2, tomato: 2, sunflower: 1, strawberry: 1, pumpkin: 2 };
  world.harvest = { carrot: 6, tomato: 5, sunflower: 3, strawberry: 4, pumpkin: 2 };
  world.xp = 340;
  world.level = 4;
  world.selectedSeed = 'pumpkin';
  // Stand just left of the ready pumpkin bed so it is the only bed in
  // interact range — the highlight and hint then agree with the harvest.
  const bed = world.beds[4];
  player.x = bed.x + bed.w / 2 - 105;
  player.y = bed.y + bed.h / 2 + 10;
  player.facing = 1;
  player.swing = 0.85;
  return 'play';
}

/** Market moment: the seed stall open, basket full, late afternoon light. */
function stageMarket(world, player) {
  setBed(world, 0, true, 'carrot', 0.4, 0.8);
  setBed(world, 1, true, 'tomato', 0.7, 0.6);
  setBed(world, 2, true, 'sunflower', 1, 0.4);
  setBed(world, 3, true, 'strawberry', 0.5, 0.7);
  setBed(world, 4, true, 'pumpkin', 0.6, 0.5);
  setBed(world, 5, true, 'carrot', 1, 0.4);
  setBed(world, 6, true, 'tomato', 0.3, 0.9);
  setBed(world, 7, true, null, 0, 0);
  setBed(world, 8, true, 'sunflower', 0.85, 0.5);
  setBed(world, 9, true, 'strawberry', 1, 0.4);
  setBed(world, 10, true, 'pumpkin', 0.2, 0.8);
  setBed(world, 11, true, 'carrot', 0.55, 0.65);
  world.day = 8; // Spring, day 8
  world.timeOfDay = 0.72;
  world.weather = 'cloudy';
  world.coins = 264;
  world.seasonCoins = 118;
  world.seeds = { carrot: 3, tomato: 2, sunflower: 1, strawberry: 0, pumpkin: 0 };
  world.harvest = { carrot: 4, tomato: 3, sunflower: 2, strawberry: 2, pumpkin: 1 };
  world.xp = 175;
  world.level = 3;
  world.selectedSeed = 'strawberry';
  player.x = 1420; player.y = 470;
  player.facing = -1;
  world.shopOpen = true;
  return 'play';
}

const STAGES = { start: stageStart, play: stagePlay, harvest: stageHarvest, market: stageMarket };

/**
 * Set the game to the named staged scene and return the screen to draw.
 * Runs the real rules forward a few fixed steps so particles and wobbles settle.
 */
export function stageShot(name, world, player) {
  const stage = STAGES[name] || stageStart;
  const screen = stage(world, player);
  world.screen = screen;
  // Let the world tick a short fixed while so growth sparkles and rain settle.
  for (let i = 0; i < 30; i += 1) updateWorld(world, STEP);
  return screen;
}
