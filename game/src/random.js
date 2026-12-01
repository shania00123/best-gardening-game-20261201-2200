// Sunpatch Seasons: small seeded random source so weather and orders repeat per seed.
export function makeRng(seed) {
  let state = (Number(seed) >>> 0) || 1;
  function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function nextInt(maxExclusive) {
    return Math.floor(nextFloat() * maxExclusive);
  }
  function chance(probability) {
    return nextFloat() < probability;
  }
  function pick(list) {
    return list[nextInt(list.length)];
  }
  return { nextFloat, nextInt, chance, pick };
}

export function seedFromQuery(searchText) {
  const params = new URLSearchParams(searchText || "");
  const raw = params.get("seed");
  const value = raw === null ? 7 : Number(raw);
  return Number.isFinite(value) ? Math.floor(value) : 7;
}

export function shotFromQuery(searchText) {
  const params = new URLSearchParams(searchText || "");
  const raw = params.get("shot");
  return raw === null ? "" : String(raw).toLowerCase();
}
