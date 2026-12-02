// Bloomhaven — the garden itself: beds, crops, soil, weeds, pests, seasons,
// the day clock and the economy. Pure state plus the rules that change it;
// every rule change returns events so main.js can answer with particles
// and sound instead of this file knowing about them.
import {
  BED_GAP_X, BED_GAP_Y, BED_H, BED_W, BED_UNLOCK_LEVEL, COMPOST, CROPS, CROP_ORDER,
  DAYS_PER_SEASON, DAY_LENGTH, GARDEN_X, GARDEN_Y, HIVE_TREE, LEVEL_XP, PESTS,
  PEST_EVERY, PHASES, SEASONS, SEASONS_PER_YEAR, START_COINS, WEED_EVERY, WORLD_H,
  WORLD_W, XP_HARVEST, XP_PLANT, XP_SELL, XP_WATER,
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

export function phaseFor(level) {
  let phase = PHASES[0];
  for (const p of PHASES) if (level >= p.level) phase = p;
  return phase;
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

/** Bees from the hive tree pollinate beds nearby: they grow 25% faster. */
export function beeBoost(bed) {
  const hx = HIVE_TREE.x + HIVE_TREE.w / 2;
  const hy = HIVE_TREE.y + HIVE_TREE.h;
  const dx = bed.x + bed.w / 2 - hx;
  const dy = bed.y + bed.h / 2 - hy;
  return Math.hypot(dx, dy) < 300 ? 1.25 : 1;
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
      const index = row * 4 + col;
      beds.push({
        x: GARDEN_X + col * (BED_W + BED_GAP_X),
        y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
        w: BED_W, h: BED_H,
        tilled: false, crop: null, water: 0, weed: false, pest: null,
        wobble: 0, pop: 0, unlockLevel: BED_UNLOCK_LEVEL[index],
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
  // The flower meadow east of the garden: dense, colourful, full of bees.
  const meadow = [];
  for (let i = 0; i < 60; i += 1) {
    meadow.push({
      x: 1180 + rng() * 480,
      y: 380 + rng() * 620,
      hue: Math.floor(rng() * 5),
      size: 3 + rng() * 4,
      sway: rng() * Math.PI * 2,
    });
  }
  return {
    seed,
    rng,
    beds,
    decor,
    meadow,
    coins: START_COINS,
    seeds: { carrot: 3, tomato: 2, lettuce: 0, sunflower: 0, strawberry: 0, corn: 0, pumpkin: 0, blueberry: 0 },
    harvest: { carrot: 0, tomato: 0, lettuce: 0, sunflower: 0, strawberry: 0, corn: 0, pumpkin: 0, blueberry: 0 },
    xp: 0,
    level: 1,
    day: 1,
    timeOfDay: 0.12, // 0 = dawn, 1 = dusk
    weather: 'sunny', // sunny | cloudy | rain | drought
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
    bees: [],
    // Pip the garden cat, asleep by the pond until the gardener walks by.
    cat: { x: 1080, y: 560, tx: 1080, ty: 560, t: 0, asleep: true },
    // Marigold, the neighbour gardener, strolls the bottom path with her basket.
    marigold: { x: 200, y: 610, dir: 1, t: 0 },
    compost: { x: COMPOST.x, y: COMPOST.y },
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

export function bedLocked(world, bed) {
  return world.level < bed.unlockLevel;
}

/** What the interact key would do at this bed, in plain words for the hint line. */
export function bedAction(world, bed) {
  if (!bed) return null;
  if (bedLocked(world, bed)) return { verb: 'locked', label: `Opens at level ${bed.unlockLevel}` };
  if (!bed.tilled) return { verb: 'till', label: 'Till the soil' };
  if (bed.weed) return { verb: 'weed', label: 'Pull the weed' };
  if (bed.pest) return { verb: 'pest', label: `Shoo the ${PESTS[bed.pest].name.toLowerCase()}` };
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
  if (action.verb === 'locked' || action.verb === 'noseed') {
    events.push({ type: 'locked', x: cx, y: cy, text: action.label, colour: '#ffb3a0', sound: 'error' });
  } else if (action.verb === 'till') {
    bed.tilled = true;
    bed.wobble = 1;
    events.push({ type: 'till', x: cx, y: cy, sound: 'till' });
  } else if (action.verb === 'weed') {
    bed.weed = false;
    events.push({ type: 'weed', x: cx, y: cy, text: 'Weed pulled!', colour: '#b8e986', sound: 'weed' });
  } else if (action.verb === 'pest') {
    const name = PESTS[bed.pest].name;
    bed.pest = null;
    events.push({ type: 'pest', x: cx, y: cy, text: `${name} shooed!`, colour: '#ffd23e', sound: 'pest' });
  } else if (action.verb === 'plant') {
    const id = world.selectedSeed;
    world.seeds[id] -= 1;
    bed.crop = { type: id, growth: 0, stage: 0 };
    bed.water = 0.6;
    bed.pop = 1;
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
    events.push({ type: 'harvest', x: cx, y: cy - 20, text: `+1 ${CROPS[id].name} · ${price} 🪙`, colour: '#ffe066', sound: 'harvest', shake: 5, value: price });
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

/** Roll the weather for a new day. Drought days arrive from phase 3 on. */
export function rollWeather(world) {
  const r = world.rng();
  const droughtOk = world.level >= 3;
  if (droughtOk && r < 0.14) world.weather = 'drought';
  else if (r < 0.55) world.weather = 'sunny';
  else if (r < 0.8) world.weather = 'cloudy';
  else world.weather = 'rain';
  world.weatherTimer = 30 + world.rng() * 40;
  world.butterflies = [];
  world.bees = [];
  if (world.weather !== 'rain') {
    const n = 2 + Math.floor(world.rng() * 3);
    for (let i = 0; i < n; i += 1) {
      world.butterflies.push({
        x: 200 + world.rng() * 1200, y: 250 + world.rng() * 500,
        t: world.rng() * 10, hue: Math.floor(world.rng() * 4),
      });
    }
    for (let i = 0; i < 3; i += 1) {
      world.bees.push({
        x: HIVE_TREE.x + 20 + world.rng() * 40, y: HIVE_TREE.y + 60 + world.rng() * 40,
        t: world.rng() * 10, target: null,
      });
    }
  }
}

/** Pick a pest kind for the gardener's level: beetles early, aphids and crows later. */
function rollPestKind(world) {
  const r = world.rng();
  if (world.level >= 4 && r < 0.25) return 'crow';
  if (world.level >= 3 && r < 0.5) return 'aphid';
  return 'bug';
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

  // Weather drifts; rain slowly waters every tilled bed; drought dries them fast.
  world.weatherTimer -= dt;
  if (world.weatherTimer <= 0) {
    const r = world.rng();
    const droughtOk = world.level >= 3;
    if (droughtOk && r < 0.14) world.weather = 'drought';
    else if (r < 0.55) world.weather = 'sunny';
    else if (r < 0.8) world.weather = 'cloudy';
    else world.weather = 'rain';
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
  // Bees loop between the hive and the nearest flowering bed.
  for (const bee of world.bees) {
    bee.t += dt;
    if (!bee.target || world.rng() < dt * 0.1) {
      const flowering = world.beds.filter((b) => b.crop && b.crop.stage >= 1);
      bee.target = flowering.length > 0
        ? randPick(world.rng, flowering)
        : null;
    }
    const hx = HIVE_TREE.x + HIVE_TREE.w / 2;
    const hy = HIVE_TREE.y + HIVE_TREE.h - 20;
    const tx = bee.target ? bee.target.x + bee.target.w / 2 : hx;
    const ty = bee.target ? bee.target.y + 10 : hy;
    const dx = tx - bee.x; const dy = ty - bee.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) { bee.x += (dx / d) * 55 * dt; bee.y += (dy / d) * 55 * dt; }
    bee.x += Math.sin(bee.t * 9) * 14 * dt;
    bee.y += Math.cos(bee.t * 7) * 10 * dt;
  }

  // Pip the cat: asleep by the pond, wakes after a while and wanders the paths.
  const cat = world.cat;
  cat.t += dt;
  if (cat.asleep) {
    if (cat.t > 18) cat.asleep = false;
  } else {
    const dx = cat.tx - cat.x; const dy = cat.ty - cat.y;
    const d = Math.hypot(dx, dy);
    if (d < 12) {
      if (world.rng() < dt * 0.25) {
        cat.tx = 950 + world.rng() * 260;
        cat.ty = 540 + world.rng() * 160;
      }
    } else {
      cat.x += (dx / d) * 42 * dt;
      cat.y += (dy / d) * 42 * dt;
    }
  }

  // Marigold strolls the bottom path, basket in hand, and waves as she passes.
  const m = world.marigold;
  m.t += dt;
  m.x += m.dir * 26 * dt;
  if (m.x > 1560) m.dir = -1;
  if (m.x < 160) m.dir = 1;

  // Crops grow; water dries; a dry bed grows slowly, a wet one fast.
  // Drought dries beds three times faster; bees pollinate nearby beds.
  for (const bed of world.beds) {
    bed.wobble = Math.max(0, bed.wobble - dt * 3);
    bed.pop = Math.max(0, bed.pop - dt * 2.5);
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop.type];
    const wet = bed.water > 0.15;
    let rate = (1 / crop.growTime) * growthRate(bed.crop.type, world.day) * beeBoost(bed);
    if (bed.pest || bed.weed) rate *= 0.15;
    else if (!wet) rate *= 0.35;
    bed.crop.growth = Math.min(1, bed.crop.growth + rate * dt);
    const stage = bed.crop.growth >= 1 ? 3 : bed.crop.growth >= 0.66 ? 2 : bed.crop.growth >= 0.33 ? 1 : 0;
    if (stage !== bed.crop.stage) {
      bed.crop.stage = stage;
      bed.pop = 1;
      events.push({ type: 'grow', x: bed.x + bed.w / 2, y: bed.y + 10, sparkle: true });
    }
    const dryRate = world.weather === 'drought' ? 0.036 : 0.012;
    bed.water = Math.max(0, bed.water - dt * dryRate);
  }

  // Weeds sprout on a random tilled bed; pests visit a random growing crop.
  world.weedTimer -= dt;
  if (world.weedTimer <= 0) {
    world.weedTimer = WEED_EVERY + world.rng() * 8;
    const tilled = world.beds.filter((b) => b.tilled && !b.weed && !bedLocked(world, b));
    if (tilled.length > 0) {
      const bed = randPick(world.rng, tilled);
      bed.weed = true;
      events.push({ type: 'weedSpawn', x: bed.x + bed.w / 2, y: bed.y + 20, text: 'A weed sprouted!', colour: '#c9f29b' });
    }
  }
  world.pestTimer -= dt;
  if (world.pestTimer <= 0) {
    world.pestTimer = PEST_EVERY + world.rng() * 10;
    const growing = world.beds.filter((b) => b.crop && b.crop.growth < 1 && !b.pest && !bedLocked(world, b));
    if (growing.length > 0) {
      const bed = randPick(world.rng, growing);
      bed.pest = rollPestKind(world);
      events.push({ type: 'pestSpawn', x: bed.x + bed.w / 2, y: bed.y + 20, text: `${PESTS[bed.pest].blurb}`, colour: '#ffb3a0' });
    }
  }

  // Level ups: new beds and seeds open, and the phase turns.
  const level = levelForXp(world.xp);
  if (level > world.level) {
    const before = world.level;
    world.level = level;
    const unlockedCrops = CROP_ORDER.filter((id) => CROPS[id].unlockLevel === level);
    const unlockedBeds = world.beds.filter((b) => b.unlockLevel === level).length;
    const phase = phaseFor(level);
    const parts = [];
    if (unlockedCrops.length > 0) parts.push(`${CROPS[unlockedCrops[0]].name} seeds unlocked!`);
    if (unlockedBeds > 0) parts.push(`${unlockedBeds} new beds open!`);
    events.push({
      type: 'levelUp', x: 0, y: 0, sound: 'levelUp',
      text: `Level ${level}! ${parts.join(' ')} — ${phase.name}`,
      colour: '#ffe066',
    });
    void before;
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
