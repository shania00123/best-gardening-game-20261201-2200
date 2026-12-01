// Sunpatch Seasons: mouse and keyboard handling for beds, panels and buttons.
import { CROPS, LAYOUT, basketRowRect, bedRect, buyButtonRect, endDayButtonRect, pointInRect, refillButtonRect, seedRowRect, sellAllButtonRect } from "./config.js";
import { buySeed, endDay, refillCan, resetWorld, selectCan, selectSeed, sellAll, sellOne, useBed } from "./world.js";

export function canvasPoint(canvas, event) {
  const bounds = canvas.getBoundingClientRect();
  const scaleX = canvas.width / bounds.width;
  const scaleY = canvas.height / bounds.height;
  return {
    x: (event.clientX - bounds.left) * scaleX,
    y: (event.clientY - bounds.top) * scaleY,
  };
}

export function bedIndexAt(world, x, y) {
  for (let i = 0; i < world.beds.length; i += 1) {
    if (pointInRect(x, y, bedRect(i))) return i;
  }
  return -1;
}

export function handleClick(world, x, y) {
  world.mouseX = x;
  world.mouseY = y;
  if (world.over) {
    if (pointInRect(x, y, endDayButtonRect())) {
      resetWorld(world, world.seed);
      world.message = "New season. Plant for Spring prices first.";
    }
    return;
  }
  if (pointInRect(x, y, endDayButtonRect())) {
    endDay(world);
    return;
  }
  if (pointInRect(x, y, sellAllButtonRect())) {
    sellAll(world);
    return;
  }
  if (pointInRect(x, y, refillButtonRect()) || pointInRect(x, y, LAYOUT.well)) {
    refillCan(world);
    return;
  }
  if (pointInRect(x, y, buyButtonRect())) {
    buySeed(world);
    return;
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    if (pointInRect(x, y, seedRowRect(i))) {
      selectSeed(world, CROPS[i].id);
      return;
    }
  }
  for (let i = 0; i < CROPS.length; i += 1) {
    if (pointInRect(x, y, basketRowRect(i))) {
      sellOne(world, CROPS[i].id);
      return;
    }
  }
  const bedIndex = bedIndexAt(world, x, y);
  if (bedIndex >= 0) {
    world.hoverBed = bedIndex;
    useBed(world, bedIndex);
  }
}

export function handleMove(world, x, y) {
  world.mouseX = x;
  world.mouseY = y;
  world.hoverBed = bedIndexAt(world, x, y);
}

export function handleKey(world, key) {
  const lowered = String(key || "").toLowerCase();
  if (world.over) {
    if (lowered === "r" || lowered === " ") {
      resetWorld(world, world.seed);
      world.message = "New season. Plant for Spring prices first.";
    }
    return;
  }
  if (lowered >= "1" && lowered <= "6") {
    const index = Number(lowered) - 1;
    selectSeed(world, CROPS[index].id);
    return;
  }
  if (lowered === "w") selectCan(world);
  if (lowered === " " || lowered === "enter" || lowered === "e") endDay(world);
  if (lowered === "r") refillCan(world);
  if (lowered === "s") sellAll(world);
  if (lowered === "b") buySeed(world);
}

export function bindInput(canvas, world) {
  canvas.addEventListener("mousemove", (event) => {
    const point = canvasPoint(canvas, event);
    handleMove(world, point.x, point.y);
  });
  canvas.addEventListener("click", (event) => {
    const point = canvasPoint(canvas, event);
    handleClick(world, point.x, point.y);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === " ") event.preventDefault();
    handleKey(world, event.key);
  });
  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    selectCan(world);
  });
}
