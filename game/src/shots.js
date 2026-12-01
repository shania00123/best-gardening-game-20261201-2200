// Sunpatch Seasons: staged scenes for the entry's screenshots. Each scene is a real world state
// drawn by the game's own renderer — the cover shows every judge-visible element at once: beds
// with crops at several stages, the watering can in hand, seed and harvest inventory, calendar.

import { bedRect } from './config.js';
import { createWorld } from './world.js';

function setBed(world, index, crop, growth, moisture, fertility) {
  const bed = world.beds[index];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.fertility = fertility;
}

function droplets(world, index) {
  const rect = bedRect(index);
  for (let i = 0; i < 16; i += 1) {
    world.particles.push({
      x: rect.x + 18 + (i % 8) * 12,
      y: rect.y + 6 + Math.floor(i / 8) * 14,
      vx: 0,
      vy: 1.6,
      life: 1,
      kind: 'drop',
    });
  }
}

export function stageShot(name, seed) {
  const world = createWorld(seed);
  if (name === 'play') {
    world.day = 1;
    world.coins = 40;
    setBed(world, 7, 'sunbean', 0, 2, 2);
    setBed(world, 8, 'sunbean', 1, 2, 2);
    setBed(world, 13, 'frostleaf', 0, 1, 2);
    world.tool = 'plant';
    world.seedSel = 'sunbean';
    world.avatar.x = 300;
    world.avatar.y = 320;
    world.avatar.tx = 300;
    world.avatar.ty = 320;
    world.message = 'Day 1: sow Sunbeans, water them, and watch them sprout by morning.';
    return world;
  }
  if (name === 'action') {
    world.day = 19;
    world.coins = 438;
    world.raining = true;
    world.tool = 'harvest';
    const plan = [
      ['moonmelon', 7, 3], ['emberpepper', 4, 2], ['goldengrain', 5, 2], ['starberry', 6, 3], ['sunbean', 2, 2], ['frostleaf', 2, 1],
      ['emberpepper', 3, 2], ['moonmelon', 5, 3], ['sunbean', 1, 2], ['goldengrain', 3, 2], ['starberry', 4, 2], ['emberpepper', 4, 3],
      ['sunbean', 2, 3], ['frostleaf', 3, 2], ['goldengrain', 5, 3], ['moonmelon', 7, 2], ['starberry', 2, 1], ['sunbean', 1, 2],
      ['emberpepper', 2, 2], ['goldengrain', 2, 1], ['moonmelon', 3, 3], ['starberry', 6, 2], ['frostleaf', 1, 2], ['sunbean', 2, 3],
    ];
    plan.forEach(([crop, growth, moisture], i) => setBed(world, i, crop, growth, moisture, i % 5 === 0 ? 1 : 2));
    world.harvest = { sunbean: 9, frostleaf: 4, emberpepper: 6, goldengrain: 3, starberry: 2, moonmelon: 1 };
    world.seeds = { sunbean: 6, frostleaf: 3, emberpepper: 4, goldengrain: 2, starberry: 2, moonmelon: 1 };
    world.avatar.x = 470;
    world.avatar.y = 360;
    world.avatar.tx = 470;
    world.avatar.ty = 360;
    world.floaters.push({ x: 0, y: 0, text: '+45', life: 0.9, bed: 0 });
    world.floaters.push({ x: 0, y: 0, text: '+36', life: 0.7, bed: 3 });
    world.message = 'Autumn rain! Ripe Moonmelons sell for double in Summer — harvest before the frost.';
    return world;
  }
  if (name === 'end') {
    world.day = 29;
    world.phase = 'end';
    world.coins = 642;
    world.harvest = { sunbean: 14, frostleaf: 6, emberpepper: 9, goldengrain: 5, starberry: 4, moonmelon: 3 };
    const plan = [
      ['sunbean', 2, 1], ['emberpepper', 4, 1], ['moonmelon', 7, 2], ['goldengrain', 5, 1], ['starberry', 6, 2], ['frostleaf', 3, 1],
      ['goldengrain', 3, 1], ['sunbean', 1, 1], ['emberpepper', 2, 1], ['moonmelon', 5, 1], ['frostleaf', 2, 1], ['starberry', 3, 1],
      ['emberpepper', 4, 1], ['starberry', 6, 1], ['sunbean', 2, 1], ['goldengrain', 5, 1], ['moonmelon', 7, 1], ['emberpepper', 3, 1],
      ['frostleaf', 3, 1], ['moonmelon', 4, 1], ['sunbean', 2, 1], ['starberry', 5, 1], ['goldengrain', 2, 1], ['emberpepper', 4, 1],
    ];
    plan.forEach(([crop, growth, moisture], i) => setBed(world, i, crop, growth, moisture, 1));
    world.avatar.x = 430;
    world.avatar.y = 330;
    world.avatar.tx = 430;
    world.avatar.ty = 330;
    world.message = 'The season ends — goal reached!';
    return world;
  }
  // cover: Summer, day 12 — every element on screen at once.
  world.day = 12;
  world.coins = 342;
  world.raining = false;
  world.tool = 'water';
  world.can = 4;
  const plan = [
    ['sunbean', 2, 2], ['moonmelon', 4, 3], ['emberpepper', 4, 2], ['goldengrain', 2, 2], ['starberry', 6, 3], ['frostleaf', 1, 2],
    ['goldengrain', 5, 2], ['sunbean', 1, 3], ['starberry', 3, 2], ['moonmelon', 7, 3], ['emberpepper', 2, 1], ['sunbean', 2, 2],
    ['emberpepper', 3, 2], ['frostleaf', 3, 2], ['moonmelon', 2, 3], ['sunbean', 0, 2], ['goldengrain', 4, 2], ['starberry', 5, 3],
    ['starberry', 2, 2], ['goldengrain', 5, 3], ['sunbean', 2, 1], ['frostleaf', 2, 2], ['emberpepper', 4, 3], ['moonmelon', 6, 2],
  ];
  plan.forEach(([crop, growth, moisture], i) => setBed(world, i, crop, growth, moisture, i % 6 === 0 ? 1 : 2));
  world.harvest = { sunbean: 7, frostleaf: 2, emberpepper: 5, goldengrain: 2, starberry: 1, moonmelon: 0 };
  world.seeds = { sunbean: 5, frostleaf: 3, emberpepper: 4, goldengrain: 3, starberry: 2, moonmelon: 2 };
  world.order = { customer: 'Mara', crop: 'moonmelon', count: 3, got: 1, bonus: 30 };
  world.avatar.x = 470;
  world.avatar.y = 330;
  world.avatar.tx = 470;
  world.avatar.ty = 330;
  droplets(world, 9);
  world.message = 'Summer pays double for Moonmelons — keep the thirsty beds wet!';
  return world;
}
