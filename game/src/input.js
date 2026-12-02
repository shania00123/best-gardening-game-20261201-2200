// input.js — mouse and keyboard: clicking beds and panel buttons, and the
// keyboard shortcuts (1–6 pick a seed, P/W/H tools, arrows move, Enter acts,
// R refills the can, E ends the day, S sells the basket).

import { CROPS } from './crops.js';
import { plantSeed, waterBed, harvestBed, refillCan, endDay, buySeed } from './garden.js';
import { sellBasketWithOrder } from './market.js';

export function applyToolToBed(state, bedIndex) {
  state.focusBed = bedIndex;
  if (state.tool === 'plant') return plantSeed(state, bedIndex);
  if (state.tool === 'water') return waterBed(state, bedIndex);
  return harvestBed(state, bedIndex);
}

export function bindInput(state, order, els, rerender) {
  const act = (fn) => { fn(); rerender(); };

  els.beds.addEventListener('click', (ev) => {
    const bedEl = ev.target.closest('[data-bed]');
    if (bedEl) act(() => applyToolToBed(state, Number(bedEl.dataset.bed)));
  });

  els.seeds.addEventListener('click', (ev) => {
    const buy = ev.target.closest('[data-buy]');
    if (buy) return act(() => buySeed(state, buy.dataset.buy));
    const row = ev.target.closest('[data-seed]');
    if (row) act(() => { state.selectedSeed = row.dataset.seed; state.tool = 'plant'; });
  });

  for (const btn of els.toolButtons) {
    btn.addEventListener('click', () => act(() => { state.tool = btn.dataset.tool; }));
  }
  els.refill.addEventListener('click', () => act(() => refillCan(state)));
  els.sell.addEventListener('click', () => act(() => sellBasketWithOrder(state, order.current)));
  els.endDay.addEventListener('click', () => act(() => { endDay(state); order.refresh(); }));

  document.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      act(() => { state.selectedSeed = CROPS[Number(key) - 1].id; state.tool = 'plant'; });
    } else if (key === 'p') act(() => { state.tool = 'plant'; });
    else if (key === 'w') act(() => { state.tool = 'water'; });
    else if (key === 'h') act(() => { state.tool = 'harvest'; });
    else if (key === 'r') act(() => refillCan(state));
    else if (key === 's') act(() => sellBasketWithOrder(state, order.current));
    else if (key === 'e') act(() => { endDay(state); order.refresh(); });
    else if (key === 'enter' || key === ' ') {
      ev.preventDefault();
      act(() => applyToolToBed(state, state.focusBed));
    } else if (key.startsWith('arrow')) {
      ev.preventDefault();
      act(() => moveFocus(state, key));
    }
  });
}

function moveFocus(state, key) {
  const col = state.focusBed % 4;
  const row = Math.floor(state.focusBed / 4);
  let next = state.focusBed;
  if (key === 'arrowleft') next = row * 4 + Math.max(0, col - 1);
  if (key === 'arrowright') next = row * 4 + Math.min(3, col + 1);
  if (key === 'arrowup') next = Math.max(0, row - 1) * 4 + col;
  if (key === 'arrowdown') next = Math.min(2, row + 1) * 4 + col;
  state.focusBed = next;
}
