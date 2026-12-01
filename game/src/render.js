// Sunpatch Seasons: all canvas drawing for beds, plants, tools and panels.
import { CAN_CAPACITY, CROPS, LAYOUT, PALETTE, SEASONS, TOTAL_DAYS, VIEW_H, VIEW_W, basketRowRect, bedRect, buyButtonRect, cropById, endDayButtonRect, refillButtonRect, seedRowRect, sellAllButtonRect } from "./config.js";
import { gradeScore, isDoubledNow, isMature, priceOf, stageOf } from "./world.js";

export function drawGame(ctx, world) {
  const season = SEASONS[Math.min(3, Math.floor((Math.min(world.day, TOTAL_DAYS) - 1) / 7))];
  ctx.fillStyle = season.tint;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, world, season);
  drawCalendar(ctx, world);
  drawBeds(ctx, world);
  drawWell(ctx, world);
  drawOrderCard(ctx, world);
  drawSeedPanel(ctx, world);
  drawBasketPanel(ctx, world);
  drawButtons(ctx, world);
  drawMessage(ctx, world);
  drawRain(ctx, world);
  drawEffects(ctx, world);
  drawFloaters(ctx, world);
  drawCanInHand(ctx, world);
  if (world.over) drawGradeScreen(ctx, world);
}

export function drawTopBar(ctx, world, season) {
  ctx.fillStyle = season.band;
  ctx.fillRect(0, 0, VIEW_W, 52);
  ctx.fillStyle = "#fffaf0";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Sunpatch Seasons", 16, 27);
  ctx.font = "bold 17px sans-serif";
  ctx.textAlign = "right";
  const dayText = world.over ? "Season complete" : "Day " + world.day + " / " + TOTAL_DAYS + "  " + season.name;
  ctx.fillText(dayText + "   Coins " + world.coins + "c   Can " + world.canWater + "/" + CAN_CAPACITY, VIEW_W - 16, 27);
}

export function drawCalendar(ctx, world) {
  const box = LAYOUT.calendar;
  roundRect(ctx, box.x, box.y, box.w, box.h, 8, PALETTE.panel, PALETTE.panelEdge);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Season calendar", box.x + 10, box.y + 16);
  const cellW = 21;
  const startX = box.x + 10;
  const startY = box.y + 24;
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const seasonIdx = Math.floor((day - 1) / 7);
    const x = startX + (day - 1) * (cellW + 1);
    const isToday = day === world.day && !world.over;
    const isPast = day < world.day || world.over;
    ctx.fillStyle = isToday ? "#2b2118" : SEASONS[seasonIdx].band;
    ctx.globalAlpha = isPast && !isToday ? 0.45 : 1;
    ctx.fillRect(x, startY, cellW, 16);
    ctx.globalAlpha = 1;
    ctx.fillStyle = isToday ? "#fffaf0" : "#ffffff";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(day), x + cellW / 2, startY + 9);
  }
  ctx.font = "11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText("Spring 1-7   Summer 8-14   Autumn 15-21   Winter 22-28", box.x + 10, box.y + 49);
}

export function drawBeds(ctx, world) {
  for (let i = 0; i < world.beds.length; i += 1) {
    drawBed(ctx, world, i);
  }
}

export function drawBed(ctx, world, index) {
  const bed = world.beds[index];
  const rect = bedRect(index);
  const hovered = world.hoverBed === index;
  const soil = bed.moisture >= 2 ? PALETTE.soilWet : PALETTE.soilDry;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10, soil, hovered ? "#2b2118" : PALETTE.soilEdge);
  ctx.strokeStyle = "rgba(43,33,24,0.25)";
  ctx.lineWidth = 2;
  for (let line = 1; line <= 3; line += 1) {
    const y = rect.y + 34 + line * 18;
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, y);
    ctx.lineTo(rect.x + rect.w - 10, y);
    ctx.stroke();
  }
  if (bed.cropId) {
    drawPlant(ctx, bed, rect.x + rect.w / 2, rect.y + 62);
    drawBedTag(ctx, bed, rect);
    drawGrowthPips(ctx, bed, rect);
  } else {
    ctx.fillStyle = "rgba(255,250,240,0.9)";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Empty bed", rect.x + rect.w / 2, rect.y + 58);
    ctx.font = "11px sans-serif";
    ctx.fillText("click to plant", rect.x + rect.w / 2, rect.y + 76);
  }
  drawSoilMeters(ctx, bed, rect);
}

export function drawBedTag(ctx, bed, rect) {
  const crop = cropById(bed.cropId);
  const stage = stageOf(bed);
  const label = crop.name + " " + stage;
  ctx.fillStyle = "#fffaf0";
  roundRect(ctx, rect.x + 8, rect.y + 6, rect.w - 16, 20, 6, "#fffaf0", "#d8c9a3");
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 17);
}

export function drawGrowthPips(ctx, bed, rect) {
  const crop = cropById(bed.cropId);
  const total = crop.growDays;
  const pipW = 14;
  const gap = 4;
  const totalW = total * pipW + (total - 1) * gap;
  let x = rect.x + (rect.w - totalW) / 2;
  const y = rect.y + rect.h - 28;
  for (let i = 0; i < total; i += 1) {
    const filled = i < bed.growth;
    const mature = bed.growth >= total;
    ctx.fillStyle = filled ? (mature ? PALETTE.coin : PALETTE.good) : "rgba(255,250,240,0.55)";
    ctx.beginPath();
    ctx.arc(x + pipW / 2, y + 6, 6, 0, Math.PI * 2);
    ctx.fill();
    x += pipW + gap;
  }
  if (isMature(bed)) {
    roundRect(ctx, rect.x + rect.w / 2 - 34, rect.y + rect.h - 18, 68, 16, 6, "#2b2118", "#2b2118");
    ctx.fillStyle = "#fffaf0";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HARVEST", rect.x + rect.w / 2, rect.y + rect.h - 9);
  }
}

export function drawSoilMeters(ctx, bed, rect) {
  ctx.font = "11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.water;
  let drops = "";
  for (let i = 0; i < 3; i += 1) drops += i < bed.moisture ? "●" : "○";
  ctx.fillText("Water " + drops, rect.x + 8, rect.y + rect.h - 8);
  ctx.textAlign = "right";
  ctx.fillStyle = "#d9f2c2";
  let leaves = "";
  for (let i = 0; i < 3; i += 1) leaves += i < bed.fertility ? "●" : "○";
  ctx.fillText("Soil " + leaves, rect.x + rect.w - 8, rect.y + rect.h - 8);
}

export function drawPlant(ctx, bed, cx, cy) {
  const crop = cropById(bed.cropId);
  const stage = stageOf(bed);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 18);
  ctx.lineTo(cx, cy - 8);
  ctx.stroke();
  if (stage === "seed") {
    ctx.fillStyle = "#fffaf0";
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + 14, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  drawLeaf(ctx, cx - 12, cy - 6, crop.leaf, -0.6);
  drawLeaf(ctx, cx + 12, cy - 6, crop.leaf, 0.6);
  if (stage === "sprout") return;
  drawLeaf(ctx, cx - 18, cy + 4, crop.leaf, -0.9);
  drawLeaf(ctx, cx + 18, cy + 4, crop.leaf, 0.9);
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(cx, cy - 14, 10, 0, Math.PI * 2);
  ctx.fill();
  if (stage !== "mature") return;
  drawFruit(ctx, crop.id, cx, cy - 2, crop.fruit);
}

export function drawLeaf(ctx, x, y, color, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFruit(ctx, cropId, cx, cy, color) {
  ctx.fillStyle = color;
  if (cropId === "melon" || cropId === "pumpkin") {
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(43,33,24,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 4);
    ctx.lineTo(cx - 8, cy + 20);
    ctx.moveTo(cx + 8, cy - 4);
    ctx.lineTo(cx + 8, cy + 20);
    ctx.stroke();
    return;
  }
  if (cropId === "pepper") {
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy + 8, 8, 13, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 11, cy + 8, 8, 13, -0.3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (cropId === "root") {
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 22);
    ctx.closePath();
    ctx.fill();
    return;
  }
  for (const dx of [-13, 0, 13]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + 8, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSeedPanel(ctx, world) {
  const x = LAYOUT.sideX;
  roundRect(ctx, x, LAYOUT.seedTop, LAYOUT.sideW, 224, 8, PALETTE.panel, PALETTE.panelEdge);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Seeds  (keys 1-6, B buys)", x + 10, LAYOUT.seedTop + 16);
  CROPS.forEach((crop, index) => {
    const rect = seedRowRect(index);
    const selected = world.tool === "seed" && world.selectedCropId === crop.id;
    roundRect(ctx, rect.x + 6, rect.y, rect.w - 12, rect.h, 6, selected ? "#eaf6df" : "#fffaf0", selected ? PALETTE.good : PALETTE.panelEdge);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(rect.x + 24, rect.y + 15, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(crop.name + " x" + (world.seeds[crop.id] || 0), rect.x + 40, rect.y + 12);
    ctx.font = "11px sans-serif";
    ctx.fillStyle = PALETTE.muted;
    const favoredName = SEASONS[crop.favored].name;
    ctx.fillText(crop.growDays + "d grow  seed " + crop.seedCost + "c  sells 2x in " + favoredName, rect.x + 40, rect.y + 25);
  });
}

export function drawBasketPanel(ctx, world) {
  const x = LAYOUT.sideX;
  roundRect(ctx, x, LAYOUT.basketTop, LAYOUT.sideW, 160, 8, PALETTE.panel, PALETTE.panelEdge);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Harvest basket  (click sells 1)", x + 10, LAYOUT.basketTop + 16);
  CROPS.forEach((crop, index) => {
    const rect = basketRowRect(index);
    const count = world.basket[crop.id] || 0;
    const price = priceOf(world, crop.id);
    const doubled = isDoubledNow(world, crop.id);
    ctx.fillStyle = count > 0 ? "#fffaf0" : "#f3ead8";
    roundRect(ctx, rect.x + 6, rect.y, rect.w - 12, rect.h, 5, ctx.fillStyle, PALETTE.panelEdge);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(crop.name + " x" + count, rect.x + 14, rect.y + 13);
    ctx.textAlign = "right";
    ctx.fillStyle = doubled ? PALETTE.good : PALETTE.muted;
    const suffix = doubled ? " 2x now" : " 2x " + SEASONS[crop.favored].name;
    ctx.fillText(price + "c" + suffix, rect.x + rect.w - 14, rect.y + 13);
  });
}

export function drawWell(ctx, world) {
  const well = LAYOUT.well;
  roundRect(ctx, well.x, well.y, well.w, well.h, 8, PALETTE.panel, PALETTE.panelEdge);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Well", well.x + well.w / 2, well.y + 18);
  ctx.fillStyle = "#8a7a5f";
  ctx.fillRect(well.x + 35, well.y + 30, 80, 34);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(well.x + 41, well.y + 36, 68, 10);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = "11px sans-serif";
  ctx.fillText("click refills can", well.x + well.w / 2, well.y + 78);
  ctx.fillText("Can " + world.canWater + "/" + CAN_CAPACITY, well.x + well.w / 2, well.y + 90);
}

export function drawOrderCard(ctx, world) {
  const card = LAYOUT.orderCard;
  const crop = cropById(world.order.cropId);
  roundRect(ctx, card.x, card.y, card.w, card.h, 8, "#fff7d6", PALETTE.coin);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Daily market order", card.x + 12, card.y + 20);
  ctx.font = "14px sans-serif";
  ctx.fillText("Sell " + world.order.need + "x " + crop.name + " today: +" + world.order.bonusEach + "c bonus each.", card.x + 12, card.y + 44);
  ctx.fillText("Sold today: " + world.order.soldToday + " / " + world.order.need + "   Basket: " + (world.basket[crop.id] || 0), card.x + 12, card.y + 66);
  ctx.font = "11px sans-serif";
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText("Prices double in each crop favored season. Plan planting around the calendar.", card.x + 12, card.y + 84);
}

export function drawButtons(ctx, world) {
  drawButton(ctx, endDayButtonRect(), "End Day (Space)", true);
  drawButton(ctx, sellAllButtonRect(), "Sell All (S)", false);
  drawButton(ctx, refillButtonRect(), "Refill Can (R)", false);
  drawButton(ctx, buyButtonRect(), "Buy Seed (B)", false);
}

export function drawButton(ctx, rect, label, primary) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8, primary ? PALETTE.button : PALETTE.buttonAlt, primary ? PALETTE.button : PALETTE.panelEdge);
  ctx.fillStyle = primary ? PALETTE.buttonText : PALETTE.ink;
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

export function drawMessage(ctx, world) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(world.message, 16, 632);
  if (world.tickCount < world.bannerUntil && world.banner) {
    ctx.fillStyle = "rgba(43,33,24,0.88)";
    roundRect(ctx, 220, 560, 420, 34, 8, "rgba(43,33,24,0.88)", "rgba(43,33,24,0.88)");
    ctx.fillStyle = "#fffaf0";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(world.banner, 430, 578);
  }
}

export function drawRain(ctx, world) {
  if (!world.rainToday) return;
  ctx.strokeStyle = "rgba(58,167,201,0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 67 + world.tickCount * 3) % VIEW_W;
    const y = (i * 41 + world.tickCount * 7) % 520;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.water;
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("RAIN: beds +1 moisture", VIEW_W - 16, 70);
}

export function drawEffects(ctx, world) {
  for (const effect of world.effects) {
    const rect = bedRect(effect.bedIndex);
    const progress = 1 - effect.ttl / effect.maxTtl;
    if (effect.kind === "droplets") {
      ctx.fillStyle = PALETTE.water;
      for (let i = 0; i < 9; i += 1) {
        const x = rect.x + 24 + i * 13;
        const y = rect.y + 28 + progress * 52 + (i % 3) * 5;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (effect.kind === "sparkle") {
      ctx.fillStyle = PALETTE.coin;
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2 + progress;
        const x = rect.x + rect.w / 2 + Math.cos(angle) * (18 + progress * 22);
        const y = rect.y + 58 + Math.sin(angle) * (12 + progress * 16);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function drawFloaters(ctx, world) {
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  for (const floater of world.floaters) {
    const rect = bedRect(floater.bedIndex);
    const rise = (1 - floater.ttl / floater.maxTtl) * 24;
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, rect.x + rect.w / 2, rect.y + 52 - rise);
  }
}

export function drawCanInHand(ctx, world) {
  if (world.tool !== "can" || world.over) return;
  const x = world.mouseX;
  const y = world.mouseY;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.fillStyle = "#5b8fa8";
  roundRect(ctx, -22, -12, 44, 34, 6, "#5b8fa8", "#2d4a22");
  ctx.fillStyle = "#3aa7c9";
  ctx.fillRect(-16, -6, 32, 8);
  ctx.strokeStyle = "#2d4a22";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(38, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -16, 12, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PALETTE.water;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 34 + i * 5, y + 16 + i * 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Can " + world.canWater, x + 26, y - 18);
}

export function drawGradeScreen(ctx, world) {
  ctx.fillStyle = "rgba(43,33,24,0.55)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 262, 120, 500, 380, 14, "#fffaf0", PALETTE.coin);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = "center";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("Season Grade: " + world.finalGrade, VIEW_W / 2, 180);
  ctx.font = "16px sans-serif";
  ctx.fillText("Coins " + world.coins + "c   Earned " + world.stats.earned + "c   Score " + gradeScore(world), VIEW_W / 2, 220);
  ctx.fillText("Planted " + world.stats.planted + "   Harvested " + world.stats.harvested + "   Sold " + world.stats.sold, VIEW_W / 2, 250);
  ctx.fillText("Orders done " + world.stats.ordersDone + "   Watered " + world.stats.watered + " times", VIEW_W / 2, 280);
  ctx.font = "14px sans-serif";
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText("Soil and water carried your choices across all four seasons.", VIEW_W / 2, 320);
  ctx.fillText("Press R or click End Day area to play again.", VIEW_W / 2, 348);
  ctx.fillStyle = PALETTE.coin;
  ctx.font = "bold 64px sans-serif";
  ctx.fillText(world.finalGrade, VIEW_W / 2, 430);
}

export function roundRect(ctx, x, y, w, h, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
