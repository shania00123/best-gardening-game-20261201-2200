// Sunpatch Seasons: fixed garden states used for screenshots and quick demos.
import { CROPS } from "./config.js";
import { createWorld } from "./world.js";

export const SHOT_NAMES = ["cover", "rain", "market", "grade"];

function setBed(world, index, cropId, growth, moisture, fertility) {
  const bed = world.beds[index];
  bed.cropId = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.fertility = fertility;
  bed.restNights = 0;
  bed.plantedDay = Math.max(1, world.day - growth);
}

function clearBeds(world) {
  for (const bed of world.beds) {
    bed.cropId = null;
    bed.growth = 0;
    bed.moisture = 1;
    bed.fertility = 2;
    bed.restNights = 0;
  }
}

export function applyShot(world, shotName) {
  const name = String(shotName || "").toLowerCase();
  if (!SHOT_NAMES.includes(name)) return world;
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
  clearBeds(world);
  if (name === "cover") buildCover(world);
  if (name === "rain") buildRain(world);
  if (name === "market") buildMarket(world);
  if (name === "grade") buildGrade(world);
  world.bannerUntil = 0;
  return world;
}

function buildCover(world) {
  world.day = 11;
  world.coins = 86;
  world.canWater = 4;
  world.tool = "can";
  world.selectedCropId = "melon";
  world.hoverBed = 5;
  world.mouseX = 470;
  world.mouseY = 300;
  world.rainToday = false;
  world.order = { cropId: "melon", need: 3, bonusEach: 6, soldToday: 1 };
  world.seeds = { pea: 3, bean: 2, melon: 1, pepper: 2, pumpkin: 1, root: 1 };
  world.basket = { pea: 2, bean: 1, melon: 2, pepper: 0, pumpkin: 0, root: 0 };
  world.stats = { planted: 14, harvested: 9, sold: 6, ordersDone: 2, earned: 92, watered: 16 };
  world.message = "Summer pays double for Mist Melon. Harvest gold pips, sell to the order.";
  world.banner = "Day 11 of 28: Summer";
  world.bannerUntil = 9999;
  setBed(world, 0, "pea", 2, 2, 2);
  setBed(world, 1, "bean", 2, 3, 3);
  setBed(world, 2, "melon", 4, 2, 2);
  setBed(world, 3, "pepper", 1, 1, 1);
  setBed(world, 4, "bean", 3, 2, 2);
  setBed(world, 5, "melon", 2, 3, 3);
  setBed(world, 6, "pea", 1, 2, 2);
  setBed(world, 7, null, 0, 1, 3);
  setBed(world, 8, "pumpkin", 3, 2, 1);
  setBed(world, 9, "melon", 3, 1, 2);
  setBed(world, 10, "bean", 1, 2, 2);
  setBed(world, 11, "root", 2, 2, 2);
  world.effects = [{ kind: "droplets", bedIndex: 5, ttl: 30, maxTtl: 36 }];
  world.floaters = [{ bedIndex: 2, text: "Ready!", color: "#3e8e5a", ttl: 50, maxTtl: 55 }];
}

function buildRain(world) {
  world.day = 5;
  world.coins = 44;
  world.canWater = 6;
  world.tool = "seed";
  world.selectedCropId = "pea";
  world.hoverBed = 6;
  world.mouseX = 120;
  world.mouseY = 390;
  world.rainToday = true;
  world.order = { cropId: "pea", need: 2, bonusEach: 6, soldToday: 0 };
  world.seeds = { pea: 2, bean: 3, melon: 2, pepper: 2, pumpkin: 1, root: 1 };
  world.basket = { pea: 1, bean: 0, melon: 0, pepper: 0, pumpkin: 0, root: 0 };
  world.stats = { planted: 6, harvested: 2, sold: 1, ordersDone: 0, earned: 16, watered: 7 };
  world.message = "Rain today: beds gain moisture. Plant Sprout Pea while Spring pays double.";
  world.banner = "Rain today: every bed gains moisture.";
  world.bannerUntil = 9999;
  setBed(world, 0, "pea", 2, 3, 2);
  setBed(world, 1, "pea", 1, 3, 2);
  setBed(world, 2, "bean", 1, 2, 2);
  setBed(world, 3, null, 0, 2, 3);
  setBed(world, 4, "melon", 1, 3, 2);
  setBed(world, 5, "pea", 0, 2, 1);
  setBed(world, 6, null, 0, 2, 2);
  setBed(world, 7, "bean", 0, 2, 2);
  setBed(world, 8, null, 0, 1, 3);
  setBed(world, 9, "pepper", 0, 2, 2);
  setBed(world, 10, null, 0, 2, 2);
  setBed(world, 11, "root", 1, 2, 2);
}

function buildMarket(world) {
  world.day = 18;
  world.coins = 132;
  world.canWater = 2;
  world.tool = "seed";
  world.selectedCropId = "pumpkin";
  world.hoverBed = 9;
  world.mouseX = 300;
  world.mouseY = 430;
  world.rainToday = false;
  world.order = { cropId: "pumpkin", need: 3, bonusEach: 6, soldToday: 1 };
  world.seeds = { pea: 1, bean: 1, melon: 0, pepper: 2, pumpkin: 2, root: 2 };
  world.basket = { pea: 0, bean: 1, melon: 1, pepper: 3, pumpkin: 2, root: 0 };
  world.stats = { planted: 24, harvested: 18, sold: 12, ordersDone: 4, earned: 168, watered: 28 };
  world.message = "Autumn doubles Pepper and Pumpkin. Sell the basket into the order.";
  world.banner = "Day 18 of 28: Autumn";
  world.bannerUntil = 9999;
  setBed(world, 0, "pepper", 4, 2, 2);
  setBed(world, 1, "pumpkin", 6, 1, 1);
  setBed(world, 2, "pepper", 3, 2, 3);
  setBed(world, 3, "root", 3, 2, 2);
  setBed(world, 4, "pumpkin", 4, 2, 2);
  setBed(world, 5, "pepper", 2, 3, 2);
  setBed(world, 6, null, 0, 1, 2);
  setBed(world, 7, "bean", 2, 1, 1);
  setBed(world, 8, "pumpkin", 2, 2, 2);
  setBed(world, 9, "pepper", 4, 2, 3);
  setBed(world, 10, "root", 4, 1, 2);
  setBed(world, 11, "melon", 2, 1, 1);
  world.floaters = [{ bedIndex: 1, text: "Ready!", color: "#3e8e5a", ttl: 50, maxTtl: 55 }];
}

function buildGrade(world) {
  world.day = 28;
  world.coins = 214;
  world.canWater = 5;
  world.tool = "seed";
  world.selectedCropId = "root";
  world.hoverBed = -1;
  world.mouseX = 512;
  world.mouseY = 320;
  world.rainToday = false;
  world.order = { cropId: "root", need: 2, bonusEach: 6, soldToday: 2 };
  world.seeds = { pea: 0, bean: 1, melon: 0, pepper: 1, pumpkin: 0, root: 1 };
  world.basket = { pea: 0, bean: 0, melon: 0, pepper: 0, pumpkin: 0, root: 1 };
  world.stats = { planted: 38, harvested: 34, sold: 31, ordersDone: 7, earned: 286, watered: 44 };
  world.over = true;
  world.finalGrade = "S";
  world.message = "Season complete. Final grade S.";
  world.banner = "Season complete";
  world.bannerUntil = 9999;
  setBed(world, 0, "root", 5, 2, 1);
  setBed(world, 1, null, 0, 1, 2);
  setBed(world, 2, "pepper", 4, 1, 1);
  setBed(world, 3, null, 0, 1, 3);
  setBed(world, 4, "pumpkin", 5, 1, 1);
  setBed(world, 5, "root", 3, 2, 2);
  setBed(world, 6, null, 0, 1, 2);
  setBed(world, 7, "bean", 3, 1, 1);
  setBed(world, 8, null, 0, 0, 2);
  setBed(world, 9, "root", 5, 2, 2);
  setBed(world, 10, null, 0, 1, 3);
  setBed(world, 11, "pea", 2, 1, 1);
}

export function listShotCrops() {
  return CROPS.map((crop) => crop.id);
}
