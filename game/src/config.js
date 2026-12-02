// Bloomhaven — configuration: crops, seasons, economy and world layout.
// Every value here is original to this game; tune it and the whole garden shifts.
export const VIEW_W = 1280;
export const VIEW_H = 480;
export const WORLD_W = 1720;
export const WORLD_H = 1080;
export const DAY_LENGTH = 100; // seconds of play in one in-game day
export const DAYS_PER_SEASON = 10;
export const SEASONS_PER_YEAR = 4;
export const START_COINS = 30;
export const STEP = 1 / 60; // fixed timestep

// Growth stages: 0 sprout, 1 growing, 2 mature, 3 ready to harvest.
export const STAGE_NAMES = ['Sprout', 'Growing', 'Mature', 'Ready!'];

// The garden's five phases: each level opens more of the garden — more beds,
// more crops, tougher pests — so the year has a visible arc from first
// sprouts to a master's garden.
export const PHASES = [
  { level: 1, name: 'First Sprouts', blurb: 'Till the first beds and learn the seasons.' },
  { level: 2, name: 'Busy Beds', blurb: 'More beds, more seeds — and the first weeds.' },
  { level: 3, name: 'Pest Season', blurb: 'Aphids, crows and drought days test the garden.' },
  { level: 4, name: 'Autumn Harvest', blurb: 'Every bed open; the big crops pay off.' },
  { level: 5, name: "Master's Year", blurb: 'Golden hours, rare berries, a garden in full bloom.' },
];
export function phaseFor(level) {
  let phase = PHASES[0];
  for (const p of PHASES) if (level >= p.level) phase = p;
  return phase;
}
// Which level unlocks each bed (index 0..11): six beds at the start, the
// rest open as the gardener levels up.
export const BED_UNLOCK_LEVEL = [1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4];

export const CROPS = {
  carrot: {
    id: 'carrot', name: 'Carrot', plural: 'Carrots',
    seedCost: 4, sell: 9, growTime: 26, unlockLevel: 1,
    seasons: ['Spring', 'Autumn'], colour: '#e8703a', leaf: '#4d9b3a',
    blurb: 'Quick and hardy. Loves cool soil.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', plural: 'Tomatoes',
    seedCost: 6, sell: 14, growTime: 34, unlockLevel: 1,
    seasons: ['Summer'], colour: '#e23b2e', leaf: '#3f8f2f',
    blurb: 'Sun-hungry and generous.',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', plural: 'Lettuces',
    seedCost: 3, sell: 7, growTime: 18, unlockLevel: 2,
    seasons: ['Spring'], colour: '#7ec850', leaf: '#5aa844',
    blurb: 'Crisp, quick, and always thirsty.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', plural: 'Sunflowers',
    seedCost: 5, sell: 12, growTime: 30, unlockLevel: 2,
    seasons: ['Summer'], colour: '#f2b705', leaf: '#3f8f2f',
    blurb: 'Tall, bright, and always turning to the sun.',
  },
  strawberry: {
    id: 'strawberry', name: 'Strawberry', plural: 'Strawberries',
    seedCost: 8, sell: 18, growTime: 38, unlockLevel: 3,
    seasons: ['Spring', 'Summer'], colour: '#e8386a', leaf: '#2f7d33',
    blurb: 'Sweet, slow, and worth the wait.',
  },
  corn: {
    id: 'corn', name: 'Corn', plural: 'Corn',
    seedCost: 7, sell: 16, growTime: 40, unlockLevel: 3,
    seasons: ['Summer'], colour: '#f2c230', leaf: '#4d9b3a',
    blurb: 'Tall stalks, golden ears, summer on a cob.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', plural: 'Pumpkins',
    seedCost: 10, sell: 26, growTime: 52, unlockLevel: 4,
    seasons: ['Autumn'], colour: '#f07f13', leaf: '#4d8f2f',
    blurb: 'The big one. Slow to grow, huge to sell.',
  },
  blueberry: {
    id: 'blueberry', name: 'Blueberry', plural: 'Blueberries',
    seedCost: 9, sell: 22, growTime: 46, unlockLevel: 4,
    seasons: ['Autumn'], colour: '#5b6ee1', leaf: '#2f7d33',
    blurb: 'A brambly bush heavy with blue berries.',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'lettuce', 'sunflower', 'strawberry', 'corn', 'pumpkin', 'blueberry'];

export const SEASONS = [
  { name: 'Spring', tint: [150, 220, 160], goal: 120, sky: '#aee3f5', grass: '#7ec850' },
  { name: 'Summer', tint: [255, 225, 140], goal: 220, sky: '#8fd4f7', grass: '#69b844' },
  { name: 'Autumn', tint: [255, 190, 110], goal: 300, sky: '#f2c98f', grass: '#a8a04a' },
  { name: 'Winter', tint: [200, 215, 255], goal: 380, sky: '#cfdcef', grass: '#9db98a' },
];

export const LEVEL_XP = [0, 60, 150, 300, 500, 800, 1200];
export const XP_PLANT = 5;
export const XP_WATER = 2;
export const XP_HARVEST = 10;
export const XP_SELL = 2;

// Garden beds: 4 columns x 3 rows, each 140 x 76, with paths between them.
// The whole garden, house, stall and pond fit inside one 1280x480 frame so
// every screenshot shows the garden at its best.
export const BED_W = 140;
export const BED_H = 76;
export const BED_GAP_X = 34;
export const BED_GAP_Y = 28;
export const GARDEN_X = 250;
export const GARDEN_Y = 214;

// The market stall where harvest is sold, the pond that decorates the
// garden, the gardener's house, and the beehive tree that draws the bees.
export const STALL = { x: 950, y: 210, w: 170, h: 120 };
export const POND = { x: 950, y: 400, w: 200, h: 120 };
export const HOUSE = { x: 40, y: 220, w: 180, h: 130 };
export const HIVE_TREE = { x: 1190, y: 190, w: 70, h: 150 };
export const COMPOST = { x: 40, y: 420, w: 90, h: 60 };
export const SCARECROW = { x: 1240, y: 560 };

export const WEED_EVERY = 22; // seconds between weed sprouts (on a random tilled bed)
export const PEST_EVERY = 30; // seconds between pest visits (on a random growing crop)

// Pest kinds: what visits depends on the gardener's level (phase).
export const PESTS = {
  bug: { name: 'Beetle', colour: '#7b4bd6', blurb: 'A beetle is nibbling!' },
  aphid: { name: 'Aphids', colour: '#7ec850', blurb: 'Aphids on the leaves!' },
  crow: { name: 'Crow', colour: '#3a2b1c', blurb: 'A crow is eyeing the crop!' },
};
