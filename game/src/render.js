// render.js — everything the player sees: the beds and their plants at each
// growth stage, the watering can, the season calendar, the seed tray, the
// harvest basket and the market order. Plants are drawn as inline SVG so
// every crop stays recognisable from sprout to harvest.

import { CROPS, cropById, seasonOfDay, stageOf, priceToday, STAGE_NAMES } from './crops.js';
import { isRainDay, basketValue, CAN_CAPACITY } from './garden.js';
import { orderText, basketCoversOrder } from './market.js';

const SEASON_COLORS = { Spring: '#7ec850', Summer: '#f4c542', Autumn: '#e8853d', Winter: '#7fb6d9' };

// ---------- plant art ----------

function leaf(cx, cy, rx, ry, rot, fill) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${rot} ${cx} ${cy})"/>`;
}

function sproutArt(crop) {
  const stem = `<path d="M60 82 L60 60" stroke="${crop.deep}" stroke-width="3.4" stroke-linecap="round"/>`;
  const sig = {
    pea: `<path d="M60 62 q10 -8 14 0 q3 7 -4 8" fill="none" stroke="${crop.leaf}" stroke-width="2.6" stroke-linecap="round"/>`,
    bean: leaf(48, 56, 10, 6.5, -28, crop.leaf) + leaf(72, 56, 10, 6.5, 28, crop.leaf),
    melon: leaf(46, 58, 13, 7, -18, crop.leaf) + leaf(74, 58, 13, 7, 18, crop.deep),
    pepper: `<path d="M60 60 L44 48 L58 52 Z" fill="${crop.leaf}"/><path d="M60 60 L76 48 L62 52 Z" fill="${crop.deep}"/>`,
    pumpkin: leaf(60, 54, 16, 9, 0, crop.leaf) + leaf(48, 60, 9, 5, -30, crop.deep),
    root: `<path d="M60 82 L52 58 M60 82 L60 54 M60 82 L68 58" stroke="${crop.leaf}" stroke-width="3" stroke-linecap="round"/>`,
  }[crop.id];
  return stem + sig + leaf(52, 64, 7, 4, -24, crop.leaf) + leaf(68, 64, 7, 4, 24, crop.leaf);
}

function youngArt(crop) {
  switch (crop.id) {
    case 'pea':
      return `<path d="M46 84 L52 34 M74 84 L68 34 M48 52 L72 52" stroke="#8a6a44" stroke-width="3" stroke-linecap="round"/>
        <path d="M60 84 q-8 -20 2 -34 q8 -12 2 -18" fill="none" stroke="${crop.deep}" stroke-width="3"/>
        ${leaf(50, 48, 8, 4.6, -26, crop.leaf)}${leaf(70, 42, 8, 4.6, 24, crop.leaf)}${leaf(58, 34, 7, 4, -12, crop.leaf)}`;
    case 'bean':
      return `<path d="M60 84 L60 30" stroke="${crop.deep}" stroke-width="3.6" stroke-linecap="round"/>
        ${leaf(44, 44, 11, 6, -30, crop.leaf)}${leaf(76, 44, 11, 6, 30, crop.leaf)}
        ${leaf(47, 62, 10, 5.4, -24, crop.deep)}${leaf(73, 62, 10, 5.4, 24, crop.deep)}${leaf(60, 28, 8, 5, 0, crop.leaf)}`;
    case 'melon':
      return `<path d="M24 82 q18 -8 36 -4 q18 4 36 -2" fill="none" stroke="${crop.deep}" stroke-width="3"/>
        ${leaf(34, 70, 15, 8, -14, crop.leaf)}${leaf(62, 66, 16, 8.4, 4, crop.deep)}${leaf(90, 70, 14, 7.6, 16, crop.leaf)}
        <circle cx="74" cy="78" r="5" fill="${crop.fruit}"/>`;
    case 'pepper':
      return `<path d="M60 84 L60 52" stroke="${crop.deep}" stroke-width="3.6" stroke-linecap="round"/>
        ${leaf(42, 54, 12, 5.6, -34, crop.leaf)}${leaf(78, 54, 12, 5.6, 34, crop.leaf)}
        ${leaf(48, 40, 11, 5.2, -20, crop.deep)}${leaf(72, 40, 11, 5.2, 20, crop.deep)}${leaf(60, 32, 9, 5, 0, crop.leaf)}`;
    case 'pumpkin':
      return `<path d="M18 84 q22 -10 42 -5 q20 5 42 -3" fill="none" stroke="${crop.deep}" stroke-width="3.2"/>
        ${leaf(32, 68, 17, 9.4, -16, crop.leaf)}${leaf(62, 62, 18, 10, 2, crop.deep)}${leaf(92, 68, 16, 9, 16, crop.leaf)}
        <circle cx="60" cy="80" r="4.6" fill="${crop.fruit}"/>`;
    default: // root
      return `<path d="M60 80 L44 40 M60 80 L54 34 M60 80 L66 34 M60 80 L76 42" stroke="${crop.leaf}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M48 82 q4 -6 8 0 q-4 4 -8 0 M64 82 q4 -6 8 0 q-4 4 -8 0" fill="${crop.fruit}"/>`;
  }
}

function matureArt(crop) {
  switch (crop.id) {
    case 'pea':
      return `<path d="M42 86 L50 18 M78 86 L70 18 M44 38 L76 38 M46 58 L74 58" stroke="#8a6a44" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M60 86 q-10 -24 0 -44 q9 -18 2 -26" fill="none" stroke="${crop.deep}" stroke-width="3.2"/>
        ${leaf(48, 44, 8, 4.4, -26, crop.leaf)}${leaf(72, 34, 8, 4.4, 24, crop.leaf)}
        <rect x="44" y="46" width="6" height="17" rx="3" fill="${crop.fruit}" transform="rotate(-12 47 54)"/>
        <rect x="70" y="52" width="6" height="17" rx="3" fill="${crop.fruit}" transform="rotate(10 73 60)"/>
        <rect x="57" y="62" width="6" height="16" rx="3" fill="${crop.fruit}"/>`;
    case 'bean':
      return `<path d="M60 86 L60 14 M60 30 q-14 -4 -18 -14 M60 44 q14 -4 18 -14" stroke="${crop.deep}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        ${leaf(42, 34, 11, 6, -30, crop.leaf)}${leaf(78, 34, 11, 6, 30, crop.leaf)}${leaf(60, 16, 8, 5, 0, crop.leaf)}
        <rect x="40" y="48" width="6.4" height="26" rx="3.2" fill="${crop.fruit}" transform="rotate(-9 43 61)"/>
        <rect x="74" y="48" width="6.4" height="26" rx="3.2" fill="${crop.fruit}" transform="rotate(9 77 61)"/>
        <rect x="57" y="56" width="6.4" height="24" rx="3.2" fill="${crop.fruit}"/>`;
    case 'melon':
      return `<path d="M16 84 q22 -9 44 -4 q22 5 44 -3" fill="none" stroke="${crop.deep}" stroke-width="3.2"/>
        ${leaf(30, 68, 15, 8.2, -14, crop.leaf)}${leaf(94, 68, 14, 7.6, 16, crop.deep)}${leaf(58, 60, 13, 7, 0, crop.leaf)}
        <circle cx="62" cy="74" r="15" fill="${crop.fruit}"/>
        <path d="M50 63 q12 22 24 0 M62 59 L62 89" stroke="#d9a51f" stroke-width="2.6" fill="none"/>`;
    case 'pepper':
      return `<path d="M60 86 L60 44" stroke="${crop.deep}" stroke-width="4" stroke-linecap="round"/>
        ${leaf(38, 52, 13, 6, -34, crop.leaf)}${leaf(82, 52, 13, 6, 34, crop.leaf)}
        ${leaf(46, 36, 12, 5.6, -20, crop.deep)}${leaf(74, 36, 12, 5.6, 20, crop.deep)}${leaf(60, 28, 10, 5.4, 0, crop.leaf)}
        <path d="M44 56 q7 3 5 12 q-2 8 -6 8 q-4 0 -5 -8 q-1 -9 6 -12" fill="${crop.fruit}"/>
        <path d="M76 56 q7 3 5 12 q-2 8 -6 8 q-4 0 -5 -8 q-1 -9 6 -12" fill="#f08c1e"/>
        <path d="M60 62 q7 3 5 12 q-2 8 -6 8 q-4 0 -5 -8 q-1 -9 6 -12" fill="${crop.fruit}"/>`;
    case 'pumpkin':
      return `<path d="M14 86 q24 -10 46 -5 q22 5 46 -4" fill="none" stroke="${crop.deep}" stroke-width="3.4"/>
        ${leaf(28, 66, 16, 9, -16, crop.leaf)}${leaf(96, 66, 15, 8.4, 16, crop.deep)}
        <ellipse cx="62" cy="70" rx="21" ry="16" fill="${crop.fruit}"/>
        <path d="M48 58 q-5 12 0 24 M62 54 L62 86 M76 58 q5 12 0 24" stroke="#c96a12" stroke-width="2.6" fill="none"/>
        <path d="M62 54 q2 -7 8 -8" stroke="${crop.deep}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    default: // root
      return `<path d="M38 78 L28 38 M38 78 L36 34 M38 78 L48 40 M82 78 L72 40 M82 78 L84 34 M82 78 L92 38 M60 78 L52 30 M60 78 L68 30" stroke="${crop.leaf}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M31 76 q7 -5 14 0 l-5 14 q-2 4 -4 0 Z" fill="${crop.fruit}"/>
        <path d="M53 76 q7 -5 14 0 l-5 14 q-2 4 -4 0 Z" fill="#e8a34c"/>
        <path d="M75 76 q7 -5 14 0 l-5 14 q-2 4 -4 0 Z" fill="${crop.fruit}"/>`;
  }
}

export function plantSvg(crop, stage) {
  // Sprouts and young plants are scaled up so every stage reads at a glance.
  if (stage === 0) return `<svg viewBox="0 0 120 92" class="plant" aria-hidden="true"><g transform="translate(-15 -21) scale(1.25)">${sproutArt(crop)}</g></svg>`;
  if (stage === 1) return `<svg viewBox="0 0 120 92" class="plant" aria-hidden="true"><g transform="translate(-7 -10) scale(1.12)">${youngArt(crop)}</g></svg>`;
  return `<svg viewBox="0 0 120 92" class="plant" aria-hidden="true">${matureArt(crop)}</svg>`;
}

// A small produce chip used in the seed tray and basket lists.
export function cropChip(crop) {
  return `<span class="chip" style="background:${crop.fruit};border-color:${crop.deep}"></span>`;
}

// ---------- watering can & rain ----------

export function wateringCanSvg() {
  return `<svg viewBox="0 0 120 96" class="can-art" aria-hidden="true">
    <g transform="rotate(-24 60 40)">
      <path d="M34 30 h44 l6 34 q1 8 -8 8 h-40 q-9 0 -8 -8 Z" fill="#3d8fa8"/>
      <path d="M78 38 L104 26 l4 8 L82 50 Z" fill="#357d94"/>
      <circle cx="106" cy="30" r="5" fill="#2b6a7d"/>
      <path d="M34 34 q-16 6 -12 22" fill="none" stroke="#2b6a7d" stroke-width="5" stroke-linecap="round"/>
      <path d="M40 30 q16 -14 32 0" fill="none" stroke="#2b6a7d" stroke-width="5" stroke-linecap="round"/>
    </g>
    <g fill="#57b6dd">
      <circle cx="98" cy="58" r="3.2"/><circle cx="106" cy="66" r="2.8"/><circle cx="90" cy="68" r="2.8"/>
      <circle cx="100" cy="76" r="3"/><circle cx="110" cy="78" r="2.4"/><circle cx="92" cy="82" r="2.6"/>
      <path d="M96 50 l-3 8 M104 52 l-2 8 M88 58 l-3 7" stroke="#57b6dd" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  </svg>`;
}

export function rainSvg() {
  let drops = '';
  for (let i = 0; i < 42; i++) {
    const x = (i * 53) % 760 + 8;
    const y = (i * 37) % 300 + 6;
    drops += `<path d="M${x} ${y} l-5 13" stroke="#8ec9e8" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>`;
  }
  return `<svg viewBox="0 0 780 330" class="rain-art" preserveAspectRatio="none" aria-hidden="true">${drops}</svg>`;
}

// ---------- panels ----------

export function calendarHtml(state) {
  // One row per season-week: the season name leads its seven days.
  let rows = '';
  for (let week = 0; week < 4; week++) {
    const season = seasonOfDay(week * 7 + 1);
    let cells = '';
    for (let d = 1; d <= 7; d++) {
      const day = week * 7 + d;
      const cls = ['cal-day', day === state.day ? 'today' : '', day < state.day ? 'past' : ''].join(' ');
      const rain = isRainDay(day, state.seed) ? '<i class="rain-dot"></i>' : '';
      cells += `<span class="${cls}" style="--sc:${SEASON_COLORS[season]}" title="Day ${day}">${day}${rain}</span>`;
    }
    rows += `<div class="cal-row"><span class="cal-season" style="color:${SEASON_COLORS[season]}">${season}</span>${cells}</div>`;
  }
  return rows;
}

export function seedTrayHtml(state) {
  return CROPS.map((crop, i) => {
    const price = priceToday(crop, state.day);
    const favored = seasonOfDay(state.day) === crop.season;
    const sel = state.selectedSeed === crop.id ? ' selected' : '';
    return `<div class="seed-row${sel}" data-seed="${crop.id}" role="button" tabindex="0" title="Select ${crop.name} (key ${i + 1})">
      ${cropChip(crop)}
      <span class="seed-name">${crop.name}</span>
      <span class="seed-meta">${crop.growDays}d · sells ${price}c${favored ? ' ★' : ''}</span>
      <span class="seed-count">×${state.seeds[crop.id]}</span>
      <button class="buy-btn" data-buy="${crop.id}" title="Buy a seed">+${crop.seedCost}c</button>
    </div>`;
  }).join('');
}

export function basketHtml(state) {
  const rows = CROPS.filter((c) => state.basket[c.id] > 0)
    .map((c) => `<div class="basket-row">${cropChip(c)}<span>${c.name}</span><b>×${state.basket[c.id]}</b><span class="basket-val">${state.basket[c.id] * priceToday(c, state.day)}c</span></div>`)
    .join('');
  const total = basketValue(state);
  return (rows || '<div class="basket-empty">Basket is empty — harvest a Ready bed.</div>') +
    `<div class="basket-total">Basket value <b>${total}c</b></div>`;
}

export function orderHtml(state, order) {
  const ready = basketCoversOrder(state, order);
  const crop = cropById(order.cropId);
  return `<div class="order-card${ready ? ' ready' : ''}${order.filled ? ' filled' : ''}">
    <div class="order-title">Today's market order</div>
    <div class="order-body">${cropChip(crop)} ${orderText(order)}</div>
    <div class="order-note">${order.filled ? 'Order filled — bonus paid.' : ready ? 'Your basket covers it — sell to claim the bonus!' : `${crop.name} loves ${crop.season}: double price then.`}</div>
  </div>`;
}

export function hudHtml(state) {
  const pips = Array.from({ length: CAN_CAPACITY }, (_, i) => `<i class="pip${i < state.can ? ' full' : ''}"></i>`).join('');
  const rain = isRainDay(state.day, state.seed) && !state.over;
  return `<div class="hud-day">Day ${state.day} <span class="hud-season" style="color:${SEASON_COLORS[seasonOfDay(state.day)]}">${seasonOfDay(state.day)}</span>${rain ? ' <span class="hud-rain">Rain</span>' : ''}</div>
    <div class="hud-coins">Coins <b>${state.coins}</b></div>
    <div class="hud-can">Can ${pips}</div>`;
}

// ---------- beds ----------

function bedHtml(state, bed, index) {
  const crop = bed.crop ? cropById(bed.crop) : null;
  const stage = stageOf(bed);
  const wet = bed.water >= 55 ? ' wet' : bed.water >= 25 ? ' moist' : ' dry';
  const focus = state.focusBed === index ? ' focus' : '';
  const ready = stage === 2 ? ' ready' : '';
  const label = crop ? `${crop.name} · ${STAGE_NAMES[stage]}` : 'Empty bed';
  const progress = crop ? `<span class="bed-progress">${Math.min(bed.growth, crop.growDays)}/${crop.growDays}</span>` : '<span class="bed-progress">resting</span>';
  const can = state.wateringBed === index ? `<div class="can-overlay">${wateringCanSvg()}</div>` : '';
  const pop = state.harvestBed === index && crop ? '' : '';
  const harvested = state.harvestBed === index ? '<div class="harvest-pop">Picked!</div>' : '';
  const soilArt = crop ? plantSvg(crop, stage) : state.harvestBed === index ? '' : '<div class="fallow">fallow</div>';
  return `<div class="bed${wet}${focus}${ready}" data-bed="${index}" role="button" tabindex="0" aria-label="Bed ${index + 1}: ${label}">
    <div class="soil">${soilArt}${can}${harvested}${pop}</div>
    <div class="bed-foot">
      <div class="bed-line"><span class="bed-name">${label}</span>${progress}</div>
      <div class="bed-meters">
        <span class="meter-label">Water</span><span class="meter water"><i style="width:${bed.water}%"></i></span>
        <span class="meter-label">Soil</span><span class="meter soil-m"><i style="width:${bed.soil}%"></i></span>
      </div>
    </div>
  </div>`;
}

export function bedsHtml(state) {
  const rain = isRainDay(state.day, state.seed) && !state.over ? `<div class="rain-layer">${rainSvg()}</div>` : '';
  return rain + state.beds.map((bed, i) => bedHtml(state, bed, i)).join('');
}

export function renderAll(state, order, els) {
  els.beds.innerHTML = bedsHtml(state);
  els.calendar.innerHTML = calendarHtml(state);
  els.seeds.innerHTML = seedTrayHtml(state);
  els.basket.innerHTML = basketHtml(state);
  els.order.innerHTML = orderHtml(state, order);
  els.hud.innerHTML = hudHtml(state);
  els.message.textContent = state.message;
  for (const btn of els.toolButtons) {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  }
  els.endDay.textContent = state.over ? 'Season over' : 'End day ▸';
  els.endDay.disabled = state.over;
}
