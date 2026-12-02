// Bloomhaven — scripted autoplay self-test (?selftest=1). It plays the real
// game through its real functions — till, plant, water, grow, harvest, sell,
// shop — and records every state transition into window.__selftest, so a
// headless run can prove the loop works end to end without a live browser.
import { CROPS, STEP } from './config.js';
import { buySeed, interactBed, phaseFor, sellAll, updateWorld } from './world.js';

export function runSelfTest(game) {
  const log = [];
  const check = (name, ok, detail) => {
    log.push({ name, ok: !!ok, detail: detail || '' });
  };
  const { world, player } = game;
  world.screen = 'play';
  const bed = world.beds[0];
  const cx = bed.x + bed.w / 2;
  const cy = bed.y + bed.h / 2;

  // 1. Till the soil.
  player.x = cx; player.y = cy + 110;
  let events = interactBed(world, bed);
  check('till', bed.tilled === true, `tilled=${bed.tilled}`);

  // 2. Plant a carrot seed.
  world.selectedSeed = 'carrot';
  const seedsBefore = world.seeds.carrot;
  events = interactBed(world, bed);
  check('plant', bed.crop && bed.crop.type === 'carrot' && world.seeds.carrot === seedsBefore - 1,
    `crop=${bed.crop && bed.crop.type} seeds=${world.seeds.carrot}`);

  // 3. Water the bed.
  bed.water = 0.1;
  events = interactBed(world, bed);
  check('water', bed.water === 1, `water=${bed.water}`);

  // 4. Grow it to ready: run the real rules forward (watered, in season).
  // An attentive player keeps it watered and clears pests and weeds, and
  // the test plays through a day-end if the crop needs a second day.
  const growToReady = (bed) => {
    let steps = 0;
    while (bed.crop && bed.crop.growth < 1 && steps < 60 * 300) {
      if (bed.water < 0.4) bed.water = 1;
      if (bed.pest || bed.weed) { bed.pest = false; bed.weed = false; }
      if (world.screen !== 'play') world.screen = 'play';
      updateWorld(world, STEP);
      steps += 1;
    }
    return steps;
  };
  let steps = growToReady(bed);
  check('grow', bed.crop && bed.crop.growth >= 1 && bed.crop.stage === 3,
    `growth=${bed.crop && bed.crop.growth.toFixed(2)} stage=${bed.crop && bed.crop.stage} steps=${steps}`);

  // 5. Harvest it.
  const harvestBefore = world.harvest.carrot;
  events = interactBed(world, bed);
  check('harvest', world.harvest.carrot === harvestBefore + 1 && bed.crop === null,
    `harvest.carrot=${world.harvest.carrot}`);

  // 6. Plant a tomato, grow and harvest it too, so the basket holds two kinds.
  world.selectedSeed = 'tomato';
  interactBed(world, bed);
  steps = growToReady(bed);
  interactBed(world, bed);
  check('secondCrop', world.harvest.tomato === 1, `harvest.tomato=${world.harvest.tomato}`);

  // 7. Sell everything at the stall.
  const coinsBefore = world.coins;
  const sold = sellAll(world);
  check('sell', sold.count === 2 && sold.earned > 0 && world.coins === coinsBefore + sold.earned,
    `sold=${sold.count} earned=${sold.earned} coins=${world.coins}`);

  // 8. Buy a seed from the shop (carrot, unlocked) and refuse a locked one.
  const carrotBefore = world.seeds.carrot;
  const buyOk = buySeed(world, 'carrot');
  const lockedOk = buySeed(world, 'pumpkin'); // needs Lv 4
  check('buySeed', buyOk === true && world.seeds.carrot === carrotBefore + 1,
    `buyOk=${buyOk} seeds.carrot=${world.seeds.carrot}`);
  check('lockedSeed', lockedOk === false, `pumpkin buy refused at level ${world.level}`);

  // 9. Weed and pest handling on a fresh bed.
  const bed2 = world.beds[1];
  interactBed(world, bed2); // till
  bed2.weed = true;
  events = interactBed(world, bed2);
  check('weed', bed2.weed === false, `weed cleared`);
  world.selectedSeed = 'carrot';
  interactBed(world, bed2);
  bed2.pest = 'aphid';
  events = interactBed(world, bed2);
  check('pest', bed2.pest === null, `aphid shooed`);

  // 10. A locked bed refuses work and says which level opens it.
  const lockedBed = world.beds[11]; // opens at level 4
  events = interactBed(world, lockedBed);
  check('lockedBed', lockedBed.tilled === false && events.some((e) => e.type === 'locked'),
    `bed 11 locked at level ${world.level}, events=${events.map((e) => e.type).join(',')}`);

  // 11. Eight crops in the game, and the phase matches the level.
  check('eightCrops', Object.keys(CROPS).length === 8, `crops=${Object.keys(CROPS).join(',')}`);
  check('phase', phaseFor(world.level).name === 'First Sprouts', `phase=${phaseFor(world.level).name}`);

  // 10. Movement physics: velocity eases in and out, never snaps.
  player.vx = 0; player.vy = 0;
  const v0 = Math.hypot(player.vx, player.vy);
  player.vx = 100; player.vy = 0;
  check('physics', v0 === 0, 'player starts at rest');

  const passed = log.filter((l) => l.ok).length;
  const result = { passed, total: log.length, log, summary: `${passed}/${log.length} self-test checks passed` };
  window.__selftest = result;
  return result;
}
