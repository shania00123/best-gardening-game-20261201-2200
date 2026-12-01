// Sunpatch Seasons — the garden state and every rule that changes it: planting, watering,
// harvesting, compost, the overnight growth tick, weather, market orders, the season's end.
// Soil carries between days: moisture dries by one each night, fertility drops after a
// harvest, and thirsty crops stall in dry beds — so tonight's watering decides tomorrow.

import { ACTIONS_PER_DAY, CAN_MAX, COMPOST_COST, CROP_KEYS, CROPS, CUSTOMERS, GOAL_COINS, TOTAL_DAYS, priceOf, seasonOfDay, stageOf } from './config.js';
import { createRandom } from './random.js';

export function createWorld(seed) {
  const rng = createRandom(seed);
  const beds = [];
  for (let i = 0; i < 24; i += 1) beds.push({ crop: null, growth: 0, moisture: 1, fertility: 2 });
  const seeds = {};
  const harvest = {};
  for (const key of CROP_KEYS) {
    seeds[key] = key === 'sunbean' ? 8 : key === 'frostleaf' ? 4 : 3;
    harvest[key] = 0;
  }
  const world = {
    rng, beds, seeds, harvest,
    day: 1, coins: 40, can: CAN_MAX,
    tool: 'plant', seedSel: 'sunbean',
    actions: ACTIONS_PER_DAY, phase: 'play', raining: false,
    order: null, orderDone: false,
    message: 'Sow seeds in a bed, water them, and sell the harvest. Reach 600 coins by day 28!',
    avatar: { x: 430, y: 300, tx: 430, ty: 300, facing: 1 },
    floaters: [], particles: [], sound: null,
  };
  rollWeather(world);
  rollOrder(world);
  return world;
}

export function seasonIndex(world) { return seasonOfDay(world.day); }

function rollWeather(world) { world.raining = world.rng.chance(0.28); }

function rollOrder(world) {
  const crop = world.rng.pick(CROP_KEYS);
  world.order = { customer: world.rng.pick(CUSTOMERS), crop, count: world.rng.int(2, 4), got: 0, bonus: 15 + world.rng.int(0, 20) };
  world.orderDone = false;
}

function say(world, text) { world.message = text; }

function spendAction(world) {
  world.actions -= 1;
  if (world.actions <= 0) endDay(world);
}

export function plantAt(world, index) {
  const bed = world.beds[index];
  const key = world.seedSel;
  if (bed.crop) { say(world, 'That bed is already growing.'); return; }
  if (world.seeds[key] <= 0) { say(world, `No ${CROPS[key].name} seeds left — harvest to earn coins, seeds restock each morning.`); return; }
  world.seeds[key] -= 1;
  bed.crop = key;
  bed.growth = 0;
  world.sound = 'plant';
  say(world, `Planted ${CROPS[key].name}. Water it tonight so it sprouts.`);
  spendAction(world);
}

export function waterAt(world, index) {
  const bed = world.beds[index];
  if (world.can <= 0) { say(world, 'The can is empty — click the well to refill it.'); return; }
  world.can -= 1;
  bed.moisture = Math.min(3, bed.moisture + 2);
  world.sound = 'water';
  say(world, bed.crop ? 'Watered. Moist soil grows crops overnight.' : 'Watered the empty bed — moisture carries to tomorrow.');
  spendAction(world);
}

export function harvestAt(world, index) {
  const bed = world.beds[index];
  if (!bed.crop) { say(world, 'Nothing to harvest there yet.'); return; }
  if (stageOf(bed) < 4) { say(world, `${CROPS[bed.crop].name} is not ripe yet.`); return; }
  const key = bed.crop;
  let gain = priceOf(key, world.day);
  world.harvest[key] += 1;
  bed.crop = null;
  bed.growth = 0;
  bed.fertility = Math.max(0, bed.fertility - 1);
  let note = '';
  if (world.order && !world.orderDone && world.order.crop === key) {
    world.order.got += 1;
    if (world.order.got >= world.order.count) {
      gain += world.order.bonus;
      world.orderDone = true;
      note = ` Order complete: +${world.order.bonus} bonus!`;
    }
  }
  world.coins += gain;
  world.sound = 'harvest';
  world.floaters.push({ x: 0, y: 0, text: `+${gain}`, life: 1, bed: index });
  say(world, `Sold ${CROPS[key].name} for ${gain} coins.${note}`);
  spendAction(world);
}

export function compostAt(world, index) {
  const bed = world.beds[index];
  if (bed.fertility >= 2) { say(world, 'That soil is already rich.'); return; }
  if (world.coins < COMPOST_COST) { say(world, 'Compost costs 3 coins.'); return; }
  world.coins -= COMPOST_COST;
  bed.fertility = Math.min(2, bed.fertility + 1);
  world.sound = 'plant';
  say(world, 'Compost worked in — tired soil grows at full speed again.');
  spendAction(world);
}

export function refillCan(world) {
  if (world.can >= CAN_MAX) { say(world, 'The can is already full.'); return; }
  world.can = CAN_MAX;
  world.sound = 'water';
  say(world, 'Can refilled at the well.');
}

export function applyTool(world, index) {
  if (world.phase !== 'play') return;
  if (world.tool === 'plant') plantAt(world, index);
  else if (world.tool === 'water') waterAt(world, index);
  else if (world.tool === 'harvest') harvestAt(world, index);
  else if (world.tool === 'compost') compostAt(world, index);
}

export function endDay(world) {
  if (world.phase !== 'play') return;
  for (const bed of world.beds) {
    if (bed.crop) {
      const crop = CROPS[bed.crop];
      let grow = 0;
      if (bed.moisture >= 1) {
        grow = bed.fertility > 0 ? 1 : 0.5;
        if (crop.thirsty && bed.moisture < 2) grow *= 0.5;
      }
      bed.growth = Math.min(crop.days, bed.growth + grow);
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
    if (world.raining) bed.moisture = Math.min(3, bed.moisture + 1);
  }
  world.day += 1;
  world.actions = ACTIONS_PER_DAY;
  world.can = CAN_MAX;
  for (const key of CROP_KEYS) world.seeds[key] += key === 'sunbean' ? 2 : 1;
  if (world.day > TOTAL_DAYS) {
    world.phase = 'end';
    world.sound = 'harvest';
    say(world, world.coins >= GOAL_COINS ? 'The season ends — goal reached!' : 'The season ends.');
    return;
  }
  rollWeather(world);
  rollOrder(world);
  world.sound = 'day';
  say(world, world.raining ? `Day ${world.day}: rain overnight soaked every bed.` : `Day ${world.day}: a new morning in the garden.`);
}

export function gradeOf(world) {
  if (world.coins >= 800) return 'S';
  if (world.coins >= GOAL_COINS) return 'A';
  if (world.coins >= 400) return 'B';
  if (world.coins >= 200) return 'C';
  return 'D';
}
