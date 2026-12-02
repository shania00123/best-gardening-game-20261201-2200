// main.js — boots Sunpatch Seasons: builds the starting garden (or a
// deterministic screenshot state), wires the market order, and renders.

import { newGarden } from './garden.js';
import { orderForDay } from './market.js';
import { renderAll } from './render.js';
import { bindInput } from './input.js';
import { shotState } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const state = shotState(shot, seed) || newGarden(seed);
if (shot) document.body.classList.add('shot-mode');

const order = {
  current: orderForDay(state.day, seed),
  refresh() { this.current = orderForDay(state.day, seed); },
};
if (shot === 'market') order.current = { cropId: 'root', qty: 3, bonus: 18, filled: false };
if (shot === 'cover') order.current = { cropId: 'bean', qty: 2, bonus: 14, filled: false };

const els = {
  beds: document.getElementById('beds'),
  calendar: document.getElementById('calendar'),
  seeds: document.getElementById('seeds'),
  basket: document.getElementById('basket'),
  order: document.getElementById('order'),
  hud: document.getElementById('hud'),
  message: document.getElementById('message'),
  toolButtons: [...document.querySelectorAll('[data-tool]')],
  refill: document.getElementById('refill'),
  sell: document.getElementById('sell'),
  endDay: document.getElementById('end-day'),
};

function rerender() {
  renderAll(state, order.current, els);
}

bindInput(state, order, els, rerender);
rerender();
document.body.dataset.ready = '1';
