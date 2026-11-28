// Gobble Getaway — world: spawning, movement and collisions.
// The turkey auto-runs right; the world scrolls left past it. Obstacles and
// pickups spawn ahead at a gap that shrinks as the run gets faster.
import { CFG, clamp } from './config.js';

export function newWorld(rng) {
  return {
    rng,
    distanceM: 0,
    speed: CFG.BASE_SPEED,
    entities: [],
    spawnIn: 420,
    time: 0,
    // px the farmer trails behind the turkey; a stumble shrinks it.
    farmerGap: CFG.FARMER_START_GAP,
    farmerBob: 0,
  };
}

const OBSTACLES = [
  // kind, width, height, y offset from ground, needs duck?
  { kind: 'hay', w: 64, h: 52, dy: 0, duck: false, weight: 3 },
  { kind: 'fence', w: 46, h: 58, dy: 0, duck: false, weight: 3 },
  { kind: 'oven', w: 84, h: 96, dy: 0, duck: false, weight: 2 },
  { kind: 'knife', w: 30, h: 74, dy: 0, duck: false, weight: 2 },
  { kind: 'flyknife', w: 92, h: 26, dy: -72, duck: true, weight: 2 },
];

function pickObstacle(rng, distanceM) {
  const pool = OBSTACLES.filter((o) => o.kind !== 'flyknife' || distanceM > 220);
  const total = pool.reduce((s, o) => s + o.weight, 0);
  let roll = rng() * total;
  for (const o of pool) {
    roll -= o.weight;
    if (roll <= 0) return o;
  }
  return pool[0];
}

function spawnPickup(rng, x, kind) {
  if (kind === 'feather') {
    return { kind: 'feather', x, y: CFG.GROUND_Y - 168, w: 30, h: 30, taken: false, bob: rng() * 6 };
  }
  return { kind: 'corn', x, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: rng() * 6 };
}

export function spawnAhead(world, x) {
  const { rng, distanceM } = world;
  const roll = rng();
  if (roll < 0.62) {
    const o = pickObstacle(rng, distanceM);
    const y = CFG.GROUND_Y + o.dy - o.h;
    world.entities.push({ ...o, x, y, hit: false, kind: o.kind });
    // A corn trail sometimes arcs over a low obstacle as a reward for jumping.
    if ((o.kind === 'hay' || o.kind === 'fence') && rng() < 0.6) {
      for (let i = 0; i < 3; i++) {
        world.entities.push(spawnPickup(rng, x + 8 + i * 34, 'corn'));
      }
    }
  } else if (roll < 0.86) {
    // A row of corn on the ground.
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      world.entities.push(spawnPickup(rng, x + i * 44, 'corn'));
    }
  } else {
    // A golden feather floats high: jump to reach it.
    world.entities.push(spawnPickup(rng, x, 'feather'));
    world.entities.push(spawnPickup(rng, x + 90, 'corn'));
  }
}

export function updateWorld(world, dt) {
  world.time += dt;
  const prog = clamp(world.distanceM / CFG.GOAL_M, 0, 1);
  world.speed = Math.min(
    CFG.MAX_SPEED,
    CFG.BASE_SPEED + prog * 210 + world.distanceM * 0.02,
  );
  const dx = world.speed * dt;
  world.distanceM += dx / CFG.PX_PER_M;
  world.farmerBob += dt * 11;

  for (const e of world.entities) e.x -= dx;
  world.entities = world.entities.filter((e) => e.x > -160);

  world.spawnIn -= dx;
  if (world.spawnIn <= 0) {
    // Gap shrinks from ~680px early to ~500px late, never below the jump arc.
    const gap = 680 - prog * 180;
    spawnAhead(world, CFG.W + 80);
    world.spawnIn = gap * (0.85 + world.rng() * 0.35);
  }
}

// Axis-aligned hit test with a forgiving inner box so near-misses feel fair.
export function turkeyHits(turkey, e) {
  const tx = turkey.x + 10;
  const ty = turkey.y + 8;
  const tw = turkey.w - 20;
  const th = turkey.h - 12;
  const ex = e.x + 6;
  const ey = e.y + 4;
  const ew = e.w - 12;
  const eh = e.h - 8;
  return tx < ex + ew && tx + tw > ex && ty < ey + eh && ty + th > ey;
}

export function turkeyTakes(turkey, e) {
  const cx = turkey.x + turkey.w / 2;
  const cy = turkey.y + turkey.h / 2;
  const ex = e.x + e.w / 2;
  const ey = e.y + e.h / 2;
  const dx = cx - ex;
  const dy = cy - ey;
  return dx * dx + dy * dy < 46 * 46;
}
