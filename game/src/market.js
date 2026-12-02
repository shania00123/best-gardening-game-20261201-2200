// market.js — the daily market order and selling the harvest basket.
// Filling the day's order pays a bonus on top of the normal prices.

import { CROPS, cropById, priceToday } from './crops.js';

// The order is drawn from the day and seed, so every player of a seed sees
// the same market and can plan plantings around it.
export function orderForDay(day, seed = 7) {
  const crop = CROPS[(day * 5 + seed) % CROPS.length];
  const qty = 1 + ((day + seed) % 3);
  const bonus = 6 + qty * 4;
  return { cropId: crop.id, qty, bonus, filled: false };
}

export function orderText(order) {
  const crop = cropById(order.cropId);
  return `${order.qty} × ${crop.name} — bonus +${order.bonus}c`;
}

// Sells everything in the basket at today's prices. Returns coins earned.
export function sellBasket(state) {
  let earned = 0;
  let sold = 0;
  for (const crop of CROPS) {
    const n = state.basket[crop.id];
    if (n > 0) {
      earned += n * priceToday(crop, state.day);
      sold += n;
      state.basket[crop.id] = 0;
    }
  }
  if (sold === 0) {
    state.message = 'The basket is empty — harvest something first.';
    return 0;
  }
  state.coins += earned;
  state.message = `Sold the basket for ${earned} coins.`;
  return earned;
}

// Checks the basket against the order without selling; used to light up the
// order card when it can be filled.
export function basketCoversOrder(state, order) {
  return state.basket[order.cropId] >= order.qty;
}

// Sells the basket and pays the order bonus when the basket covers it.
export function sellBasketWithOrder(state, order) {
  const covers = basketCoversOrder(state, order);
  const earned = sellBasket(state);
  if (earned > 0 && covers && !order.filled) {
    order.filled = true;
    state.coins += order.bonus;
    state.message = `Sold the basket for ${earned} coins, plus the +${order.bonus}c order bonus!`;
    return earned + order.bonus;
  }
  return earned;
}
