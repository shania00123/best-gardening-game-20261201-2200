// Sunpatch Seasons: browser boot, frame loop and screenshot-state entry.
import { VIEW_H, VIEW_W } from "./config.js";
import { bindInput } from "./input.js";
import { seedFromQuery, shotFromQuery } from "./random.js";
import { drawGame } from "./render.js";
import { applyShot } from "./shots.js";
import { createWorld, tickWorld } from "./world.js";

export function bootGame() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const seed = seedFromQuery(window.location.search);
  const world = createWorld(seed);
  const shot = shotFromQuery(window.location.search);
  if (shot) applyShot(world, shot);
  bindInput(canvas, world);
  let lastTime = 0;
  function frame(now) {
    if (now - lastTime >= 33) {
      tickWorld(world);
      drawGame(ctx, world);
      lastTime = now;
    }
    window.requestAnimationFrame(frame);
  }
  drawGame(ctx, world);
  window.requestAnimationFrame(frame);
  return world;
}

bootGame();
