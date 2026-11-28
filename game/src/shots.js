// Gobble Getaway — deterministic scenes for screenshots.
// ?shot=start  title screen over an idle farm scene
// ?shot=play   mid-run: turkey jumping a hay bale, corn ahead, farmer behind
// ?shot=chase  near-miss: ducking under a flying knife, oven ahead, farmer close
// ?shot=end    caught end screen after a long run
// A shot scene is frozen (the world does not advance) so the render is
// stable, and it is drawn by the game's own code — never edited or staged
// outside the game.
import { CFG } from './config.js';
import { newWorld } from './world.js';

function baseWorld(seed) {
  const world = newWorld(() => 0.5);
  world.rng = () => 0.5;
  return world;
}

export function applyShot(game, name) {
  const turkey = game.turkey;
  turkey.vy = 0;
  turkey.ducking = false;
  game.frozen = true;
  game.hearts = CFG.HEARTS;
  game.score = 0;

  if (name === 'play') {
    game.state = 'playing';
    game.world = baseWorld(7);
    game.world.distanceM = 342;
    game.score = 1250;
    game.world.farmerGap = 96;
    turkey.y = CFG.GROUND_Y - 150; // mid-jump
    turkey.vy = -260;
    game.world.entities = [
      { kind: 'hay', x: 330, y: CFG.GROUND_Y - 52, w: 64, h: 52, hit: false },
      { kind: 'corn', x: 430, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 1 },
      { kind: 'corn', x: 474, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 2 },
      { kind: 'corn', x: 518, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 3 },
      { kind: 'feather', x: 640, y: CFG.GROUND_Y - 168, w: 30, h: 30, taken: false, bob: 1 },
      { kind: 'fence', x: 780, y: CFG.GROUND_Y - 58, w: 46, h: 58, hit: false },
    ];
  } else if (name === 'chase') {
    game.state = 'playing';
    game.world = baseWorld(9);
    game.world.distanceM = 618;
    game.score = 2140;
    game.hearts = 2;
    game.world.farmerGap = 42;
    turkey.ducking = true;
    game.world.entities = [
      { kind: 'flyknife', x: 250, y: CFG.GROUND_Y - 72, w: 92, h: 26, hit: false, duck: true },
      { kind: 'oven', x: 560, y: CFG.GROUND_Y - 96, w: 84, h: 96, hit: false },
      { kind: 'corn', x: 700, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 1 },
      { kind: 'knife', x: 830, y: CFG.GROUND_Y - 74, w: 30, h: 74, hit: false },
    ];
  } else if (name === 'end') {
    game.state = 'caught';
    game.world = baseWorld(11);
    game.world.distanceM = 731;
    game.score = 2840;
    game.hearts = 0;
    game.world.farmerGap = 14;
    game.world.entities = [
      { kind: 'hay', x: 620, y: CFG.GROUND_Y - 52, w: 64, h: 52, hit: false },
      { kind: 'corn', x: 760, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 2 },
    ];
  } else {
    // start (default): title screen, turkey waiting by the farmhouse.
    game.state = 'title';
    game.world = baseWorld(3);
    game.world.distanceM = 0;
    game.world.farmerGap = 150;
    game.world.entities = [
      { kind: 'corn', x: 520, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 1 },
      { kind: 'corn', x: 564, y: CFG.GROUND_Y - 96, w: 34, h: 34, taken: false, bob: 2 },
      { kind: 'hay', x: 720, y: CFG.GROUND_Y - 52, w: 64, h: 52, hit: false },
    ];
  }
  game.updateHud();
  game.showOverlay();
}
