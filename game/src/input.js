// Sunpatch Seasons: mouse and keyboard input — bed clicks, tool buttons, the well and shortcuts.

import { BEDS, CROP_KEYS, TOOLS, bedRect } from './config.js';
import { applyTool, endDay, refillCan } from './world.js';

export const WELL = { x: 844, y: 118, w: 44, h: 92 };
export const TOOL_BAR = { x: 36, y: 648, w: 150, h: 52, gap: 12 };
export const END_DAY_BUTTON = { x: 1092, y: 648, w: 152, h: 52 };

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function bedAt(x, y) {
  for (let i = 0; i < BEDS.cols * BEDS.rows; i += 1) {
    if (inside(x, y, bedRect(i))) return i;
  }
  return -1;
}

export function toolAt(x, y) {
  for (let i = 0; i < TOOLS.length; i += 1) {
    const rect = { x: TOOL_BAR.x + i * (TOOL_BAR.w + TOOL_BAR.gap), y: TOOL_BAR.y, w: TOOL_BAR.w, h: TOOL_BAR.h };
    if (inside(x, y, rect)) return TOOLS[i].id;
  }
  return null;
}

export function handleClick(world, x, y) {
  if (world.phase === 'end') return;
  const tool = toolAt(x, y);
  if (tool) {
    world.tool = tool;
    world.sound = 'click';
    return;
  }
  if (inside(x, y, END_DAY_BUTTON)) {
    endDay(world);
    return;
  }
  if (inside(x, y, WELL)) {
    world.avatar.tx = WELL.x - 26;
    world.avatar.ty = WELL.y + 70;
    refillCan(world);
    return;
  }
  const bed = bedAt(x, y);
  if (bed >= 0) {
    const rect = bedRect(bed);
    world.avatar.tx = rect.x + rect.w / 2;
    world.avatar.ty = rect.y + rect.h + 16;
    applyTool(world, bed);
  }
}

export function handleKey(world, key) {
  const k = key.toLowerCase();
  if (k === '1') world.tool = 'plant';
  else if (k === '2') world.tool = 'water';
  else if (k === '3') world.tool = 'harvest';
  else if (k === '4') world.tool = 'compost';
  else if (k === 'q' || k === 'e') {
    const i = CROP_KEYS.indexOf(world.seedSel);
    const step = k === 'e' ? 1 : -1;
    world.seedSel = CROP_KEYS[(i + step + CROP_KEYS.length) % CROP_KEYS.length];
    world.tool = 'plant';
  } else if (k === ' ' || k === 'enter') {
    endDay(world);
  } else if (k === 'w' || k === 'arrowup') world.avatar.ty -= 26;
  else if (k === 's' || k === 'arrowdown') world.avatar.ty += 26;
  else if (k === 'a' || k === 'arrowleft') { world.avatar.tx -= 26; world.avatar.facing = -1; }
  else if (k === 'd' || k === 'arrowright') { world.avatar.tx += 26; world.avatar.facing = 1; }
}
