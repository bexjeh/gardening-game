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
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', plural: 'Pumpkins',
    seedCost: 10, sell: 26, growTime: 52, unlockLevel: 4,
    seasons: ['Autumn'], colour: '#f07f13', leaf: '#4d8f2f',
    blurb: 'The big one. Slow to grow, huge to sell.',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'strawberry', 'pumpkin'];

export const SEASONS = [
  { name: 'Spring', tint: [150, 220, 160], goal: 120, sky: '#aee3f5', grass: '#7ec850' },
  { name: 'Summer', tint: [255, 225, 140], goal: 220, sky: '#8fd4f7', grass: '#69b844' },
  { name: 'Autumn', tint: [255, 190, 110], goal: 300, sky: '#f2c98f', grass: '#a8a04a' },
  { name: 'Winter', tint: [200, 215, 255], goal: 380, sky: '#cfdcef', grass: '#9db98a' },
];

export const LEVEL_XP = [0, 60, 150, 300, 500, 800];
export const XP_PLANT = 5;
export const XP_WATER = 2;
export const XP_HARVEST = 10;
export const XP_SELL = 2;

// Garden beds: 4 columns x 3 rows, each 150 x 76, with paths between them.
export const BED_W = 150;
export const BED_H = 76;
export const BED_GAP_X = 56;
export const BED_GAP_Y = 26;
export const GARDEN_X = 150;
export const GARDEN_Y = 200;

// The market stall where harvest is sold, and the pond that decorates the garden.
export const STALL = { x: 1420, y: 300, w: 170, h: 120 };
export const POND = { x: 1420, y: 700, w: 210, h: 130 };
export const HOUSE = { x: 90, y: 60, w: 190, h: 130 };

export const WEED_EVERY = 22; // seconds between weed sprouts (on a random tilled bed)
export const PEST_EVERY = 30; // seconds between pest visits (on a random growing crop)
