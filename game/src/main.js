// Bloomhaven — the main loop: a fixed 60 Hz timestep, a smooth-follow
// camera, screen state, mouse and keyboard wiring, and the translation of
// world events into particles, floating text and sound. No network, no
// build step: this file is the entry point the page loads.
import { CROPS, CROP_ORDER, DAYS_PER_SEASON, SEASONS_PER_YEAR, STEP, STALL, VIEW_H, VIEW_W, WORLD_H, WORLD_W } from './config.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { Particles } from './particles.js';
import { createPlayer, playerHint, playerTargetBed, updatePlayer } from './player.js';
import { drawBed, drawCat, drawCompost, drawDayTint, drawGrass, drawHiveTree, drawHouse, drawMarigold, drawPaths, drawPlayer, drawPond, drawScarecrow, drawStall, drawTrees, drawWeather } from './render.js';
import { drawDayEnd, drawHelp, drawHudBottom, drawHudTop, drawPause, drawShop, drawTitle, drawYearEnd, shopHit } from './hud.js';
import { buySeed, createWorld, interactBed, rollWeather, sellAll, updateWorld } from './world.js';
import { stageShot } from './shots.js';
import { runSelfTest } from './selftest.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shotName = params.get('shot');
const selfTest = params.get('selftest') === '1';

const world = createWorld(seed);
const player = createPlayer();
const input = new Input(canvas);
const sfx = new SoundFX();
const particles = new Particles();
const hudButtons = [];
let shopRects = [];
let helpOpen = false;
let frozen = false; // shot mode: the frame is fixed so screenshots are deterministic
let animT = 0; // animation clock, frozen in shot mode
let best = 0;
try { best = Number(localStorage.getItem('bloomhaven-best') || 0) || 0; } catch (e) { best = 0; }

const camera = { x: 0, y: 140 };

function score() {
  return world.coins + world.totalEarned + world.level * 50 + world.totalHarvested * 5;
}
function gradeFor(s) {
  if (s >= 2500) return 'Master Gardener!';
  if (s >= 1500) return 'Head Gardener';
  if (s >= 900) return 'Fine Gardener';
  if (s >= 400) return 'Keen Sprout';
  return 'Budding Gardener';
}
function saveBest() {
  const s = score();
  if (s > best) {
    best = s;
    try { localStorage.setItem('bloomhaven-best', String(best)); } catch (e) { /* storage unavailable */ }
  }
}

/** Turn a world event into particles, text and sound. */
function handleEvents(events) {
  for (const e of events) {
    if (e.type === 'till') { particles.soilPuff(e.x, e.y); sfx.till(); }
    else if (e.type === 'plant') { particles.leafPop(e.x, e.y, '#7ec850'); particles.sparkle(e.x, e.y); sfx.plant(); if (e.text) particles.floatText(e.x, e.y - 30, e.text, e.colour); }
    else if (e.type === 'water') { particles.waterSpray(e.x, e.y); sfx.water(); }
    else if (e.type === 'harvest') {
      particles.leafPop(e.x, e.y, '#ffd23e');
      particles.coinPop(e.x, e.y);
      particles.addShake(e.shake || 4);
      sfx.harvest();
      if (e.text) particles.floatText(e.x, e.y - 10, e.text, e.colour);
    } else if (e.type === 'weed' || e.type === 'pest') { particles.leafPop(e.x, e.y, '#b8e986'); sfx.weed(); if (e.text) particles.floatText(e.x, e.y - 30, e.text, e.colour); }
    else if (e.type === 'grow') { particles.sparkle(e.x, e.y); }
    else if (e.type === 'weedSpawn' || e.type === 'pestSpawn') { if (e.text) particles.floatText(e.x, e.y, e.text, e.colour); }
    else if (e.type === 'levelUp') { sfx.levelUp(); particles.floatText(player.x, player.y - 70, e.text, e.colour); }
    else if (e.type === 'season') { sfx.season(); if (e.text) particles.floatText(640, 120, e.text, e.colour); }
    else if (e.type === 'dayEnd') { sfx.dayEnd(); }
    else if (e.type === 'yearEnd') { sfx.season(); saveBest(); }
    else if (e.type === 'locked') { sfx.error(); if (e.text) particles.floatText(e.x, e.y - 30, e.text, e.colour); }
    else if (e.type === 'noop') { sfx.error(); }
  }
}

function nearStall() {
  return Math.hypot(STALL.x + STALL.w / 2 - player.x, STALL.y + STALL.h / 2 - player.y) < 150;
}

function openShop() { world.shopOpen = true; sfx.unlock(); sfx.click(); }
function closeShop() { world.shopOpen = false; sfx.click(); }

function restartYear() {
  const fresh = createWorld(world.seed + 1);
  Object.keys(fresh).forEach((k) => { world[k] = fresh[k]; });
  player.x = 700; player.y = 600; player.vx = 0; player.vy = 0; player.moveTarget = null;
  world.screen = 'play';
  rollWeather(world);
}

function advanceScreen() {
  if (world.screen === 'title') { world.screen = 'play'; sfx.unlock(); sfx.click(); }
  else if (world.screen === 'dayEnd') { world.screen = 'play'; sfx.click(); }
  else if (world.screen === 'yearEnd') {
    world.endless = true;
    world.yearDone = false;
    world.screen = 'play';
    sfx.click();
  }
}

// One-shot keys.
input.onKey = (code) => {
  sfx.unlock();
  if (code === 'Enter' || code === 'NumpadEnter') {
    if (helpOpen) { helpOpen = false; return; }
    if (world.shopOpen) return;
    advanceScreen();
    return;
  }
  if (code === 'KeyB') {
    if (world.screen === 'play') { if (world.shopOpen) closeShop(); else openShop(); }
    return;
  }
  if (code === 'KeyM') { world.muted = !world.muted; sfx.setMuted(world.muted); return; }
  if (code === 'KeyH') { if (world.screen === 'play') helpOpen = !helpOpen; return; }
  if (code === 'KeyP' || code === 'Escape') {
    if (helpOpen) { helpOpen = false; return; }
    if (world.shopOpen) { closeShop(); return; }
    if (world.screen === 'play') { world.paused = !world.paused; sfx.click(); }
    return;
  }
  if (code === 'KeyR') {
    if (world.screen === 'play' && world.paused) restartYear();
    else if (world.screen === 'yearEnd') restartYear();
    return;
  }
  if (code === 'KeyX') {
    if (world.screen === 'play' && (nearStall() || world.shopOpen)) {
      const sold = sellAll(world);
      if (sold.count > 0) {
        particles.coinPop(player.x, player.y - 40);
        particles.floatText(player.x, player.y - 60, `Sold ${sold.count} crops for ${sold.earned} 🪙`, '#ffd23e');
        sfx.coin();
      } else sfx.error();
    }
    return;
  }
  if (code.startsWith('Digit')) {
    const n = Number(code.slice(5));
    if (n >= 1 && n <= CROP_ORDER.length) {
      const id = CROP_ORDER[n - 1];
      if (world.level >= CROPS[id].unlockLevel) { world.selectedSeed = id; sfx.click(); }
      else sfx.error();
    }
  }
};

/** Handle one mouse click, in screen space. */
function handleClick(mx, my) {
  sfx.unlock();
  if (world.screen === 'title') { advanceScreen(); return; }
  if (world.screen === 'dayEnd' || world.screen === 'yearEnd') { advanceScreen(); return; }
  if (world.screen !== 'play') return;
  if (helpOpen) { helpOpen = false; return; }
  if (world.shopOpen) {
    const hit = shopHit(shopRects, mx, my);
    if (hit) {
      if (hit.action === 'close') closeShop();
      else if (hit.action === 'buy') {
        if (buySeed(world, hit.id)) { sfx.buy(); particles.floatText(player.x, player.y - 60, `Bought ${CROPS[hit.id].name} seed`, '#b8e986'); }
        else sfx.error();
      } else if (hit.action === 'sell') {
        const sold = sellAll(world);
        if (sold.count > 0) { sfx.coin(); particles.floatText(640, 200, `Sold ${sold.count} crops for ${sold.earned} 🪙`, '#ffd23e'); }
        else sfx.error();
      }
    } else if (my < 80 || my > 460 || mx < 340 || mx > 940) closeShop();
    return;
  }
  // HUD buttons.
  for (const b of hudButtons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      if (b.id === 'mute') { world.muted = !world.muted; sfx.setMuted(world.muted); }
      if (b.id === 'help') helpOpen = true;
      if (b.id === 'pause') world.paused = !world.paused;
      sfx.click();
      return;
    }
  }
  // Seed hotbar: click a slot to select that seed.
  const hotY = 480 - 62;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const sx = 10 + 58 + i * 54;
    if (mx >= sx - 4 && mx <= sx + 44 && my >= hotY + 6 && my <= hotY + 48) {
      const id = CROP_ORDER[i];
      if (world.level >= CROPS[id].unlockLevel) { world.selectedSeed = id; sfx.click(); }
      else sfx.error();
      return;
    }
  }
  // World click: walk there; a bed or the stall becomes the work target.
  const wx = mx + camera.x;
  const wy = my + camera.y;
  let targetBed = null;
  for (const bed of world.beds) {
    if (wx >= bed.x && wx <= bed.x + bed.w && wy >= bed.y && wy <= bed.y + bed.h) { targetBed = bed; break; }
  }
  if (targetBed) {
    const d = Math.hypot(player.x - (targetBed.x + targetBed.w / 2), player.y - (targetBed.y + targetBed.h / 2));
    if (d < 120 && player.actionCooldown <= 0) {
      // Already standing by it: work it at once.
      player.actionCooldown = 0.35;
      player.swing = 1;
      handleEvents(interactBed(world, targetBed));
      return;
    }
    player.moveTarget = { x: targetBed.x + targetBed.w / 2, y: targetBed.y + targetBed.h + 26, bed: targetBed };
    return;
  }
  if (wx >= STALL.x - 10 && wx <= STALL.x + STALL.w + 10 && wy >= STALL.y - 10 && wy <= STALL.y + STALL.h + 10) {
    if (nearStall()) { openShop(); return; }
    player.moveTarget = { x: STALL.x + STALL.w / 2, y: STALL.y + STALL.h + 24, stall: true };
    return;
  }
  player.moveTarget = { x: wx, y: wy, bed: null };
}

/** One fixed step of the game. */
function step(dt) {
  if (world.screen === 'play' && !world.paused && !world.shopOpen) {
    // Stall interact on the buffered key, before the player consumes it.
    const bedNear = playerTargetBed(player, world);
    if (!bedNear && nearStall() && input.takeInteract()) { openShop(); }
    const events = updatePlayer(player, input, world, dt);
    handleEvents(events);
    const worldEvents = updateWorld(world, dt);
    handleEvents(worldEvents);
    sfx.ambient(dt, world.weather, world.timeOfDay);
  } else if (world.screen === 'play' && world.shopOpen) {
    // Shop open: the garden waits.
  }
  particles.update(dt);
  input.endFrame();
}

/** Smooth-follow camera: eases toward the player, never glued rigidly. */
function updateCamera(dt) {
  const tx = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
  const ty = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2));
  const k = 1 - Math.exp(-5.5 * dt);
  camera.x += (tx - camera.x) * k;
  camera.y += (ty - camera.y) * k;
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.translate(-camera.x + particles.shakeX, -camera.y + particles.shakeY);
  drawGrass(ctx, world, camera);
  drawPaths(ctx);
  drawHouse(ctx);
  drawCompost(ctx);
  drawTrees(ctx);
  drawHiveTree(ctx, animT);
  drawScarecrow(ctx, animT);
  drawPond(ctx, animT);
  drawStall(ctx, world, animT);
  const target = world.screen === 'play' ? playerTargetBed(player, world) : null;
  for (const bed of world.beds) drawBed(ctx, bed, bed === target, animT, world);
  drawCat(ctx, world.cat, animT);
  drawMarigold(ctx, world.marigold, animT);
  drawPlayer(ctx, player, animT);
  drawWeather(ctx, world, camera);
  particles.draw(ctx);
  ctx.restore();
  drawDayTint(ctx, world);
  if (world.screen !== 'title') {
    drawHudTop(ctx, world, hudButtons);
    // The shop is a modal between the top and bottom HUD: hide the bottom
    // bars while it is open, or its panel slices the HARVEST label in half.
    if (!world.shopOpen) drawHudBottom(ctx, world, world.screen === 'play' ? playerHint(player, world) : '');
  }
  if (world.shopOpen) shopRects = drawShop(ctx, world);
  if (helpOpen) drawHelp(ctx);
  if (world.screen === 'title') drawTitle(ctx, world, best, animT);
  if (world.screen === 'dayEnd') drawDayEnd(ctx, world, animT);
  if (world.screen === 'yearEnd') drawYearEnd(ctx, world, score(), gradeFor(score()), animT);
  if (world.paused && world.screen === 'play') drawPause(ctx);
}

// Staged screenshot mode: set the scene, freeze the clock, render once.
if (shotName) {
  stageShot(shotName, world, player);
  frozen = true;
  animT = 3.7;
  // Every staged shot frames the whole garden in one 1280x480 view: house,
  // beds, stall, pond, hive tree and meadow all read in the same frame.
  camera.x = 0; camera.y = 140;
  if (shotName === 'play') {
    // Freeze a spray of water mid-air beside the gardener, so the watering
    // action reads in the still frame. The spray falls on the corn bed,
    // the nearest bed to the gardener.
    const bed = world.beds[2];
    particles.waterSpray(bed.x + bed.w - 10, bed.y + bed.h / 2 - 6);
    particles.update(0.22);
    particles.update(0.12);
  } else if (shotName === 'harvest') {
    // Freeze a burst of leaves and coins mid-air over the ready pumpkin bed.
    const bed = world.beds[11];
    particles.leafPop(bed.x + bed.w / 2, bed.y + bed.h / 2 - 10, '#ffd23e');
    particles.coinPop(bed.x + bed.w / 2, bed.y + bed.h / 2 - 20);
    particles.floatText(bed.x + bed.w / 2, bed.y - 16, 'Pumpkin harvested! +39 🪙', '#ffe066');
    particles.update(0.15);
    particles.update(0.08);
  }
  render();
  window.__ready = true;
}

let last = performance.now();
let acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  if (frozen) { render(); return; }
  animT += dt;
  acc += dt;
  let n = 0;
  while (acc >= STEP && n < 5) {
    // Stall arrival: opening the shop when the walk target is reached.
    const hadTarget = player.moveTarget;
    step(STEP);
    if (hadTarget && hadTarget.stall && !player.moveTarget && world.screen === 'play' && !world.shopOpen) openShop();
    acc -= STEP;
    n += 1;
  }
  if (n === 5) acc = 0;
  if (input.takeClick()) {
    const { x, y } = input.mouse;
    handleClick(x, y);
  }
  updateCamera(dt);
  render();
}

window.__game = { world, player, camera, score, gradeFor };
window.__ready = true;
if (selfTest) {
  const result = runSelfTest(window.__game);
  document.title = `Bloomhaven self-test: ${result.summary}`;
  render();
} else if (!shotName) {
  requestAnimationFrame(frame);
}
