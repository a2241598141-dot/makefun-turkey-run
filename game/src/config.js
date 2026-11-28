// Gobble Getaway — shared tuning and helpers.
// A turkey flees the farm for the Wild Woods, 1500 m away.
export const CFG = {
  W: 960,
  H: 540,
  GROUND_Y: 462,
  GOAL_M: 1500,
  GRAVITY: 2500,
  JUMP_V: -860,
  BASE_SPEED: 270,
  MAX_SPEED: 545,
  HEARTS: 3,
  // px of world per metre of distance shown in the HUD.
  PX_PER_M: 16,
  // How close the farmer may get (px behind the turkey) before the catch.
  FARMER_CATCH_GAP: 6,
  FARMER_START_GAP: 150,
  STUMBLE_COST: 55,
  INVINCIBLE_MS: 1400,
  CORN_SCORE: 50,
  FEATHER_SCORE: 150,
};

// Small deterministic RNG so screenshot scenes are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
