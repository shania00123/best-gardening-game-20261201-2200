// Sunpatch Seasons — all drawing: sky and hills, beds with crops at every stage, the
// gardener with the tool in hand, the season calendar, seed and basket inventory, the
// market order, tool bar, weather, floating coin text and the season-end results.
// Flat colours and simple paths only, so staged screenshots render identically in the
// browser and in the screenshot tools. Beds carry a crop tag and growth pips so the
// schedules read at a glance; inventory rows name each crop's double-price season.

import { BEDS, CAN_MAX, CROP_KEYS, CROPS, GOAL_COINS, PANEL, SEASONS, TOOLS, VIEW, bedRect, priceOf, seasonOfDay, stageOf } from './config.js';
import { END_DAY_BUTTON, TOOL_BAR, WELL } from './input.js';
import { gradeOf } from './world.js';

const SOIL = ['#c9a06c', '#a97c4f', '#7d5636', '#5d3f27'];
const INK = '#24351f';
const PAPER = '#fff8e7';

function font(ctx, size, bold) { ctx.font = `${bold ? 'bold ' : ''}${size}px Arial`; }

function box(ctx, x, y, w, h, fill, stroke, width) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.stroke(); }
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, h, color) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawCropPlant(ctx, crop, stage, x, y) {
  if (stage === 0) {
    circle(ctx, x - 5, y - 2, 2.5, '#e8d9b0');
    circle(ctx, x + 4, y - 1, 2.5, '#e8d9b0');
    return;
  }
  if (stage === 1) {
    stem(ctx, x, y, 10, crop.leaf);
    leaf(ctx, x, y - 10, 13, -0.7, crop.leaf);
    leaf(ctx, x, y - 10, 13, Math.PI + 0.7, crop.leaf);
    return;
  }
  const h = stage === 2 ? 22 : stage === 3 ? 30 : 34;
  stem(ctx, x, y, h, crop.leaf);
  leaf(ctx, x, y - h * 0.45, 18, -0.55, crop.leaf);
  leaf(ctx, x, y - h * 0.45, 18, Math.PI + 0.55, crop.leaf);
  leaf(ctx, x, y - h * 0.75, 15, -0.9, crop.leaf);
  leaf(ctx, x, y - h * 0.75, 15, Math.PI + 0.9, crop.leaf);
  if (stage === 3) { circle(ctx, x, y - h - 3, 4.5, crop.fruit); return; }
  if (stage < 4) return;
  const top = y - h;
  if (crop.shape === 'pod') {
    for (const [dx, rot] of [[-7, 0.5], [7, -0.4]]) {
      ctx.save();
      ctx.translate(x + dx, top + 9);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
      ctx.restore();
    }
  } else if (crop.shape === 'leaf') {
    leaf(ctx, x, top, 20, -0.4, crop.fruit);
    leaf(ctx, x, top, 20, Math.PI + 0.4, crop.fruit);
    leaf(ctx, x, top + 4, 16, -1.2, crop.fruit);
    leaf(ctx, x, top + 4, 16, Math.PI + 1.2, crop.fruit);
  } else if (crop.shape === 'pepper') {
    ctx.beginPath();
    ctx.moveTo(x - 6, top);
    ctx.lineTo(x + 6, top);
    ctx.lineTo(x, top + 17);
    ctx.closePath();
    ctx.fillStyle = crop.fruit;
    ctx.fill();
    circle(ctx, x + 8, top + 8, 4, crop.fruit);
  } else if (crop.shape === 'grain') {
    for (let i = -1; i <= 1; i += 1) {
      stem(ctx, x + i * 6, y, h + 6, crop.leaf);
      for (let j = 0; j < 3; j += 1) circle(ctx, x + i * 6 + (j - 1) * 2.5, top - 4 - j * 4, 2.6, crop.fruit);
    }
  } else if (crop.shape === 'berry') {
    circle(ctx, x - 7, top + 6, 4.5, crop.fruit);
    circle(ctx, x + 6, top + 4, 4.5, crop.fruit);
    circle(ctx, x, top + 11, 4.5, crop.fruit);
    circle(ctx, x + 9, top + 12, 3.5, crop.fruit);
  } else if (crop.shape === 'melon') {
    circle(ctx, x, y - 8, 12, crop.fruit);
    ctx.beginPath();
    ctx.arc(x, y - 8, 12, 0, Math.PI * 2);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 16);
    ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y - 16);
    ctx.lineTo(x + 8, y);
    ctx.strokeStyle = crop.leaf;
    ctx.stroke();
  }
}

function drawBed(ctx, world, index) {
  const bed = world.beds[index];
  const r = bedRect(index);
  box(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, '#8a6a42');
  box(ctx, r.x, r.y, r.w, r.h, SOIL[bed.moisture]);
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 3; i += 1) box(ctx, r.x + 8, r.y + 16 + i * 26, r.w - 16, 5, '#3d2a18');
  ctx.globalAlpha = 1;
  if (bed.fertility === 0) {
    ctx.globalAlpha = 0.35;
    box(ctx, r.x, r.y, r.w, r.h, '#e6ddc8');
    ctx.globalAlpha = 1;
  }
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const stage = stageOf(bed);
    drawCropPlant(ctx, crop, stage, r.x + 30, r.y + 58);
    drawCropPlant(ctx, crop, stage, r.x + 61, r.y + 66);
    drawCropPlant(ctx, crop, stage, r.x + 92, r.y + 58);
    if (stage === 4) {
      font(ctx, 12, true);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3b0';
      ctx.fillText('RIPE', r.x + r.w / 2, r.y + 14);
    }
    // Crop tag + growth pips: what is growing here and how far along it is.
    font(ctx, 11, true);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff8e7';
    ctx.fillText(crop.short, r.x + 6, r.y + r.h - 6);
    for (let p = 0; p < crop.days; p += 1) {
      circle(ctx, r.x + 38 + p * 10, r.y + r.h - 9, 3.2, bed.growth >= p + 1 ? '#ffe98a' : '#8a6a42');
    }
  }
  for (let i = 0; i < bed.moisture; i += 1) circle(ctx, r.x + r.w - 10 - i * 11, r.y + 10, 3.5, '#57b6e8');
  if (bed.fertility > 0) {
    ctx.globalAlpha = 0.5 + bed.fertility * 0.25;
    circle(ctx, r.x + 10, r.y + 10, 3, '#ffe98a');
    ctx.globalAlpha = 1;
  }
}

function drawWell(ctx) {
  box(ctx, WELL.x, WELL.y + 34, WELL.w, WELL.h - 34, '#9aa3a8', '#5f686e', 2);
  box(ctx, WELL.x + 4, WELL.y + 26, WELL.w - 8, 10, '#6b7a80');
  box(ctx, WELL.x + 6, WELL.y + 8, 6, 30, '#7a5a36');
  box(ctx, WELL.x + WELL.w - 12, WELL.y + 8, 6, 30, '#7a5a36');
  ctx.beginPath();
  ctx.moveTo(WELL.x - 4, WELL.y + 10);
  ctx.lineTo(WELL.x + WELL.w / 2, WELL.y - 8);
  ctx.lineTo(WELL.x + WELL.w + 4, WELL.y + 10);
  ctx.closePath();
  ctx.fillStyle = '#b5522f';
  ctx.fill();
  box(ctx, WELL.x + WELL.w / 2 - 7, WELL.y + 16, 14, 12, '#5b7d99');
  font(ctx, 12, true);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAPER;
  ctx.fillText('WELL', WELL.x + WELL.w / 2, WELL.y + WELL.h + 16);
}

function drawAvatar(ctx, world) {
  const a = world.avatar;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.scale(a.facing, 1);
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1c2b16';
  ctx.fill();
  ctx.globalAlpha = 1;
  box(ctx, -9, 8, 7, 18, '#3b4a6b');
  box(ctx, 3, 8, 7, 18, '#3b4a6b');
  box(ctx, -12, -16, 24, 26, '#4a6fa5');
  box(ctx, -12, -16, 24, 8, '#e8e0c8');
  circle(ctx, 0, -26, 10, '#f2c49b');
  ctx.beginPath();
  ctx.ellipse(0, -33, 17, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c96a';
  ctx.fill();
  box(ctx, -8, -40, 16, 8, '#e8c96a');
  circle(ctx, 4, -27, 1.6, INK);
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.lineTo(24, 2);
  ctx.strokeStyle = '#f2c49b';
  ctx.lineWidth = 5;
  ctx.stroke();
  if (world.tool === 'water') {
    ctx.save();
    ctx.translate(30, 6);
    ctx.rotate(0.5);
    box(ctx, -9, -8, 18, 16, '#57b6e8', '#2f7fb3', 2);
    ctx.beginPath();
    ctx.moveTo(9, -4);
    ctx.lineTo(22, -12);
    ctx.lineTo(24, -7);
    ctx.lineTo(10, 2);
    ctx.closePath();
    ctx.fillStyle = '#57b6e8';
    ctx.fill();
    ctx.restore();
  } else if (world.tool === 'plant') {
    box(ctx, 20, -2, 15, 14, '#a9713f', '#7a4e26', 2);
    circle(ctx, 27, -4, 3, '#e8d9b0');
  } else if (world.tool === 'harvest') {
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(38, 0);
    ctx.lineTo(34, 14);
    ctx.lineTo(22, 14);
    ctx.closePath();
    ctx.fillStyle = '#c9974f';
    ctx.fill();
    circle(ctx, 25, -2, 4, '#e8452c');
    circle(ctx, 32, -2, 4, '#ffd94d');
  } else {
    box(ctx, 20, -2, 15, 15, '#6b7a80', '#46545a', 2);
    circle(ctx, 27, -3, 4, '#5d3f27');
  }
  ctx.restore();
}

function drawCalendar(ctx, world) {
  const x = PANEL.x + 14;
  let y = PANEL.y + 14;
  font(ctx, 17, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.fillText('Season calendar', x, y + 6);
  y += 18;
  const cellW = 45;
  const cellH = 27;
  for (let s = 0; s < 4; s += 1) {
    for (let d = 0; d < 7; d += 1) {
      const day = s * 7 + d + 1;
      const cx = x + d * (cellW + 3);
      const cy = y + s * (cellH + 3);
      box(ctx, cx, cy, cellW, cellH, SEASONS[s].color);
      if (day < world.day) {
        ctx.globalAlpha = 0.45;
        box(ctx, cx, cy, cellW, cellH, '#24351f');
        ctx.globalAlpha = 1;
      }
      if (day === world.day) box(ctx, cx, cy, cellW, cellH, null, '#ffffff', 3);
      font(ctx, 13, day === world.day);
      ctx.textAlign = 'center';
      ctx.fillStyle = INK;
      ctx.fillText(String(day), cx + cellW / 2, cy + 19);
    }
  }
  y += 4 * (cellH + 3) + 16;
  font(ctx, 14, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  const season = SEASONS[seasonOfDay(Math.min(world.day, 28))];
  ctx.fillText(`${season.name} — day ${Math.min(world.day, 28)} of 28${world.raining ? ' · rain today' : ''}`, x, y);
  return y + 12;
}

function drawInventory(ctx, world, y) {
  const x = PANEL.x + 14;
  font(ctx, 17, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.fillText('Seeds', x, y + 6);
  ctx.fillText('Basket', x + 176, y + 6);
  y += 14;
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key];
    const rowY = y + i * 24;
    const selected = world.tool === 'plant' && world.seedSel === key;
    if (selected) box(ctx, x - 4, rowY - 4, 164, 22, '#ffe98a');
    circle(ctx, x + 7, rowY + 6, 6, crop.fruit);
    font(ctx, 13, selected);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.fillText(`${crop.name} ${crop.days}d`, x + 20, rowY + 11);
    ctx.textAlign = 'right';
    ctx.fillText(`x${world.seeds[key]}`, x + 156, rowY + 11);
    circle(ctx, x + 183, rowY + 6, 6, crop.leaf);
    ctx.textAlign = 'left';
    ctx.fillText(`2x ${SEASONS[crop.bonus].name}`, x + 196, rowY + 11);
    ctx.textAlign = 'right';
    ctx.fillText(`x${world.harvest[key]}`, x + 330, rowY + 11);
  });
  y += CROP_KEYS.length * 24 + 14;
  font(ctx, 15, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.fillText('Watering can', x, y + 6);
  for (let i = 0; i < CAN_MAX; i += 1) circle(ctx, x + 140 + i * 20, y + 1, 7, i < world.can ? '#57b6e8' : '#c8d4d8');
  y += 22;
  font(ctx, 14, false);
  ctx.fillStyle = INK;
  const sel = CROPS[world.seedSel];
  ctx.fillText(`Seed: ${sel.name} — ${sel.days}d, sells ${priceOf(world.seedSel, world.day)}${sel.thirsty ? ', thirsty' : ''}`, x, y + 6);
  return y + 18;
}

function drawOrder(ctx, world, y) {
  const x = PANEL.x + 14;
  box(ctx, x - 4, y - 4, PANEL.w - 20, 52, '#fff3c9', '#d9a441', 2);
  font(ctx, 15, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  if (world.order && !world.orderDone) {
    const crop = CROPS[world.order.crop];
    ctx.fillText(`Order: ${world.order.customer} wants ${world.order.count} ${crop.name}`, x + 4, y + 16);
    font(ctx, 14, false);
    ctx.fillText(`Delivered ${world.order.got}/${world.order.count} — bonus +${world.order.bonus} coins`, x + 4, y + 38);
  } else {
    ctx.fillText('Order complete — a new one arrives tomorrow.', x + 4, y + 28);
  }
  return y + 60;
}

function drawTopBar(ctx, world) {
  box(ctx, 0, 0, VIEW.width, 64, '#24351f');
  font(ctx, 26, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.fillText('Sunpatch Seasons', 36, 42);
  font(ctx, 17, true);
  ctx.textAlign = 'center';
  const season = SEASONS[seasonOfDay(Math.min(world.day, 28))];
  ctx.fillText(world.phase === 'end' ? 'Season complete' : `Day ${world.day} · ${season.name}${world.raining ? ' · rain' : ''}`, 640, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`${world.coins} coins`, 1244, 30);
  box(ctx, 1004, 40, 240, 12, '#41543a');
  box(ctx, 1004, 40, Math.min(240, (world.coins / GOAL_COINS) * 240), 12, '#ffd94d');
  font(ctx, 12, false);
  ctx.fillStyle = PAPER;
  ctx.fillText(`goal ${GOAL_COINS}`, 1244, 62);
}

function drawToolBar(ctx, world) {
  box(ctx, 0, 632, VIEW.width, 88, '#24351f');
  font(ctx, 15, false);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.fillText(world.message, 36, 626);
  TOOLS.forEach((tool, i) => {
    const x = TOOL_BAR.x + i * (TOOL_BAR.w + TOOL_BAR.gap);
    const active = world.tool === tool.id;
    box(ctx, x, TOOL_BAR.y, TOOL_BAR.w, TOOL_BAR.h, active ? '#ffd94d' : '#41543a', active ? '#ffffff' : null, 3);
    font(ctx, 17, true);
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? INK : PAPER;
    ctx.fillText(`${i + 1} ${tool.name}`, x + TOOL_BAR.w / 2, TOOL_BAR.y + 33);
  });
  box(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, '#e07b39', '#ffffff', 2);
  font(ctx, 17, true);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAPER;
  ctx.fillText('End day ▸', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 33);
  font(ctx, 13, false);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.fillText(`Actions left today: ${world.actions} · Q/E seed · Space end day · R restart`, 700, 682);
}

function drawRain(ctx, world) {
  if (!world.raining) return;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  for (let i = 0; i < 60; i += 1) {
    const x = 20 + ((i * 137) % 840);
    const y = 80 + ((i * 89) % 500);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
  }
  ctx.strokeStyle = '#bfe3ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawEndOverlay(ctx, world) {
  ctx.globalAlpha = 0.55;
  box(ctx, 0, 0, VIEW.width, VIEW.height, '#14210f');
  ctx.globalAlpha = 1;
  box(ctx, 340, 150, 600, 400, PAPER, '#d9a441', 4);
  font(ctx, 34, true);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.fillText('Season Complete!', 640, 210);
  font(ctx, 22, true);
  ctx.fillText(`Final coins: ${world.coins} (goal ${GOAL_COINS})`, 640, 250);
  font(ctx, 20, false);
  ctx.fillText(world.coins >= GOAL_COINS ? 'Goal reached — the Sunpatch thrives!' : 'The garden rests. Plant for the season next time!', 640, 284);
  font(ctx, 64, true);
  ctx.fillStyle = '#d9a441';
  ctx.fillText(gradeOf(world), 640, 360);
  font(ctx, 16, false);
  ctx.fillStyle = INK;
  let y = 396;
  for (const key of CROP_KEYS) {
    ctx.fillText(`${CROPS[key].name}: ${world.harvest[key]} harvested`, 640, y);
    y += 24;
  }
  font(ctx, 15, true);
  ctx.fillText('Press R to play another season', 640, 532);
}

export function drawGame(ctx, world) {
  const season = SEASONS[seasonOfDay(Math.min(world.day, 28))];
  box(ctx, 0, 0, VIEW.width, VIEW.height, season.sky);
  circle(ctx, 1180, 110, 34, '#ffd94d');
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(180, 96, 60, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(560, 84, 48, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  box(ctx, 0, 560, VIEW.width, 160, season.ground);
  ctx.beginPath();
  ctx.ellipse(200, 575, 320, 42, 0, 0, Math.PI * 2);
  ctx.fillStyle = season.ground;
  ctx.fill();
  box(ctx, 0, 96, 880, 8, '#8a6a42');
  for (let i = 0; i < 12; i += 1) box(ctx, 20 + i * 72, 82, 8, 26, '#a97c4f');
  for (let i = 0; i < BEDS.cols * BEDS.rows; i += 1) drawBed(ctx, world, i);
  drawWell(ctx);
  drawAvatar(ctx, world);
  box(ctx, PANEL.x, PANEL.y, PANEL.w, 520, PAPER, '#8a6a42', 3);
  let y = drawCalendar(ctx, world);
  y = drawInventory(ctx, world, y);
  drawOrder(ctx, world, y);
  drawRain(ctx, world);
  for (const p of world.particles) circle(ctx, p.x, p.y, 3, p.kind === 'drop' ? '#57b6e8' : '#ffd94d');
  for (const f of world.floaters) {
    const r = bedRect(f.bed);
    font(ctx, 22, true);
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = '#ffd94d';
    ctx.fillText(f.text, r.x + r.w / 2, r.y + 30 - (1 - f.life) * 26);
    ctx.globalAlpha = 1;
  }
  drawTopBar(ctx, world);
  drawToolBar(ctx, world);
  if (world.phase === 'end') drawEndOverlay(ctx, world);
}
