// crops.js — the six crops of Sunpatch Seasons: how long each takes to grow,
// what its seed costs, what its harvest sells for, and the season that loves it
// (a crop sold in its favored season pays double).

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const CROPS = [
  { id: 'pea',     name: 'Sugar Pea',    growDays: 3, seedCost: 4,  sellPrice: 9,  season: 'Spring', yield: 2, leaf: '#57a64b', deep: '#2e7d32', fruit: '#8fd07a' },
  { id: 'bean',    name: 'Runner Bean',  growDays: 4, seedCost: 6,  sellPrice: 14, season: 'Summer', yield: 2, leaf: '#3f9e57', deep: '#1f6e3a', fruit: '#4caf50' },
  { id: 'melon',   name: 'Sun Melon',    growDays: 6, seedCost: 10, sellPrice: 26, season: 'Summer', yield: 1, leaf: '#6db356', deep: '#3c7a2e', fruit: '#f4c542' },
  { id: 'pepper',  name: 'Ember Pepper', growDays: 5, seedCost: 8,  sellPrice: 20, season: 'Autumn', yield: 2, leaf: '#4d9b4d', deep: '#256b2a', fruit: '#e2483d' },
  { id: 'pumpkin', name: 'Amber Pumpkin',growDays: 7, seedCost: 12, sellPrice: 34, season: 'Autumn', yield: 1, leaf: '#5da24a', deep: '#356b26', fruit: '#f08c1e' },
  { id: 'root',    name: 'Snow Root',    growDays: 4, seedCost: 5,  sellPrice: 13, season: 'Winter', yield: 2, leaf: '#7cb668', deep: '#41763a', fruit: '#f2e3c6' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function seasonOfDay(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / 7))];
}

// The price one harvested unit fetches today: double in its favored season.
export function priceToday(crop, day) {
  return seasonOfDay(day) === crop.season ? crop.sellPrice * 2 : crop.sellPrice;
}

// Growth stage of a planted bed: 0 sprout, 1 young, 2 mature (ready to pick).
export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = cropById(bed.crop);
  if (bed.growth >= crop.growDays) return 2;
  return bed.growth >= Math.ceil(crop.growDays / 2) ? 1 : 0;
}

export const STAGE_NAMES = ['Sprout', 'Young', 'Ready'];
