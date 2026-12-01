// Sunpatch Seasons — shared constants: board geometry, the crop catalogue, seasons, tools.
// Data only in this module; state lives in world.js, drawing in render.js.

export const VIEW = { width: 1280, height: 720 };
export const BEDS = { cols: 6, rows: 4, x: 36, y: 118, w: 122, h: 92, gap: 14 };
export const PANEL = { x: 892, y: 84, w: 352 };
export const GOAL_COINS = 600;
export const SEASON_DAYS = 7;
export const TOTAL_DAYS = 28;
export const ACTIONS_PER_DAY = 14;
export const CAN_MAX = 6;
export const COMPOST_COST = 3;

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8ff', ground: '#5d9c48' },
  { name: 'Summer', color: '#f2c14e', sky: '#a8ddff', ground: '#6aa84f' },
  { name: 'Autumn', color: '#e07b39', sky: '#ffd9a8', ground: '#7a8c3f' },
  { name: 'Winter', color: '#7fb2e0', sky: '#d9ecff', ground: '#8fae94' },
];

// days: nights to ripen. price: base coins. bonus: season index paying double.
// thirsty crops grow at half speed unless their bed is well watered (moisture 2+).
export const CROPS = {
  sunbean:     { name: 'Sunbean',     short: 'SUN', days: 2, price: 8,  bonus: 0, thirsty: true,  leaf: '#3f9e4d', fruit: '#ffd94d', shape: 'pod' },
  frostleaf:   { name: 'Frostleaf',   short: 'FRO', days: 3, price: 14, bonus: 3, thirsty: false, leaf: '#7fd4c1', fruit: '#dff6ff', shape: 'leaf' },
  emberpepper: { name: 'Emberpepper', short: 'PEP', days: 4, price: 18, bonus: 2, thirsty: false, leaf: '#2e7d32', fruit: '#e8452c', shape: 'pepper' },
  goldengrain: { name: 'Goldengrain', short: 'GRA', days: 5, price: 26, bonus: 1, thirsty: false, leaf: '#c9a227', fruit: '#f6d365', shape: 'grain' },
  starberry:   { name: 'Starberry',   short: 'BER', days: 6, price: 38, bonus: 0, thirsty: true,  leaf: '#4a7c59', fruit: '#8e5bd6', shape: 'berry' },
  moonmelon:   { name: 'Moonmelon',   short: 'MEL', days: 7, price: 45, bonus: 1, thirsty: true,  leaf: '#357a4a', fruit: '#eef3d8', shape: 'melon' },
};
export const CROP_KEYS = Object.keys(CROPS);

export const TOOLS = [
  { id: 'plant',   name: 'Plant',   hint: 'click a bed to sow the chosen seed' },
  { id: 'water',   name: 'Water',   hint: 'click a bed to water it (refill at the well)' },
  { id: 'harvest', name: 'Harvest', hint: 'click a ripe crop to pick and sell it' },
  { id: 'compost', name: 'Compost', hint: 'click a bed to feed its soil (3 coins)' },
];

export const CUSTOMERS = ['Mara', 'Tomas', 'Priya', 'Old Fen', 'June', 'Basil'];

export function seasonOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / SEASON_DAYS));
}

export function priceOf(cropKey, day) {
  const crop = CROPS[cropKey];
  return crop.price * (seasonOfDay(day) === crop.bonus ? 2 : 1);
}

export function bedRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return { x: BEDS.x + col * (BEDS.w + BEDS.gap), y: BEDS.y + row * (BEDS.h + BEDS.gap), w: BEDS.w, h: BEDS.h };
}

// Growth stage 0 (seed) .. 4 (ripe) from fractional nights of growth.
export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  if (bed.growth >= crop.days) return 4;
  if (bed.growth >= crop.days * 0.66) return 3;
  if (bed.growth >= crop.days * 0.33) return 2;
  if (bed.growth > 0) return 1;
  return 0;
}
