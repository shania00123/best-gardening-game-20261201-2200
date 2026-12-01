// Sunpatch Seasons: shared constants for crops, seasons, palette and layout.
export const VIEW_W = 1024;
export const VIEW_H = 640;
export const TOTAL_DAYS = 28;
export const DAYS_PER_SEASON = 7;
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;
export const CAN_CAPACITY = 6;
export const START_COINS = 30;

export const SEASONS = [
  { name: "Spring", tint: "#eaf6df", band: "#7fb069", ink: "#2d4a22" },
  { name: "Summer", tint: "#fff3cf", band: "#e0a458", ink: "#5c3d12" },
  { name: "Autumn", tint: "#fde8d7", band: "#c96f4a", ink: "#5a2e1c" },
  { name: "Winter", tint: "#e3eef7", band: "#7aa5c4", ink: "#23405a" },
];

export const CROPS = [
  { id: "pea", name: "Sprout Pea", growDays: 2, seedCost: 3, basePrice: 8, favored: 0, leaf: "#4c9a4c", fruit: "#8fd14f", startSeeds: 4 },
  { id: "bean", name: "Sun Bean", growDays: 3, seedCost: 4, basePrice: 12, favored: 1, leaf: "#3e8e5a", fruit: "#f2c94c", startSeeds: 3 },
  { id: "melon", name: "Mist Melon", growDays: 4, seedCost: 6, basePrice: 20, favored: 1, leaf: "#2f7d6b", fruit: "#7fd1ae", startSeeds: 2 },
  { id: "pepper", name: "Ember Pepper", growDays: 4, seedCost: 5, basePrice: 18, favored: 2, leaf: "#4a7c3a", fruit: "#e4572e", startSeeds: 2 },
  { id: "pumpkin", name: "Harvest Pumpkin", growDays: 6, seedCost: 8, basePrice: 34, favored: 2, leaf: "#5b8c3e", fruit: "#f2994a", startSeeds: 1 },
  { id: "root", name: "Frost Root", growDays: 5, seedCost: 7, basePrice: 28, favored: 3, leaf: "#6a9a8b", fruit: "#d9e6f2", startSeeds: 1 },
];

export const PALETTE = {
  paper: "#fffaf0",
  panel: "#ffffff",
  panelEdge: "#d8c9a3",
  ink: "#2b2118",
  muted: "#7a6a55",
  soilDry: "#b08968",
  soilWet: "#7f5539",
  soilEdge: "#5c3d2e",
  water: "#3aa7c9",
  coin: "#e6b325",
  good: "#3e8e5a",
  warn: "#c96f4a",
  button: "#2d4a22",
  buttonText: "#fffaf0",
  buttonAlt: "#ffffff",
};

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: VIEW_W, h: 52 },
  calendar: { x: 16, y: 60, w: 640, h: 54 },
  bedsOrigin: { x: 16, y: 126 },
  bedW: 152,
  bedH: 118,
  bedGapX: 10,
  bedGapY: 10,
  sideX: 672,
  sideW: 336,
  seedTop: 126,
  seedRowH: 33,
  basketTop: 356,
  basketRowH: 22,
  well: { x: 16, y: 524, w: 150, h: 92 },
  orderCard: { x: 180, y: 524, w: 476, h: 92 },
};

export function seasonIndexForDay(day) {
  const clamped = Math.min(Math.max(day, 1), TOTAL_DAYS);
  return Math.floor((clamped - 1) / DAYS_PER_SEASON);
}

export function seasonNameForDay(day) {
  return SEASONS[seasonIndexForDay(day)].name;
}

export function cropById(cropId) {
  return CROPS.find((crop) => crop.id === cropId) || CROPS[0];
}

export function cropIndexById(cropId) {
  const found = CROPS.findIndex((crop) => crop.id === cropId);
  return found < 0 ? 0 : found;
}

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: LAYOUT.bedsOrigin.x + col * (LAYOUT.bedW + LAYOUT.bedGapX),
    y: LAYOUT.bedsOrigin.y + row * (LAYOUT.bedH + LAYOUT.bedGapY),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}

export function seedRowRect(index) {
  return { x: LAYOUT.sideX, y: LAYOUT.seedTop + 24 + index * LAYOUT.seedRowH, w: LAYOUT.sideW, h: LAYOUT.seedRowH - 4 };
}

export function basketRowRect(index) {
  return { x: LAYOUT.sideX, y: LAYOUT.basketTop + 24 + index * LAYOUT.basketRowH, w: LAYOUT.sideW, h: LAYOUT.basketRowH - 3 };
}

export function endDayButtonRect() {
  return { x: LAYOUT.sideX, y: 524, w: 160, h: 42 };
}

export function sellAllButtonRect() {
  return { x: LAYOUT.sideX + 170, y: 524, w: 166, h: 42 };
}

export function refillButtonRect() {
  return { x: LAYOUT.sideX, y: 574, w: 160, h: 42 };
}

export function buyButtonRect() {
  return { x: LAYOUT.sideX + 170, y: 574, w: 166, h: 42 };
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}
