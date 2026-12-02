// shots.js — deterministic screenshot states (?shot=cover|water|grow|market
// &seed=7). The same twelve beds progress through the four shots, so growth
// between screenshots is real: sprouts become young plants, young plants
// become harvests, and the basket fills.

import { newGarden } from './garden.js';

// [cropId, growthDays, water, soil] per bed; null crop = resting bed.
const COVER_BEDS = [
  ['pea', 3, 70, 62], ['bean', 2, 64, 66], ['melon', 1, 58, 74], ['pepper', 2, 66, 68],
  ['pumpkin', 1, 60, 76], ['root', 4, 72, 60], ['pea', 1, 30, 72], ['bean', 1, 55, 74],
  ['melon', 3, 68, 64], [null, 0, 40, 88], ['pepper', 1, 57, 72], ['root', 2, 63, 68],
];

function applyBeds(state, plan) {
  state.beds = plan.map(([crop, growth, water, soil]) => ({ crop, growth, water, soil }));
  return state;
}

function coverState(seed) {
  const s = applyBeds(newGarden(seed), COVER_BEDS);
  s.day = 9; // early Summer
  s.coins = 84;
  s.can = 3;
  s.tool = 'water';
  s.selectedSeed = 'bean';
  s.focusBed = 6;
  s.wateringBed = 6; // can mid-pour over the young peas
  s.seeds = { pea: 2, bean: 2, melon: 1, pepper: 1, pumpkin: 0, root: 1 };
  s.basket = { pea: 2, bean: 0, melon: 0, pepper: 0, pumpkin: 0, root: 1 };
  s.message = 'Watering the peas — moist beds grow tonight.';
  return s;
}

function waterState(seed) {
  const s = coverState(seed);
  s.day = 11; // rain day for seed 7
  s.can = 2;
  s.focusBed = 2;
  s.wateringBed = 2; // topping up the melon sprout under the rain
  for (const bed of s.beds) bed.water = Math.min(100, bed.water + 34);
  s.beds[6].growth = 2; s.beds[2].growth = 2; s.beds[7].growth = 2;
  s.message = 'Rain today — every bed drinks, and the can tops up the melon.';
  return s;
}

function growState(seed) {
  const s = applyBeds(newGarden(seed), [
    ['pea', 3, 58, 54], ['bean', 4, 66, 58], ['melon', 4, 70, 60], ['pepper', 5, 64, 56],
    ['pumpkin', 4, 62, 64], [null, 0, 48, 52], ['pea', 3, 60, 60], ['bean', 3, 58, 62],
    ['melon', 5, 72, 54], ['root', 2, 56, 78], ['pepper', 4, 59, 60], ['root', 4, 65, 56],
  ]);
  s.day = 13;
  s.coins = 121;
  s.can = 4;
  s.tool = 'harvest';
  s.focusBed = 5;
  s.harvestBed = 5; // the Snow Root bed was just picked
  s.seeds = { pea: 1, bean: 1, melon: 0, pepper: 1, pumpkin: 0, root: 2 };
  s.basket = { pea: 2, bean: 0, melon: 0, pepper: 0, pumpkin: 0, root: 3 };
  s.message = 'Picked 2 × Snow Root into the basket. Beans and peppers are Ready!';
  return s;
}

function marketState(seed) {
  const s = applyBeds(newGarden(seed), [
    ['pea', 3, 52, 46], ['bean', 4, 55, 48], ['melon', 6, 60, 44], ['pepper', 5, 58, 42],
    ['pumpkin', 7, 62, 40], ['root', 4, 66, 44], ['pea', 3, 50, 50], ['bean', 4, 54, 46],
    ['melon', 6, 61, 42], ['root', 4, 64, 46], ['pepper', 5, 57, 44], ['root', 4, 63, 42],
  ]);
  s.day = 28;
  s.coins = 312;
  s.can = 4;
  s.tool = 'harvest';
  s.focusBed = 4;
  s.seeds = { pea: 0, bean: 0, melon: 0, pepper: 0, pumpkin: 0, root: 0 };
  s.basket = { pea: 4, bean: 4, melon: 2, pepper: 4, pumpkin: 1, root: 4 };
  s.message = 'Final market day — sell the full basket for the season payoff!';
  return s;
}

export function shotState(name, seed = 7) {
  if (name === 'cover') return coverState(seed);
  if (name === 'water') return waterState(seed);
  if (name === 'grow') return growState(seed);
  if (name === 'market') return marketState(seed);
  return null;
}
