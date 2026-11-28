// Gobble Getaway — all canvas drawing: autumn farm scenery, the turkey,
// the chasing farmer, ovens, knives, corn and feathers. Everything is drawn
// with Canvas 2D shapes; the game ships no image assets.
import { CFG, clamp } from './config.js';

function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
  g.addColorStop(0, '#f7c873');
  g.addColorStop(0.45, '#f9a55c');
  g.addColorStop(0.75, '#e87f4d');
  g.addColorStop(1, '#c96f43');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(815, 92, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,196,0.35)';
  ctx.beginPath();
  ctx.arc(815, 92, 62, 0, Math.PI * 2);
  ctx.fill();
}

function clouds(ctx, t, scroll) {
  ctx.fillStyle = 'rgba(255,248,235,0.85)';
  const puffs = [
    [120, 70, 46],
    [420, 48, 36],
    [700, 110, 30],
    [920, 60, 40],
  ];
  for (const [x0, y, r] of puffs) {
    let x = (x0 - scroll * 0.08 - t * 4) % (CFG.W + 240);
    if (x < -120) x += CFG.W + 240;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.9, y + 6, r * 0.7, 0, Math.PI * 2);
    ctx.arc(x - r * 0.9, y + 8, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hillsAndBarn(ctx, scroll) {
  // Rolling hills.
  ctx.fillStyle = '#b56a35';
  ctx.beginPath();
  ctx.moveTo(0, 380);
  for (let x = 0; x <= CFG.W; x += 40) {
    ctx.lineTo(x, 372 + Math.sin((x + scroll * 0.25) * 0.012) * 16);
  }
  ctx.lineTo(CFG.W, CFG.H);
  ctx.lineTo(0, CFG.H);
  ctx.fill();

  // Red barn, drifting slowly in the far distance.
  const bx = 640 - ((scroll * 0.25) % 1400);
  const by = 330;
  ctx.fillStyle = '#a83c2e';
  ctx.fillRect(bx, by, 120, 74);
  ctx.fillStyle = '#7e2a20';
  ctx.beginPath();
  ctx.moveTo(bx - 8, by);
  ctx.lineTo(bx + 60, by - 42);
  ctx.lineTo(bx + 128, by);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(bx + 44, by + 30, 32, 44);
  ctx.strokeStyle = '#7e2a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + 44, by + 30);
  ctx.lineTo(bx + 76, by + 74);
  ctx.moveTo(bx + 76, by + 30);
  ctx.lineTo(bx + 44, by + 74);
  ctx.stroke();

  // Distant trees.
  ctx.fillStyle = '#7d5a2a';
  for (let i = 0; i < 7; i++) {
    const tx = ((i * 173 - scroll * 0.4) % (CFG.W + 200) + CFG.W + 200) % (CFG.W + 200) - 100;
    ctx.fillRect(tx - 4, 348, 8, 34);
    ctx.fillStyle = i % 2 ? '#c96a1e' : '#d98a2b';
    ctx.beginPath();
    ctx.arc(tx, 332, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d5a2a';
  }
}

function ground(ctx, scroll) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, CFG.GROUND_Y, CFG.W, CFG.H - CFG.GROUND_Y);
  ctx.fillStyle = '#a06a33';
  ctx.fillRect(0, CFG.GROUND_Y, CFG.W, 10);
  // Dirt speckles scrolling with the world.
  ctx.fillStyle = 'rgba(60,35,10,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 97 - scroll) % (CFG.W + 60) + CFG.W + 60) % (CFG.W + 60) - 30;
    const y = CFG.GROUND_Y + 22 + ((i * 53) % 56);
    ctx.fillRect(x, y, 14, 4);
  }
  // Fence posts whipping past.
  ctx.fillStyle = '#6e4520';
  for (let x = -((scroll * 1) % 120); x < CFG.W; x += 120) {
    ctx.fillRect(x, CFG.GROUND_Y - 46, 8, 46);
  }
  ctx.fillStyle = '#7d5025';
  ctx.fillRect(0, CFG.GROUND_Y - 34, CFG.W, 6);
}

function drawTurkey(ctx, t, runPhase, opts) {
  const { x, y, ducking, invincible } = opts;
  if (invincible && Math.floor(t * 14) % 2 === 0) return; // blink while hurt
  ctx.save();
  ctx.translate(x, y);
  const bob = ducking ? 0 : Math.abs(Math.sin(runPhase)) * 3;
  // Fan tail.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(-16, -26 - bob, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a86a2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(-16, -24 - bob, 5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body, outlined so the turkey reads against the autumn hills.
  ctx.fillStyle = '#9c6a33';
  ctx.beginPath();
  ctx.ellipse(0, -20 - bob, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a2f14';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.ellipse(4, -14 - bob, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-2, -20 - bob, 15, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(22, -42 - bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(32, -46 - bob);
  ctx.lineTo(46, -41 - bob);
  ctx.lineTo(32, -37 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ctx.beginPath();
  ctx.ellipse(28, -32 - bob, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(26, -46 - bob, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  const swing = Math.sin(runPhase) * 10;
  ctx.beginPath();
  ctx.moveTo(-6, -2 - bob);
  ctx.lineTo(-6 + swing, 8);
  ctx.moveTo(8, -2 - bob);
  ctx.lineTo(8 - swing, 8);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, x, y, bob, gap) {
  ctx.save();
  ctx.translate(x, y);
  const near = clamp(1 - gap / CFG.FARMER_START_GAP, 0, 1);
  const lean = 0.12 + near * 0.18;
  ctx.rotate(lean);
  // Legs.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 7;
  const swing = Math.sin(bob) * 12;
  ctx.beginPath();
  ctx.moveTo(-4, -26);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -26);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Body: overalls and shirt.
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(-14, -58, 30, 34);
  ctx.fillStyle = '#3a4a6b';
  ctx.fillRect(-12, -34, 26, 12);
  // Arm reaching out with a carving knife.
  ctx.strokeStyle = '#c94f3d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(12, -50);
  ctx.lineTo(34, -38);
  ctx.stroke();
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(34, -40);
  ctx.lineTo(58, -30);
  ctx.lineTo(56, -22);
  ctx.lineTo(32, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(30, -36, 8, 8);
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -66, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.ellipse(2, -74, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-8, -88, 20, 14);
  // Angry moustache.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-6, -60, 16, 4);
  ctx.restore();
  // "GRAB HIM!" shout when he is right on the turkey's tail.
  if (gap < 70) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.fillText('COME BACK HERE!', x - 30, y - 108);
  }
}

function drawObstacle(ctx, e, t) {
  ctx.save();
  if (e.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2, e.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6414';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#a87a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 - 8, e.h / 2 - 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.x + 8, e.y + e.h / 2);
    ctx.lineTo(e.x + e.w - 8, e.y + e.h / 2);
    ctx.stroke();
  } else if (e.kind === 'fence') {
    ctx.fillStyle = '#7d5025';
    ctx.fillRect(e.x + 4, e.y, 8, e.h);
    ctx.fillRect(e.x + e.w - 12, e.y, 8, e.h);
    ctx.fillRect(e.x, e.y + 12, e.w, 7);
    ctx.fillRect(e.x, e.y + 32, e.w, 7);
  } else if (e.kind === 'oven') {
    ctx.fillStyle = '#2e2e33';
    ctx.fillRect(e.x, e.y, e.w, e.h);
    ctx.fillStyle = '#45454c';
    ctx.fillRect(e.x + 8, e.y + 10, e.w - 16, 26);
    // Fire glow in the oven window.
    const flick = 0.6 + Math.sin(t * 12 + e.x) * 0.25;
    ctx.fillStyle = `rgba(255,${Math.floor(120 + 80 * flick)},30,${flick})`;
    ctx.fillRect(e.x + 14, e.y + 16, e.w - 28, 14);
    ctx.fillStyle = '#1c1c20';
    ctx.fillRect(e.x + e.w / 2 - 5, e.y - 16, 10, 16);
    ctx.fillStyle = '#d23c2e';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText('HOT!', e.x + e.w / 2 - 14, e.y + 58);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.fillText('OVEN', e.x + e.w / 2 - 15, e.y + 76);
  } else if (e.kind === 'knife') {
    // Carving knife stuck point-down in the dirt, blade up.
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(e.x + 6, e.y + e.h);
    ctx.lineTo(e.x + e.w / 2, e.y);
    ctx.lineTo(e.x + e.w - 6, e.y + e.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(e.x + e.w / 2 - 5, e.y + e.h - 18, 10, 18);
  } else if (e.kind === 'flyknife') {
    // A thrown carving knife spinning through the air: duck!
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
    ctx.rotate(Math.sin(t * 6 + e.x * 0.01) * 0.35);
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(20, -9);
    ctx.lineTo(44, 0);
    ctx.lineTo(20, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-46, -6, 18, 12);
    ctx.restore();
    ctx.fillStyle = '#d23c2e';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.fillText('DUCK!', e.x + 26, e.y - 8);
  }
  ctx.restore();
}

function drawPickup(ctx, e, t) {
  ctx.save();
  const bobY = Math.sin(t * 4 + e.bob) * 4;
  if (e.kind === 'corn') {
    ctx.translate(e.x + 17, e.y + 17 + bobY);
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 15, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae3a';
    ctx.beginPath();
    ctx.ellipse(-6, 8, 5, 10, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, 8, 5, 10, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c99415';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * 5 - 1, -10, 2, 20);
    }
  } else {
    ctx.translate(e.x + 15, e.y + 15 + bobY);
    ctx.rotate(Math.sin(t * 3 + e.bob) * 0.3);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(0, -2, 3.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, game, t) {
  const { world, turkey } = game;
  sky(ctx);
  clouds(ctx, t, world.distanceM * CFG.PX_PER_M);
  hillsAndBarn(ctx, world.distanceM * CFG.PX_PER_M);
  ground(ctx, world.distanceM * CFG.PX_PER_M);

  // Goal gate: the Wild Woods arch at the end of the run.
  const goalX = CFG.W + 120 - (CFG.GOAL_M - world.distanceM) * CFG.PX_PER_M * 0.12;
  if (world.distanceM > CFG.GOAL_M - 260) {
    ctx.fillStyle = '#2e5d33';
    ctx.fillRect(goalX - 8, CFG.GROUND_Y - 150, 16, 150);
    ctx.fillRect(goalX + 92, CFG.GROUND_Y - 150, 16, 150);
    ctx.fillStyle = '#3f7a44';
    ctx.beginPath();
    ctx.arc(goalX + 50, CFG.GROUND_Y - 150, 58, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.fillText('WILD WOODS', goalX - 8, CFG.GROUND_Y - 168);
  }

  for (const e of world.entities) {
    if (e.kind === 'corn' || e.kind === 'feather') drawPickup(ctx, e, t);
    else drawObstacle(ctx, e, t);
  }

  // The farmer trails behind the turkey.
  drawFarmer(ctx, turkey.x - world.farmerGap, CFG.GROUND_Y, world.farmerBob, world.farmerGap);

  drawTurkey(ctx, t, game.runPhase, {
    x: turkey.x,
    y: turkey.y + turkey.h,
    ducking: turkey.ducking,
    invincible: game.invincibleUntil > performance.now(),
  });

  // Distance progress bar along the bottom.
  const prog = clamp(world.distanceM / CFG.GOAL_M, 0, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(24, CFG.H - 26, CFG.W - 48, 10);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(24, CFG.H - 26, (CFG.W - 48) * prog, 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARM', 170, CFG.H - 32);
  ctx.textAlign = 'right';
  ctx.fillText('WILD WOODS', CFG.W - 170, CFG.H - 32);
  ctx.textAlign = 'left';
}
