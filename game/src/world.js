// Bloomhaven — the garden itself: beds, crops, soil, weeds, pests, seasons,
// the day clock and the economy. Pure state plus the rules that change it;
// every rule change returns events so main.js can answer with particles
// and sound instead of this file knowing about them.
import {
  BED_GAP_X, BED_GAP_Y, BED_H, BED_W, CROPS, CROP_ORDER, DAYS_PER_SEASON,
  DAY_LENGTH, GARDEN_X, GARDEN_Y, LEVEL_XP, PEST_EVERY, SEASONS,
  SEASONS_PER_YEAR, START_COINS, WEED_EVERY, WORLD_H, WORLD_W,
  XP_HARVEST, XP_PLANT, XP_SELL, XP_WATER,
} from './config.js';
import { makeRng, randPick } from './random.js';

export function seasonIndexOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS_PER_YEAR;
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function seasonOf(day) {
  return SEASONS[seasonIndexOf(day)];
}

/** Price of one harvested crop, with the season bonus applied. */
export function cropPrice(cropId, day) {
  const crop = CROPS[cropId];
  const inSeason = crop.seasons.includes(seasonOf(day).name);
  return Math.round(crop.sell * (inSeason ? 1.5 : 0.75));
}

/** Growth speed multiplier for a crop in the current season. */
export function growthRate(cropId, day) {
  const crop = CROPS[cropId];
  return crop.seasons.includes(seasonOf(day).name) ? 1.35 : 0.7;
}

export function levelForXp(xp) {
  let level = 1;
  for (let i = 0; i < LEVEL_XP.length; i += 1) {
    if (xp >= LEVEL_XP[i]) level = i + 1;
  }
  return level;
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const beds = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      beds.push({
        x: GARDEN_X + col * (BED_W + BED_GAP_X),
        y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
        w: BED_W, h: BED_H,
        tilled: false, crop: null, water: 0, weed: false, pest: false,
        wobble: 0,
      });
    }
  }
  // A few decorative flower tufts and stones, placed once from the seed.
  const decor = [];
  for (let i = 0; i < 26; i += 1) {
    decor.push({
      x: 60 + rng() * (WORLD_W - 120),
      y: 190 + rng() * (WORLD_H - 240),
      kind: rng() < 0.6 ? 'flower' : 'stone',
      hue: Math.floor(rng() * 5),
      size: 4 + rng() * 5,
    });
  }
  return {
    seed,
    rng,
    beds,
    decor,
    coins: START_COINS,
    seeds: { carrot: 3, tomato: 2, sunflower: 0, strawberry: 0, pumpkin: 0 },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, strawberry: 0, pumpkin: 0 },
    xp: 0,
    level: 1,
    day: 1,
    timeOfDay: 0.12, // 0 = dawn, 1 = dusk
    weather: 'sunny', // sunny | cloudy | rain
    weatherTimer: 40,
    weedTimer: WEED_EVERY,
    pestTimer: PEST_EVERY,
    seasonCoins: 0, // coins earned this season (for the season goal)
    totalEarned: 0,
    totalHarvested: 0,
    totalPlanted: 0,
    dayHarvested: 0,
    dayEarned: 0,
    lastDayHarvested: 0,
    lastDayEarned: 0,
    lastSeasonCoins: 0,
    lastSeasonGoalMet: false,
    lastWasSeasonEnd: false,
    selectedSeed: 'carrot',
    shopOpen: false,
    paused: false,
    screen: 'title', // title | play | dayEnd | yearEnd
    yearDone: false,
    endless: false,
    rainDrops: [],
    butterflies: [],
    muted: false,
  };
}

/** The bed whose centre is nearest to (x, y), within `range` pixels. */
export function nearestBed(world, x, y, range) {
  let best = null;
  let bestD = range;
  for (const bed of world.beds) {
    const cx = bed.x + bed.w / 2;
    const cy = bed.y + bed.h / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) { bestD = d; best = bed; }
  }
  return best;
}

/** What the interact key would do at this bed, in plain words for the hint line. */
export function bedAction(world, bed) {
  if (!bed) return null;
  if (!bed.tilled) return { verb: 'till', label: 'Till the soil' };
  if (bed.weed) return { verb: 'weed', label: 'Pull the weed' };
  if (bed.pest) return { verb: 'pest', label: 'Shoo the pest' };
  if (!bed.crop) {
    const crop = CROPS[world.selectedSeed];
    if (world.level < crop.unlockLevel) return { verb: 'locked', label: `${crop.name} unlocks at level ${crop.unlockLevel}` };
    if ((world.seeds[world.selectedSeed] || 0) <= 0) return { verb: 'noseed', label: `No ${crop.name} seeds — buy more at the stall` };
    return { verb: 'plant', label: `Plant ${crop.name} seed` };
  }
  if (bed.crop.growth >= 1) return { verb: 'harvest', label: `Harvest ${CROPS[bed.crop.type].name}` };
  if (bed.water < 0.35) return { verb: 'water', label: `Water the ${CROPS[bed.crop.type].name}` };
  return { verb: 'wait', label: `${CROPS[bed.crop.type].name} is growing…` };
}

/**
 * Do the context action on a bed. Returns an array of events for main.js:
 * {type, x, y, text, colour, sound}.
 */
export function interactBed(world, bed) {
  const events = [];
  const action = bedAction(world, bed);
  if (!action) return events;
  const cx = bed.x + bed.w / 2;
  const cy = bed.y + bed.h / 2;
  if (action.verb === 'till') {
    bed.tilled = true;
    bed.wobble = 1;
    events.push({ type: 'till', x: cx, y: cy, sound: 'till' });
  } else if (action.verb === 'weed') {
    bed.weed = false;
    events.push({ type: 'weed', x: cx, y: cy, text: 'Weed pulled!', colour: '#b8e986', sound: 'weed' });
  } else if (action.verb === 'pest') {
    bed.pest = false;
    events.push({ type: 'pest', x: cx, y: cy, text: 'Pest shooed!', colour: '#ffd23e', sound: 'pest' });
  } else if (action.verb === 'plant') {
    const id = world.selectedSeed;
    world.seeds[id] -= 1;
    bed.crop = { type: id, growth: 0, stage: 0 };
    bed.water = 0.6;
    world.totalPlanted += 1;
    world.xp += XP_PLANT;
    events.push({ type: 'plant', x: cx, y: cy, text: `${CROPS[id].name} planted`, colour: '#b8e986', sound: 'plant' });
  } else if (action.verb === 'water') {
    bed.water = 1;
    world.xp += XP_WATER;
    events.push({ type: 'water', x: cx, y: cy, sound: 'water' });
  } else if (action.verb === 'harvest') {
    const id = bed.crop.type;
    const price = cropPrice(id, world.day);
    world.harvest[id] += 1;
    world.totalHarvested += 1;
    world.dayHarvested += 1;
    world.xp += XP_HARVEST;
    bed.crop = null;
    bed.water = 0.25;
    bed.wobble = 1;
    events.push({ type: 'harvest', x: cx, y: cy - 20, text: `+1 ${CROPS[id].name}`, colour: '#ffe066', sound: 'harvest', shake: 5, value: price });
  } else {
    events.push({ type: 'noop', x: cx, y: cy, sound: 'error' });
  }
  return events;
}

/** Sell everything in the harvest basket. Returns the coins earned. */
export function sellAll(world) {
  let earned = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = world.harvest[id] || 0;
    if (n > 0) {
      earned += n * cropPrice(id, world.day);
      world.harvest[id] = 0;
      count += n;
      world.xp += n * XP_SELL;
    }
  }
  if (earned > 0) {
    world.coins += earned;
    world.seasonCoins += earned;
    world.totalEarned += earned;
    world.dayEarned += earned;
  }
  return { earned, count };
}

/** Buy one seed of a crop. Returns true on success. */
export function buySeed(world, cropId) {
  const crop = CROPS[cropId];
  if (world.level < crop.unlockLevel) return false;
  if (world.coins < crop.seedCost) return false;
  world.coins -= crop.seedCost;
  world.seeds[cropId] = (world.seeds[cropId] || 0) + 1;
  return true;
}

/** Roll the weather for a new day. */
export function rollWeather(world) {
  const r = world.rng();
  world.weather = r < 0.55 ? 'sunny' : r < 0.8 ? 'cloudy' : 'rain';
  world.weatherTimer = 30 + world.rng() * 40;
  world.butterflies = [];
  if (world.weather !== 'rain') {
    const n = 2 + Math.floor(world.rng() * 3);
    for (let i = 0; i < n; i += 1) {
      world.butterflies.push({
        x: 200 + world.rng() * 1200, y: 250 + world.rng() * 500,
        t: world.rng() * 10, hue: Math.floor(world.rng() * 4),
      });
    }
  }
}

/** Advance the world by dt seconds. Returns events for main.js. */
export function updateWorld(world, dt) {
  const events = [];
  if (world.screen !== 'play') return events;

  // Day clock: dusk ends the day.
  world.timeOfDay += dt / DAY_LENGTH;
  if (world.timeOfDay >= 1) {
    world.timeOfDay = 1;
    endDay(world, events);
    return events;
  }

  // Weather drifts; rain slowly waters every tilled bed.
  world.weatherTimer -= dt;
  if (world.weatherTimer <= 0) {
    const r = world.rng();
    world.weather = r < 0.55 ? 'sunny' : r < 0.8 ? 'cloudy' : 'rain';
    world.weatherTimer = 30 + world.rng() * 40;
  }
  if (world.weather === 'rain') {
    for (let i = 0; i < 2; i += 1) {
      world.rainDrops.push({ x: world.rng() * WORLD_W, y: -10, speed: 420 + world.rng() * 160 });
    }
    for (const bed of world.beds) {
      if (bed.tilled) bed.water = Math.min(1, bed.water + dt * 0.05);
    }
  }
  for (let i = world.rainDrops.length - 1; i >= 0; i -= 1) {
    const d = world.rainDrops[i];
    d.y += d.speed * dt;
    if (d.y > WORLD_H) world.rainDrops.splice(i, 1);
  }
  for (const b of world.butterflies) {
    b.t += dt;
    b.x += Math.sin(b.t * 1.3) * 22 * dt;
    b.y += Math.cos(b.t * 0.9) * 14 * dt;
  }

  // Crops grow; water dries; a dry bed grows slowly, a wet one fast.
  for (const bed of world.beds) {
    bed.wobble = Math.max(0, bed.wobble - dt * 3);
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop.type];
    const wet = bed.water > 0.15;
    let rate = (1 / crop.growTime) * growthRate(bed.crop.type, world.day);
    if (bed.pest || bed.weed) rate *= 0.15;
    else if (!wet) rate *= 0.35;
    bed.crop.growth = Math.min(1, bed.crop.growth + rate * dt);
    const stage = bed.crop.growth >= 1 ? 3 : bed.crop.growth >= 0.66 ? 2 : bed.crop.growth >= 0.33 ? 1 : 0;
    if (stage !== bed.crop.stage) {
      bed.crop.stage = stage;
      events.push({ type: 'grow', x: bed.x + bed.w / 2, y: bed.y + 10, sparkle: true });
    }
    bed.water = Math.max(0, bed.water - dt * 0.012);
  }

  // Weeds sprout on a random tilled bed; pests visit a random growing crop.
  world.weedTimer -= dt;
  if (world.weedTimer <= 0) {
    world.weedTimer = WEED_EVERY + world.rng() * 8;
    const tilled = world.beds.filter((b) => b.tilled && !b.weed);
    if (tilled.length > 0) {
      const bed = randPick(world.rng, tilled);
      bed.weed = true;
      events.push({ type: 'weedSpawn', x: bed.x + bed.w / 2, y: bed.y + 20, text: 'A weed sprouted!', colour: '#c9f29b' });
    }
  }
  world.pestTimer -= dt;
  if (world.pestTimer <= 0) {
    world.pestTimer = PEST_EVERY + world.rng() * 10;
    const growing = world.beds.filter((b) => b.crop && b.crop.growth < 1 && !b.pest);
    if (growing.length > 0) {
      const bed = randPick(world.rng, growing);
      bed.pest = true;
      events.push({ type: 'pestSpawn', x: bed.x + bed.w / 2, y: bed.y + 20, text: 'A pest is nibbling!', colour: '#ffb3a0' });
    }
  }

  // Level ups.
  const level = levelForXp(world.xp);
  if (level > world.level) {
    world.level = level;
    const unlocked = CROP_ORDER.filter((id) => CROPS[id].unlockLevel === level);
    events.push({
      type: 'levelUp', x: 0, y: 0, sound: 'levelUp',
      text: unlocked.length > 0 ? `Level ${level}! ${CROPS[unlocked[0]].name} seeds unlocked!` : `Level ${level}!`,
      colour: '#ffe066',
    });
  }
  return events;
}

/** Wrap up a day: season rollover, goal check, and the day-end screen. */
function endDay(world, events) {
  const season = seasonOf(world.day);
  const goalMet = world.seasonCoins >= season.goal;
  const wasSeasonEnd = dayInSeason(world.day) === DAYS_PER_SEASON;
  // Snapshot the day's numbers before resetting them — the day-end screen reads these.
  world.lastDayHarvested = world.dayHarvested;
  world.lastDayEarned = world.dayEarned;
  world.lastSeasonCoins = world.seasonCoins;
  world.lastSeasonGoalMet = goalMet;
  world.lastWasSeasonEnd = wasSeasonEnd;
  world.day += 1;
  world.timeOfDay = 0.08;
  world.dayHarvested = 0;
  world.dayEarned = 0;
  if (wasSeasonEnd) {
    world.seasonCoins = 0;
    events.push({ type: 'season', x: 0, y: 0, sound: 'season', text: `Welcome to ${seasonOf(world.day).name}!`, colour: '#ffe066' });
  }
  rollWeather(world);
  if (world.day > DAYS_PER_SEASON * SEASONS_PER_YEAR && !world.endless) {
    world.yearDone = true;
    world.screen = 'yearEnd';
    events.push({ type: 'yearEnd', sound: 'season' });
  } else {
    world.screen = 'dayEnd';
    events.push({ type: 'dayEnd', sound: 'dayEnd', goalMet });
  }
}
