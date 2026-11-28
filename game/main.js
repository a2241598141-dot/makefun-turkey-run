// Gobble Getaway — a turkey escape runner (Canvas 2D, no libraries, offline).
// Thanksgiving is coming and the farmer is sharpening his carving knife.
// Run 1500 m from the farm to the Wild Woods: jump hay bales, fences, ovens
// and stuck knives, duck under thrown knives, grab corn (+50) and golden
// feathers (+150). Every stumble costs a heart and lets the farmer close in;
// three stumbles — or the farmer catching up — and dinner is served.
import { CFG, clamp, mulberry32 } from './src/config.js';
import { newWorld, updateWorld, turkeyHits, turkeyTakes } from './src/world.js';
import { render } from './src/render.js';
import { sfx, ensureAudio, toggleMute, isMuted } from './src/audio.js';
import { bindInput } from './src/input.js';
import { applyShot } from './src/shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const els = {
  canvas,
  score: document.getElementById('hud-score'),
  dist: document.getElementById('hud-dist'),
  hearts: document.getElementById('hud-hearts'),
  best: document.getElementById('hud-best'),
  overlay: document.getElementById('overlay'),
  status: document.getElementById('status'),
  jumpBtn: document.getElementById('btn-jump'),
  duckBtn: document.getElementById('btn-duck'),
  muteBtn: document.getElementById('btn-mute'),
  pauseBtn: document.getElementById('btn-pause'),
};

const game = {
  state: 'title', // title | playing | paused | caught | escaped
  world: newWorld(mulberry32((Math.random() * 1e9) | 0)),
  turkey: { x: 170, y: CFG.GROUND_Y - 64, w: 64, h: 64, vy: 0, grounded: true, ducking: false },
  hearts: CFG.HEARTS,
  score: 0,
  best: 0,
  runPhase: 0,
  invincibleUntil: 0,
  frozen: false,
  muted: false,
};

try {
  game.best = Number(localStorage.getItem('gobble-getaway-best') || 0) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  if (game.score > game.best) {
    game.best = Math.floor(game.score);
    try {
      localStorage.setItem('gobble-getaway-best', String(game.best));
    } catch {
      // Best score is a nicety, not a requirement.
    }
  }
}

function updateHud() {
  els.score.textContent = String(Math.floor(game.score));
  els.dist.textContent = `${Math.floor(game.world.distanceM)} m / ${CFG.GOAL_M} m`;
  els.hearts.textContent = '♥'.repeat(Math.max(0, game.hearts)) + '♡'.repeat(Math.max(0, CFG.HEARTS - game.hearts));
  els.best.textContent = `Best ${game.best}`;
  els.status.textContent =
    game.state === 'playing'
      ? `Score ${Math.floor(game.score)}, ${Math.floor(game.world.distanceM)} metres, ${game.hearts} hearts.`
      : game.state === 'title'
        ? 'Gobble Getaway. Press Enter or Start to run.'
        : game.state;
}

function showOverlay() {
  const o = els.overlay;
  if (game.state === 'playing') {
    o.classList.add('hidden');
    o.innerHTML = '';
    return;
  }
  o.classList.remove('hidden');
  if (game.state === 'title') {
    o.innerHTML = `
      <div class="panel">
        <h1>🦃 Gobble Getaway</h1>
        <p class="tag">Thanksgiving is coming — and you are the main course.</p>
        <p>Outrun Farmer Bram, leap the ovens and carving knives, and reach the
        <b>Wild Woods, 1500&nbsp;m away</b>. Corn is <b>+50</b>, a golden feather <b>+150</b>.
        Three stumbles and the farmer grabs you.</p>
        <p class="controls">⌨️ <b>Space / ↑ / W</b> jump &nbsp;·&nbsp; <b>↓ / S</b> duck &nbsp;·&nbsp; <b>P</b> pause &nbsp;·&nbsp; <b>M</b> mute<br>
        🖱️ Click to jump, or use the JUMP / DUCK buttons below.</p>
        <button id="btn-start" class="big">▶ Start the escape</button>
        <p class="best">Best score: ${game.best}</p>
      </div>`;
    document.getElementById('btn-start').addEventListener('click', () => startGame());
  } else if (game.state === 'paused') {
    o.innerHTML = `
      <div class="panel">
        <h1>Paused</h1>
        <p>The farmer waits. The oven stays hot. Take a breath.</p>
        <p>Score ${Math.floor(game.score)} · ${Math.floor(game.world.distanceM)} m</p>
        <button id="btn-resume" class="big">▶ Keep running</button>
        <button id="btn-restart2" class="ghost">↻ Restart</button>
      </div>`;
    document.getElementById('btn-resume').addEventListener('click', () => togglePause());
    document.getElementById('btn-restart2').addEventListener('click', () => startGame());
  } else if (game.state === 'caught') {
    o.innerHTML = `
      <div class="panel">
        <h1>🍗 Caught!</h1>
        <p>Farmer Bram got you at ${Math.floor(game.world.distanceM)} m — so close to freedom.</p>
        <p class="final">Score <b>${Math.floor(game.score)}</b> · Best <b>${game.best}</b></p>
        <button id="btn-again" class="big">↻ Run again</button>
      </div>`;
    document.getElementById('btn-again').addEventListener('click', () => startGame());
  } else if (game.state === 'escaped') {
    o.innerHTML = `
      <div class="panel win">
        <h1>🌲 Escaped!</h1>
        <p>You made it to the Wild Woods — no Thanksgiving dinner this year!
        The farmer is still looking for you behind the barn.</p>
        <p class="final">Score <b>${Math.floor(game.score)}</b> · Best <b>${game.best}</b></p>
        <button id="btn-again" class="big">↻ Run again</button>
      </div>`;
    document.getElementById('btn-again').addEventListener('click', () => startGame());
  }
}

function resetRun() {
  game.world = newWorld(mulberry32((Math.random() * 1e9) | 0));
  game.turkey = { x: 170, y: CFG.GROUND_Y - 64, w: 64, h: 64, vy: 0, grounded: true, ducking: false };
  game.hearts = CFG.HEARTS;
  game.score = 0;
  game.runPhase = 0;
  game.invincibleUntil = 0;
  game.frozen = false;
}

function startGame() {
  ensureAudio();
  resetRun();
  game.state = 'playing';
  showOverlay();
  updateHud();
}

function togglePause() {
  if (game.state === 'playing') {
    game.state = 'paused';
    showOverlay();
  } else if (game.state === 'paused') {
    game.state = 'playing';
    showOverlay();
  }
  updateHud();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  saveBest();
  if (escaped) sfx.escaped();
  else sfx.caught();
  showOverlay();
  updateHud();
}

function stumble() {
  game.hearts -= 1;
  game.world.farmerGap = Math.max(0, game.world.farmerGap - CFG.STUMBLE_COST);
  game.invincibleUntil = performance.now() + CFG.INVINCIBLE_MS;
  sfx.stumble();
  if (game.hearts <= 0 || game.world.farmerGap <= CFG.FARMER_CATCH_GAP) {
    endRun(false);
  }
}

function doJump() {
  ensureAudio();
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') {
    startGame();
    return;
  }
  if (game.state !== 'playing') return;
  const t = game.turkey;
  if (t.grounded) {
    t.vy = CFG.JUMP_V;
    t.grounded = false;
    t.ducking = false;
    sfx.jump();
  }
}

function doDuck(down) {
  if (game.state !== 'playing') return;
  const t = game.turkey;
  t.ducking = down && t.grounded;
}

function update(dt) {
  const t = game.turkey;
  const w = game.world;

  // Vertical physics.
  if (!t.grounded) {
    t.vy += CFG.GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= CFG.GROUND_Y - t.h) {
      t.y = CFG.GROUND_Y - t.h;
      t.vy = 0;
      t.grounded = true;
    }
  }
  // Ducking squashes the hitbox; standing restores it.
  const wantH = t.ducking && t.grounded ? 38 : 64;
  if (t.h !== wantH) {
    t.h = wantH;
    if (t.grounded) t.y = CFG.GROUND_Y - t.h;
  }
  if (t.grounded) game.runPhase += dt * (10 + w.speed / 40);

  const before = w.distanceM;
  updateWorld(w, dt);
  game.score += ((w.distanceM - before) * 2);

  // The farmer gains a little whenever the turkey is slow to recover.
  w.farmerGap = clamp(w.farmerGap + dt * 4, CFG.FARMER_CATCH_GAP, CFG.FARMER_START_GAP);

  const invincible = performance.now() < game.invincibleUntil;
  for (const e of w.entities) {
    if (e.taken || e.hit) continue;
    if (e.kind === 'corn' || e.kind === 'feather') {
      if (turkeyTakes(t, e)) {
        e.taken = true;
        game.score += e.kind === 'feather' ? CFG.FEATHER_SCORE : CFG.CORN_SCORE;
        if (e.kind === 'feather') sfx.feather();
        else sfx.pickup();
      }
    } else if (!invincible && turkeyHits(t, e)) {
      e.hit = true;
      stumble();
      if (game.state !== 'playing') return;
    }
  }
  w.entities = w.entities.filter((e) => !e.taken);

  if (w.distanceM >= CFG.GOAL_M) endRun(true);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.state === 'playing' && !game.frozen) update(dt);
  render(ctx, game, now / 1000);
  requestAnimationFrame(loop);
}

// Wire up input and HUD buttons.
bindInput(els, {
  jump: doJump,
  duck: doDuck,
  confirm: () => {
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') startGame();
    else if (game.state === 'paused') togglePause();
  },
  pause: togglePause,
  mute: () => {
    ensureAudio();
    game.muted = toggleMute();
    els.muteBtn.textContent = game.muted ? '🔇' : '🔊';
  },
});
els.muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  ensureAudio();
  game.muted = toggleMute();
  els.muteBtn.textContent = game.muted ? '🔇' : '🔊';
});
els.pauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  togglePause();
});

// Expose the live game for play-testing and screenshots.
window.__game = { game, startGame };
game.updateHud = updateHud;
game.showOverlay = showOverlay;

// Deterministic screenshot scenes (?shot=start|play|chase|end).
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  game.frozen = true;
  applyShot(game, shot);
} else {
  showOverlay();
  updateHud();
}
requestAnimationFrame(loop);
