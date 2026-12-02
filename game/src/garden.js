// garden.js — the garden itself: twelve beds, the watering can, and what
// happens when a day ends. Water and soil carry between days, so yesterday's
// watering is today's growth.

import { CROPS, cropById, seasonOfDay } from './crops.js';

export const BED_COUNT = 12;
export const CAN_CAPACITY = 4;      // waterings per full can
export const WATER_PER_POUR = 45;   // moisture one pour adds to a bed
export const LAST_DAY = 28;

function emptyBed() {
  return { crop: null, growth: 0, water: 35, soil: 70 };
}

export function newGarden(seed = 7) {
  return {
    seed,
    day: 1,
    coins: 60,
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    seeds: { pea: 3, bean: 2, melon: 1, pepper: 1, pumpkin: 1, root: 2 },
    basket: { pea: 0, bean: 0, melon: 0, pepper: 0, pumpkin: 0, root: 0 },
    can: CAN_CAPACITY,
    tool: 'plant',
    selectedSeed: 'pea',
    focusBed: 0,
    wateringBed: -1,   // bed the can is pouring on right now (for the art)
    harvestBed: -1,    // bed just picked (for the art)
    message: 'Pick a seed, then click a bed to plant it.',
    over: false,
  };
}

// Rain falls on a fixed rhythm set by the seed, so a season can be planned.
export function isRainDay(day, seed = 7) {
  return ((day * 3 + seed) % 5) === 0;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const crop = cropById(state.selectedSeed);
  if (bed.crop) return say(state, 'That bed is already planted.');
  if (state.seeds[crop.id] <= 0) return say(state, `No ${crop.name} seeds left — buy more in the seed tray.`);
  if (state.day + crop.growDays - 1 > LAST_DAY) return say(state, `${crop.name} needs ${crop.growDays} days; the season ends first.`);
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.growth = 0;
  state.wateringBed = -1;
  return say(state, `${crop.name} planted. It needs ${crop.growDays} watered days.`);
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.can <= 0) return say(state, 'The can is empty — refill it at the well.');
  state.can -= 1;
  bed.water = Math.min(100, bed.water + WATER_PER_POUR);
  state.wateringBed = bedIndex;
  return say(state, bed.crop ? 'Watered. Moist soil grows tonight.' : 'Watered the empty bed.');
}

export function refillCan(state) {
  state.can = CAN_CAPACITY;
  return say(state, 'Can refilled at the well.');
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return say(state, 'Nothing planted there yet.');
  const crop = cropById(bed.crop);
  if (bed.growth < crop.growDays) return say(state, `${crop.name} is still growing (${bed.growth}/${crop.growDays} days).`);
  state.basket[crop.id] += crop.yield;
  bed.crop = null;
  bed.growth = 0;
  bed.soil = Math.max(0, bed.soil - 10);
  state.harvestBed = bedIndex;
  state.wateringBed = -1;
  return say(state, `Picked ${crop.yield} × ${crop.name} into the basket.`);
}

// One night passes: moist beds grow, water dries, soil feeds the crop and
// rests when fallow, and rain soaks every bed.
export function endDay(state) {
  if (state.over) return state;
  const rain = isRainDay(state.day, state.seed);
  for (const bed of state.beds) {
    if (rain) bed.water = Math.min(100, bed.water + 40);
    if (bed.crop) {
      const crop = cropById(bed.crop);
      if (bed.water >= 25 && bed.growth < crop.growDays) {
        bed.growth += 1;
        bed.soil = Math.max(0, bed.soil - 8);
      }
      bed.water = Math.max(0, bed.water - 30);
    } else {
      bed.soil = Math.min(100, bed.soil + 6);
      bed.water = Math.max(0, bed.water - 15);
    }
  }
  state.wateringBed = -1;
  state.harvestBed = -1;
  if (state.day >= LAST_DAY) {
    state.over = true;
    return say(state, 'The season is over. Sell the basket for your final coins!');
  }
  state.day += 1;
  const season = seasonOfDay(state.day);
  const rainNote = isRainDay(state.day, state.seed) ? ' Rain today — every bed drinks.' : '';
  return say(state, `Day ${state.day} of ${season}.${rainNote}`);
}

function say(state, text) {
  state.message = text;
  return state;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) return say(state, `Not enough coins for a ${crop.name} seed.`);
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  return say(state, `Bought one ${crop.name} seed for ${crop.seedCost} coins.`);
}

export function basketValue(state) {
  let total = 0;
  for (const crop of CROPS) {
    total += state.basket[crop.id] * (seasonOfDay(state.day) === crop.season ? crop.sellPrice * 2 : crop.sellPrice);
  }
  return total;
}
