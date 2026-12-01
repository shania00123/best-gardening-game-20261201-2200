// Sunpatch Seasons: garden state plus planting, watering, selling and day rules.
import { BED_COUNT, CAN_CAPACITY, CROPS, START_COINS, TOTAL_DAYS, cropById, seasonIndexForDay } from "./config.js";
import { makeRng } from "./random.js";

export function createBed() {
  return { cropId: null, growth: 0, moisture: 1, fertility: 2, restNights: 0, plantedDay: 0 };
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const seeds = {};
  const basket = {};
  for (const crop of CROPS) {
    seeds[crop.id] = crop.startSeeds;
    basket[crop.id] = 0;
  }
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) beds.push(createBed());
  const world = {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    canWater: CAN_CAPACITY,
    tool: "seed",
    selectedCropId: CROPS[0].id,
    hoverBed: -1,
    mouseX: 320,
    mouseY: 300,
    beds,
    seeds,
    basket,
    rainToday: false,
    order: { cropId: CROPS[0].id, need: 2, bonusEach: 6, soldToday: 0 },
    message: "Pick a seed, click a bed to plant. Water beds, then End Day.",
    banner: "",
    bannerUntil: 0,
    effects: [],
    floaters: [],
    stats: { planted: 0, harvested: 0, sold: 0, ordersDone: 0, earned: 0, watered: 0 },
    over: false,
    finalGrade: "",
    tickCount: 0,
  };
  rollOrder(world, true);
  return world;
}

export function currentSeasonIndex(world) {
  return seasonIndexForDay(world.day);
}

export function priceOf(world, cropId) {
  const crop = cropById(cropId);
  const doubled = currentSeasonIndex(world) === crop.favored;
  return doubled ? crop.basePrice * 2 : crop.basePrice;
}

export function isDoubledNow(world, cropId) {
  return currentSeasonIndex(world) === cropById(cropId).favored;
}

export function stageOf(bed) {
  if (!bed.cropId) return "empty";
  const crop = cropById(bed.cropId);
  if (bed.growth >= crop.growDays) return "mature";
  if (bed.growth >= Math.ceil(crop.growDays / 2)) return "young";
  if (bed.growth >= 1) return "sprout";
  return "seed";
}

export function isMature(bed) {
  return Boolean(bed.cropId) && bed.growth >= cropById(bed.cropId).growDays;
}

export function selectSeed(world, cropId) {
  world.tool = "seed";
  world.selectedCropId = cropId;
  const crop = cropById(cropId);
  world.message = crop.name + " seed ready. Click an empty bed to plant.";
}

export function selectCan(world) {
  world.tool = "can";
  world.message = "Watering can in hand. Click a bed to water it.";
}

export function plantSeed(world, bedIndex) {
  if (world.over) return false;
  const bed = world.beds[bedIndex];
  if (!bed || bed.cropId) {
    world.message = "That bed is busy. Pick an empty bed.";
    return false;
  }
  const cropId = world.selectedCropId;
  if ((world.seeds[cropId] || 0) <= 0) {
    world.message = "No " + cropById(cropId).name + " seeds left. Buy one with B.";
    return false;
  }
  world.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.growth = 0;
  bed.plantedDay = world.day;
  bed.restNights = 0;
  world.stats.planted += 1;
  world.message = "Planted " + cropById(cropId).name + ". Keep the soil moist.";
  addFloater(world, bedIndex, "Planted", "#2d4a22");
  return true;
}

export function waterBed(world, bedIndex) {
  if (world.over) return false;
  const bed = world.beds[bedIndex];
  if (!bed) return false;
  if (world.canWater <= 0) {
    world.message = "Can is empty. Click the well or press R to refill.";
    return false;
  }
  if (bed.moisture >= 3) {
    world.message = "Soil is already soaked. Save the water.";
    return false;
  }
  world.canWater -= 1;
  bed.moisture = Math.min(3, bed.moisture + 1);
  world.stats.watered += 1;
  world.message = "Watered. Moisture helps crops grow overnight.";
  world.effects.push({ kind: "droplets", bedIndex, ttl: 36, maxTtl: 36 });
  return true;
}

export function harvestBed(world, bedIndex) {
  if (world.over) return false;
  const bed = world.beds[bedIndex];
  if (!bed || !isMature(bed)) return false;
  const cropId = bed.cropId;
  const yieldCount = bed.fertility >= 3 ? 2 : 1;
  world.basket[cropId] = (world.basket[cropId] || 0) + yieldCount;
  world.stats.harvested += yieldCount;
  bed.cropId = null;
  bed.growth = 0;
  bed.fertility = Math.max(0, bed.fertility - 1);
  bed.restNights = 0;
  world.message = "Harvested " + yieldCount + "x " + cropById(cropId).name + " to the basket.";
  addFloater(world, bedIndex, "+" + yieldCount + " basket", "#3e8e5a");
  world.effects.push({ kind: "sparkle", bedIndex, ttl: 30, maxTtl: 30 });
  return true;
}

export function useBed(world, bedIndex) {
  const bed = world.beds[bedIndex];
  if (!bed) return false;
  if (isMature(bed)) return harvestBed(world, bedIndex);
  if (world.tool === "can") return waterBed(world, bedIndex);
  if (!bed.cropId) return plantSeed(world, bedIndex);
  return waterBed(world, bedIndex);
}

export function buySeed(world) {
  if (world.over) return false;
  const crop = cropById(world.selectedCropId);
  if (world.coins < crop.seedCost) {
    world.message = "Not enough coins for " + crop.name + " seed.";
    return false;
  }
  world.coins -= crop.seedCost;
  world.seeds[crop.id] = (world.seeds[crop.id] || 0) + 1;
  world.message = "Bought 1x " + crop.name + " seed for " + crop.seedCost + "c.";
  return true;
}

export function refillCan(world) {
  if (world.canWater >= CAN_CAPACITY) {
    world.message = "Can is already full.";
    return false;
  }
  world.canWater = CAN_CAPACITY;
  world.message = "Refilled the can at the well.";
  return true;
}

export function sellOne(world, cropId) {
  if (world.over) return false;
  if ((world.basket[cropId] || 0) <= 0) {
    world.message = "No " + cropById(cropId).name + " in the basket yet.";
    return false;
  }
  world.basket[cropId] -= 1;
  let gain = priceOf(world, cropId);
  let bonusNote = "";
  if (world.order.cropId === cropId) {
    gain += world.order.bonusEach;
    world.order.soldToday += 1;
    bonusNote = " Order bonus included.";
    if (world.order.soldToday === world.order.need) {
      world.stats.ordersDone += 1;
      bonusNote = " Daily order complete.";
    }
  }
  world.coins += gain;
  world.stats.sold += 1;
  world.stats.earned += gain;
  world.message = "Sold " + cropById(cropId).name + " for " + gain + "c." + bonusNote;
  return true;
}

export function sellAll(world) {
  if (world.over) return false;
  let totalGain = 0;
  let totalCount = 0;
  for (const crop of CROPS) {
    while ((world.basket[crop.id] || 0) > 0) {
      const before = world.coins;
      sellOne(world, crop.id);
      totalGain += world.coins - before;
      totalCount += 1;
    }
  }
  if (totalCount === 0) {
    world.message = "Basket is empty. Harvest a mature crop first.";
    return false;
  }
  world.message = "Sold " + totalCount + " harvest for " + totalGain + "c.";
  return true;
}

export function rollOrder(world, firstDay) {
  const crop = world.rng.pick(CROPS);
  world.order = {
    cropId: crop.id,
    need: 2 + world.rng.nextInt(3),
    bonusEach: 6,
    soldToday: 0,
  };
  if (!firstDay) {
    world.banner = "Day " + world.day + ": market wants " + crop.name + ".";
    world.bannerUntil = world.tickCount + 180;
  }
}

export function endDay(world) {
  if (world.over) return false;
  for (const bed of world.beds) {
    if (bed.cropId) {
      const crop = cropById(bed.cropId);
      if (bed.moisture > 0 && bed.growth < crop.growDays) {
        const richSoil = bed.fertility > 0;
        if (richSoil || bed.moisture >= 3) bed.growth += 1;
      }
      bed.moisture = Math.max(0, bed.moisture - 1);
      bed.restNights = 0;
    } else {
      bed.restNights += 1;
      if (bed.restNights >= 2) {
        bed.fertility = Math.min(3, bed.fertility + 1);
        bed.restNights = 0;
      }
      bed.moisture = Math.max(0, bed.moisture - 1);
    }
  }
  world.day += 1;
  world.rainToday = false;
  if (world.day > TOTAL_DAYS) {
    world.over = true;
    world.finalGrade = gradeOf(world);
    world.message = "Season complete. Final grade " + world.finalGrade + ".";
    world.banner = "Season complete";
    world.bannerUntil = world.tickCount + 9999;
    return true;
  }
  if (world.rng.chance(0.25)) {
    world.rainToday = true;
    for (const bed of world.beds) bed.moisture = Math.min(3, bed.moisture + 1);
    world.banner = "Rain today: every bed gains moisture.";
    world.bannerUntil = world.tickCount + 180;
  }
  rollOrder(world, false);
  if (!world.rainToday) {
    world.banner = "Day " + world.day + " of " + TOTAL_DAYS + ".";
    world.bannerUntil = world.tickCount + 150;
  }
  world.message = "New day. Water dry beds, harvest gold pips, chase the order.";
  return true;
}

export function gradeOf(world) {
  const score = world.coins + world.stats.earned + world.stats.ordersDone * 12;
  if (score >= 260) return "S";
  if (score >= 190) return "A";
  if (score >= 130) return "B";
  if (score >= 80) return "C";
  return "D";
}

export function gradeScore(world) {
  return world.coins + world.stats.earned + world.stats.ordersDone * 12;
}

export function addFloater(world, bedIndex, text, color) {
  world.floaters.push({ bedIndex, text, color, ttl: 55, maxTtl: 55 });
}

export function tickWorld(world) {
  world.tickCount += 1;
  world.effects = world.effects.filter((effect) => {
    effect.ttl -= 1;
    return effect.ttl > 0;
  });
  world.floaters = world.floaters.filter((floater) => {
    floater.ttl -= 1;
    return floater.ttl > 0;
  });
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
  return world;
}
