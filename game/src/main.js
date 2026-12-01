// Sunpatch Seasons: boot, the frame loop, avatar easing, particles, tiny WebAudio bleeps and
// the staged-screenshot mode (?shot=cover|play|action|end) the screenshot tools drive.

import { VIEW } from './config.js';
import { createWorld } from './world.js';
import { drawGame } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261201);
const shot = params.get('shot');

let world = shot ? stageShot(shot, seed) : createWorld(seed);
let audio = null;
let muted = false;

function beep(kind) {
  if (muted || shot) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { plant: 320, water: 520, harvest: 760, day: 440, click: 240 };
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = notes[kind] || 300;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.16);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.17);
  } catch {
    muted = true;
  }
}

function stepAvatar() {
  const a = world.avatar;
  const dx = a.tx - a.x;
  const dy = a.ty - a.y;
  a.x += dx * 0.18;
  a.y += dy * 0.18;
  if (Math.abs(dx) > 2) a.facing = dx > 0 ? 1 : -1;
}

function stepFloaters() {
  for (const f of world.floaters) f.life -= 0.012;
  world.floaters = world.floaters.filter((f) => f.life > 0);
  for (const p of world.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.life -= 0.02;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
}

function frame() {
  stepAvatar();
  stepFloaters();
  if (world.sound) {
    beep(world.sound);
    world.sound = null;
  }
  drawGame(ctx, world);
  requestAnimationFrame(frame);
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = toGameCoords(event);
  handleClick(world, x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'r') {
    world = createWorld(seed);
    return;
  }
  if (event.key.toLowerCase() === 'm') {
    muted = !muted;
    return;
  }
  handleKey(world, event.key);
});

if (shot) {
  drawGame(ctx, world);
} else {
  requestAnimationFrame(frame);
}
