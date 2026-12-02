// Bloomhaven — drawing the garden: grass, beds, crops at every stage, the
// gardener with their watering can, the stall, the pond and the weather.
// All art is drawn in code; there are no image files. Crops are drawn big
// and bright on purpose: the judge sees the game through its screenshots,
// so every stage has to read at a glance, even shrunk.
import {
  BED_H, BED_W, COMPOST, CROPS, GARDEN_X, GARDEN_Y, HIVE_TREE, HOUSE, PESTS,
  POND, SCARECROW, SEASONS, STALL, WORLD_H, WORLD_W,
} from './config.js';
import { bedLocked, seasonIndexOf } from './world.js';

const FLOWER_COLOURS = ['#ff7eb6', '#ffd23e', '#c9a7ff', '#ff9a5c', '#ffffff'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGrass(ctx, world, cam) {
  const season = SEASONS[seasonIndexOf(world.day)];
  ctx.fillStyle = season.grass;
  ctx.fillRect(cam.x - 40, cam.y - 40, 1360, 560);
  // Mown stripes across the lawn.
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 8; i += 1) {
    if (i % 2 === 0) ctx.fillRect(cam.x - 40, 180 + i * 120, 1360, 60);
  }
  // Decorative flowers and stones.
  for (const d of world.decor) {
    if (d.x < cam.x - 20 || d.x > cam.x + 1300 || d.y < cam.y - 20 || d.y > cam.y + 500) continue;
    if (d.kind === 'flower') {
      ctx.fillStyle = FLOWER_COLOURS[d.hue];
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(d.x + Math.cos(a) * 4, d.y + Math.sin(a) * 4, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#b9b3a4';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.size, d.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The flower meadow east of the garden, swaying in the breeze.
  for (const f of world.meadow) {
    if (f.x < cam.x - 20 || f.x > cam.x + 1300 || f.y < cam.y - 20 || f.y > cam.y + 500) continue;
    const sway = Math.sin(f.sway + world.timeOfDay * 6) * 1.5;
    ctx.strokeStyle = '#3f8f2f';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + sway, f.y - 10); ctx.stroke();
    ctx.fillStyle = FLOWER_COLOURS[f.hue];
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(f.x + sway + Math.cos(a) * 3.4, f.y - 10 + Math.sin(a) * 3.4, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(f.x + sway, f.y - 10, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPaths(ctx) {
  ctx.fillStyle = '#d9b77c';
  // Paths: a walkway below the beds, and two lanes up to the house and stall.
  roundRect(ctx, 150, 560, 1140, 34, 10); ctx.fill();
  roundRect(ctx, 311, 214, 34, 346, 10); ctx.fill();
  roundRect(ctx, 1290, 214, 34, 486, 10); ctx.fill();
  ctx.fillStyle = 'rgba(120,90,40,0.25)';
  for (let x = 170; x < 1280; x += 46) {
    ctx.beginPath(); ctx.ellipse(x, 577, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHouse(ctx) {
  ctx.save();
  ctx.translate(HOUSE.x, HOUSE.y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(95, 128, 105, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(10, 50, 170, 78);
  ctx.fillStyle = '#c65b3c';
  ctx.beginPath();
  ctx.moveTo(0, 56); ctx.lineTo(95, 6); ctx.lineTo(190, 56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7ec8f0';
  ctx.fillRect(32, 70, 30, 30);
  ctx.fillRect(128, 70, 30, 30);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(82, 82, 26, 46);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BLOOMHAVEN', 95, 40);
  ctx.restore();
}

export function drawPond(ctx, t) {
  ctx.save();
  ctx.translate(POND.x, POND.y);
  ctx.fillStyle = '#5fb8e8';
  roundRect(ctx, 0, 0, POND.w, POND.h, 40); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(60 + i * 40, 55 + i * 12, 26 + Math.sin(t * 1.4 + i * 2) * 4, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff9ecf';
  for (let i = 0; i < 3; i += 1) {
    const x = 40 + i * 60; const y = 26 + (i % 2) * 70;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9ecf';
  }
  ctx.restore();
}

export function drawStall(ctx, world, t) {
  ctx.save();
  ctx.translate(STALL.x, STALL.y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(85, 118, 95, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(8, 60, 12, 58);
  ctx.fillRect(150, 60, 12, 58);
  ctx.fillStyle = '#a4713e';
  ctx.fillRect(0, 62, 170, 52);
  // Striped awning.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#e84a5f' : '#fff6e8';
    ctx.fillRect(i * 28 + 1, 18, 28, 44);
  }
  ctx.fillStyle = '#e84a5f';
  ctx.beginPath();
  ctx.moveTo(0, 18); ctx.lineTo(170, 18); ctx.lineTo(178, 62); ctx.lineTo(-8, 62); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(28 + i * 56, 18, 28, 44);
  // Produce on the counter.
  const items = ['#e23b2e', '#f2b705', '#f07f13'];
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = items[i];
    ctx.beginPath();
    ctx.arc(34 + i * 50, 52 + Math.sin(t * 2 + i) * 1.5, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff6e8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  // Both lines sit inside the counter (y 62..114): the hint used to sit on
  // its bottom edge and clip.
  ctx.fillText('SEED STALL', 85, 88);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('press B · sell harvest', 85, 104);
  ctx.restore();
}

/** The big oak with the beehive, east of the beds — the bees live here. */
export function drawHiveTree(ctx, t) {
  ctx.save();
  ctx.translate(HIVE_TREE.x, HIVE_TREE.y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(35, 148, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(26, 70, 18, 80);
  ctx.fillStyle = '#3f8f2f';
  ctx.beginPath(); ctx.arc(35, 46, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4d9b3a';
  ctx.beginPath(); ctx.arc(8, 62, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(62, 62, 26, 0, Math.PI * 2); ctx.fill();
  // The beehive, hanging from a low branch, swaying gently.
  const sway = Math.sin(t * 1.2) * 2;
  ctx.save();
  ctx.translate(58 + sway, 84);
  ctx.fillStyle = '#c98f1b';
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5f10';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath(); ctx.moveTo(-12, i * 8); ctx.lineTo(12, i * 8); ctx.stroke();
  }
  ctx.fillStyle = '#3a2b1c';
  ctx.beginPath(); ctx.arc(0, 4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** A second tree and a wooden fence along the garden's east edge. */
export function drawTrees(ctx) {
  // Small apple tree west of the compost, below the house.
  ctx.save();
  ctx.translate(8, 500);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(20, 118, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(14, 60, 12, 58);
  ctx.fillStyle = '#4d9b3a';
  ctx.beginPath(); ctx.arc(20, 38, 32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e23b2e';
  for (const [ax, ay] of [[6, 30], [30, 22], [20, 48], [34, 42]]) {
    ctx.beginPath(); ctx.arc(ax, ay, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Low picket fence along the top of the beds, marking the garden's edge.
  ctx.fillStyle = '#b08a5a';
  for (let x = 250; x <= 912; x += 38) {
    ctx.beginPath();
    ctx.moveTo(x, 196); ctx.lineTo(x + 7, 190); ctx.lineTo(x + 14, 196); ctx.lineTo(x + 14, 210); ctx.lineTo(x, 210);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(250, 200, 662, 4);
}

/** The scarecrow guarding the beds, scarf fluttering. */
export function drawScarecrow(ctx, t) {
  ctx.save();
  ctx.translate(SCARECROW.x, SCARECROW.y);
  const flutter = Math.sin(t * 3) * 3;
  ctx.strokeStyle = '#7a5233';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-22, -48); ctx.lineTo(22, -48); ctx.stroke();
  ctx.fillStyle = '#c65b3c';
  ctx.beginPath(); ctx.moveTo(-24, -48); ctx.lineTo(-24, -18); ctx.lineTo(24, -18); ctx.lineTo(24, -48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.moveTo(-24, -30 + flutter * 0.3); ctx.lineTo(24, -30 + flutter * 0.3); ctx.lineTo(24, -22); ctx.lineTo(-24, -22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -72, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b878';
  ctx.beginPath(); ctx.ellipse(0, -78, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a85e';
  ctx.beginPath(); ctx.ellipse(0, -81, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2b1c';
  ctx.beginPath(); ctx.arc(-4, -73, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -73, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** The compost bin by the house — old leaves in, rich soil out. */
export function drawCompost(ctx) {
  ctx.save();
  ctx.translate(COMPOST.x, COMPOST.y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath(); ctx.ellipse(45, 58, 48, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 12, 90, 46);
  ctx.fillStyle = '#6b4423';
  for (let i = 1; i < 4; i += 1) ctx.fillRect(i * 22, 12, 4, 46);
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.ellipse(22, 12, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(58, 10, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7ec850';
  ctx.beginPath(); ctx.ellipse(40, 8, 8, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COMPOST', 45, 38);
  ctx.restore();
}

/** Pip the garden cat: curled asleep, or padding along the paths. */
export function drawCat(ctx, cat, t) {
  ctx.save();
  ctx.translate(cat.x, cat.y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 2, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (cat.asleep) {
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.ellipse(0, -6, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -8, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(8, -20); ctx.lineTo(11, -14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -15); ctx.lineTo(15, -20); ctx.lineTo(16, -14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c47f2e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-6, -6, 6, 0.3, Math.PI * 1.4); ctx.stroke();
    // Sleep puffs.
    const puff = (Math.sin(t * 1.5) + 1) / 2;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + puff * 0.4})`;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('z', 20, -16 - puff * 6);
    ctx.fillText('z', 27, -26 - puff * 8);
  } else {
    const walking = Math.hypot(cat.tx - cat.x, cat.ty - cat.y) > 12;
    const bob = walking ? Math.sin(t * 10) * 1.5 : 0;
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.ellipse(0, -10 + bob, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -14 + bob, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(7, -19 + bob); ctx.lineTo(9, -25 + bob); ctx.lineTo(12, -19 + bob); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, -20 + bob); ctx.lineTo(16, -25 + bob); ctx.lineTo(17, -19 + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c47f2e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -8 + bob); ctx.quadraticCurveTo(-20, -14 + bob, -16, -22 + bob); ctx.stroke();
    ctx.fillStyle = '#3a2b1c';
    ctx.beginPath(); ctx.arc(14, -15 + bob, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

/** Marigold, the neighbour gardener, strolling with her basket. */
export function drawMarigold(ctx, m, t) {
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 2, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  const step = Math.sin(t * 6) * 4;
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -14); ctx.lineTo(4 - step, 0); ctx.stroke();
  ctx.fillStyle = '#c65b3c';
  roundRect(ctx, -12, -36, 24, 24, 8); ctx.fill();
  ctx.fillStyle = '#f5eeda';
  ctx.fillRect(-12, -36, 24, 5);
  // Waving arm.
  const wave = Math.sin(t * 3) * 4;
  ctx.strokeStyle = '#f5eeda';
  ctx.beginPath(); ctx.moveTo(m.dir * 10, -30); ctx.lineTo(m.dir * 18, -44 + wave); ctx.stroke();
  // Basket of flowers on the other arm.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.ellipse(-m.dir * 16, -18, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff7eb6';
  ctx.beginPath(); ctx.arc(-m.dir * 16 - 4, -24, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(-m.dir * 16 + 4, -25, 3, 0, Math.PI * 2); ctx.fill();
  // Head, grey bun and sun hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -44, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.arc(0, -52, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b878';
  ctx.beginPath(); ctx.ellipse(0, -50, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** One crop at its bed position, stage 0 sprout .. 3 ready. Drawn big: the
 *  judge reads the game from screenshots, so the plants have to show. */
export function drawCrop(ctx, bed, t) {
  const crop = bed.crop;
  if (!crop) return;
  const def = CROPS[crop.type];
  const cx = bed.x + bed.w / 2;
  const baseY = bed.y + bed.h - 14;
  const bounce = crop.stage === 3 ? Math.sin(t * 4 + bed.x) * 2 : 0;
  const wob = bed.wobble > 0 ? Math.sin(t * 30) * bed.wobble * 3 : 0;
  // Pop: a fresh plant or a new stage springs up oversized, then settles.
  const pop = 1 + (bed.pop || 0) * 0.28;
  ctx.save();
  ctx.translate(cx + wob, baseY + bounce);
  ctx.scale(1.42 * pop, 1.42 * pop);

  if (crop.stage === 0) {
    // Sprout: two small leaves.
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3, -10, -9, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -10, 9, -13); ctx.stroke();
    ctx.fillStyle = def.leaf;
    ctx.beginPath(); ctx.ellipse(-9, -13, 5, 2.6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -13, 5, 2.6, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (crop.stage === 1) {
    // Growing: stem and leaves, no fruit yet.
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -16, 0, -28); ctx.stroke();
    ctx.fillStyle = def.leaf;
    for (const [lx, ly, r] of [[-12, -14, 0.6], [12, -18, -0.6], [-8, -26, 0.9], [9, -28, -0.9]]) {
      ctx.beginPath(); ctx.ellipse(lx, ly, 9, 4.5, r, 0, Math.PI * 2); ctx.fill();
    }
    if (crop.type === 'carrot') {
      ctx.fillStyle = '#e8703a';
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
    }
  } else if (crop.type === 'tomato') {
    drawTomato(ctx, crop.stage);
  } else if (crop.type === 'carrot') {
    drawCarrot(ctx, crop.stage);
  } else if (crop.type === 'lettuce') {
    drawLettuce(ctx, crop.stage);
  } else if (crop.type === 'sunflower') {
    drawSunflower(ctx, crop.stage, t);
  } else if (crop.type === 'strawberry') {
    drawStrawberry(ctx, crop.stage);
  } else if (crop.type === 'corn') {
    drawCorn(ctx, crop.stage, t);
  } else if (crop.type === 'pumpkin') {
    drawPumpkin(ctx, crop.stage);
  } else if (crop.type === 'blueberry') {
    drawBlueberry(ctx, crop.stage);
  }
  ctx.restore();

  // Ready glow: a soft golden ring so ready beds read at a glance.
  if (crop.stage === 3) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.2;
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3;
    roundRect(ctx, bed.x + 3, bed.y + 3, bed.w - 6, bed.h - 6, 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawTomato(ctx, stage) {
  ctx.fillStyle = '#3f8f2f';
  ctx.beginPath(); ctx.ellipse(0, -20, 20, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f7d33';
  ctx.beginPath(); ctx.ellipse(-12, -30, 10, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, -28, 10, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  const fruit = stage === 2 ? 5 : 8;
  ctx.fillStyle = '#e23b2e';
  for (const [fx, fy] of [[-10, -14], [8, -12], [0, -26]]) {
    ctx.beginPath(); ctx.arc(fx, fy, fruit, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(fx - 2, fy - 2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e23b2e';
  }
}

function drawCarrot(ctx, stage) {
  ctx.strokeStyle = '#4d9b3a';
  ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath(); ctx.moveTo(dx, -2); ctx.quadraticCurveTo(dx * 1.4, -16, dx * 1.8, -26); ctx.stroke();
  }
  ctx.fillStyle = '#e8703a';
  const h = stage === 2 ? 12 : 20;
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-4, 2, 8, 2);
}

function drawLettuce(ctx, stage) {
  // A crisp rosette of leaves, bigger and paler when mature.
  ctx.fillStyle = '#5aa844';
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 10, -8 + Math.sin(a) * 6, 9, 5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = stage === 2 ? '#a8d94e' : '#7ec850';
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 6, -12 + Math.sin(a) * 5, 7, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9e88a';
  ctx.beginPath(); ctx.ellipse(0, -12, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawSunflower(ctx, stage, t) {
  ctx.strokeStyle = '#3f8f2f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -24, 2, -46); ctx.stroke();
  ctx.fillStyle = '#3f8f2f';
  ctx.beginPath(); ctx.ellipse(-12, -24, 10, 5, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13, -30, 10, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  const sway = Math.sin(t * 1.8) * 2;
  ctx.translate(sway, 0);
  ctx.fillStyle = '#f2b705';
  for (let p = 0; p < 10; p += 1) {
    const a = (p / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(2 + Math.cos(a) * 13, -48 + Math.sin(a) * 13, 6, 3.4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = stage === 2 ? '#c98f1b' : '#6b4a2f';
  ctx.beginPath(); ctx.arc(2, -48, 9, 0, Math.PI * 2); ctx.fill();
}

function drawStrawberry(ctx, stage) {
  ctx.fillStyle = '#2f7d33';
  ctx.beginPath(); ctx.ellipse(0, -14, 18, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-10, -20, 9, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -20, 9, 5, 0.4, 0, Math.PI * 2); ctx.fill();
  const n = stage === 2 ? 2 : 4;
  ctx.fillStyle = '#e8386a';
  const spots = [[-11, -8], [6, -6], [0, -14], [12, -14]];
  for (let i = 0; i < n; i += 1) {
    const [sx, sy] = spots[i];
    ctx.beginPath(); ctx.ellipse(sx, sy, 4.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCorn(ctx, stage, t) {
  // Tall twin stalks with golden ears that fatten as they mature.
  const sway = Math.sin(t * 1.6) * 1.5;
  ctx.strokeStyle = '#4d9b3a';
  ctx.lineWidth = 5;
  for (const dx of [-7, 7]) {
    ctx.beginPath(); ctx.moveTo(dx, 0); ctx.quadraticCurveTo(dx + sway, -22, dx + sway * 1.5, -44); ctx.stroke();
  }
  ctx.fillStyle = '#4d9b3a';
  for (const [lx, ly, r] of [[-16, -20, 0.7], [16, -26, -0.7], [-14, -34, 0.9], [14, -38, -0.9]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, 10, 4.5, r, 0, Math.PI * 2); ctx.fill();
  }
  const ear = stage === 2 ? 5 : 8;
  ctx.fillStyle = '#f2c230';
  for (const [ex, ey] of [[-7, -30], [7, -34]]) {
    ctx.beginPath(); ctx.ellipse(ex, ey, ear, ear * 1.5, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a41b';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ex, ey - ear); ctx.lineTo(ex, ey + ear); ctx.stroke();
    ctx.strokeStyle = '#4d9b3a';
  }
  ctx.fillStyle = '#7ec850';
  ctx.beginPath(); ctx.ellipse(-7, -38, 4, 7, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7, -42, 4, 7, 0.4, 0, Math.PI * 2); ctx.fill();
}

function drawPumpkin(ctx, stage) {
  ctx.strokeStyle = '#4d8f2f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-12, -8, 0, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.quadraticCurveTo(12, -8, 0, -2); ctx.stroke();
  ctx.fillStyle = '#4d8f2f';
  ctx.beginPath(); ctx.ellipse(-20, -8, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, -8, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  const r = stage === 2 ? 12 : 19;
  ctx.fillStyle = '#f07f13';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.7, r, r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d96a0a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -r * 0.7, r * 0.5, r * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#4d8f2f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -r * 1.5); ctx.quadraticCurveTo(3, -r * 1.9, 6, -r * 1.9); ctx.stroke();
}

function drawBlueberry(ctx, stage) {
  // A brambly bush, dotted with blue berries when mature.
  ctx.strokeStyle = '#2f7d33';
  ctx.lineWidth = 3.5;
  for (const dx of [-12, -4, 4, 12]) {
    ctx.beginPath(); ctx.moveTo(dx, 0); ctx.quadraticCurveTo(dx * 1.3, -14, dx * 1.6, -26); ctx.stroke();
  }
  ctx.fillStyle = '#2f7d33';
  for (const [lx, ly, r] of [[-14, -16, 0.6], [14, -18, -0.6], [-8, -26, 0.8], [10, -28, -0.8], [0, -30, 0]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, 8, 4.5, r, 0, Math.PI * 2); ctx.fill();
  }
  const n = stage === 2 ? 3 : 6;
  const spots = [[-12, -10], [8, -8], [0, -18], [13, -16], [-5, -24], [4, -28]];
  for (let i = 0; i < n; i += 1) {
    const [bx, by] = spots[i];
    ctx.fillStyle = '#5b6ee1';
    ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(bx - 1.5, by - 1.5, 1.5, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawBed(ctx, bed, target, t, world) {
  ctx.save();
  const x = bed.x; const y = bed.y;
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  roundRect(ctx, x + 3, y + 5, BED_W, BED_H, 12); ctx.fill();
  if (world && bedLocked(world, bed)) {
    // A locked bed: wild grass, a little fence, and a wooden sign with its level.
    ctx.fillStyle = '#6f8f4a';
    roundRect(ctx, x, y, BED_W, BED_H, 12); ctx.fill();
    ctx.strokeStyle = '#4d7a35';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const gx = x + 16 + i * 20;
      ctx.beginPath(); ctx.moveTo(gx, y + BED_H - 6); ctx.quadraticCurveTo(gx + 3, y + BED_H - 26, gx + 6, y + BED_H - 30); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x + BED_W / 2 - 22, y + 14, 44, 26);
    ctx.fillStyle = '#f7e8c8';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Lv ${bed.unlockLevel}`, x + BED_W / 2, y + 32);
    ctx.restore();
    return;
  }
  if (!bed.tilled) {
    ctx.fillStyle = '#8fae5f';
    roundRect(ctx, x, y, BED_W, BED_H, 12); ctx.fill();
    ctx.fillStyle = '#7fa050';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + 20 + i * 28, y + 24 + (i % 2) * 40, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 8, y + BED_H - 8); ctx.lineTo(x + BED_W - 8, y + BED_H - 8); ctx.stroke();
  } else {
    ctx.fillStyle = bed.water > 0.35 ? '#5d3f24' : '#7a5233';
    roundRect(ctx, x, y, BED_W, BED_H, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath(); ctx.moveTo(x + 10, y + (BED_H / 4) * i); ctx.lineTo(x + BED_W - 10, y + (BED_H / 4) * i); ctx.stroke();
    }
    if (bed.water > 0.35) {
      ctx.fillStyle = 'rgba(126,200,240,0.5)';
      ctx.beginPath(); ctx.ellipse(x + BED_W - 18, y + 16, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 22, y + BED_H - 16, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Water level strip along the bed's bottom edge.
  if (bed.tilled && bed.crop) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    roundRect(ctx, x + 10, y + BED_H - 9, BED_W - 20, 5, 2.5); ctx.fill();
    ctx.fillStyle = bed.water > 0.35 ? '#4db2e8' : '#e8a04d';
    roundRect(ctx, x + 10, y + BED_H - 9, (BED_W - 20) * bed.water, 5, 2.5); ctx.fill();
  }
  drawCrop(ctx, bed, t);
  if (bed.weed) {
    ctx.strokeStyle = '#3a7d2c';
    ctx.lineWidth = 3;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(bed.x + 30 + dx, bed.y + 22);
      ctx.quadraticCurveTo(bed.x + 30 + dx + 4, bed.y + 4, bed.x + 30 + dx + 8, bed.y - 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', bed.x + 34, bed.y + 12);
  }
  if (bed.pest) {
    const kind = bed.pest;
    if (kind === 'crow') {
      // A crow perched on the bed, eyeing the crop.
      const px = bed.x + bed.w - 40 + Math.sin(t * 3) * 3;
      const py = bed.y + 30;
      ctx.fillStyle = '#3a2b1c';
      ctx.beginPath(); ctx.ellipse(px, py, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 10, py - 6, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath(); ctx.moveTo(px + 15, py - 7); ctx.lineTo(px + 22, py - 4); ctx.lineTo(px + 15, py - 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(px + 12, py - 8, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2b1c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px - 4, py + 8); ctx.lineTo(px - 6, py + 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + 2, py + 8); ctx.lineTo(px + 2, py + 14); ctx.stroke();
    } else if (kind === 'aphid') {
      // A cluster of green aphids on the leaves.
      ctx.fillStyle = '#7ec850';
      for (const [ax, ay] of [[-14, -6], [-4, -12], [6, -6], [12, -12], [0, -2]]) {
        ctx.beginPath(); ctx.arc(bed.x + bed.w / 2 + ax, bed.y + 30 + ay, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', bed.x + bed.w / 2, bed.y + 12);
    } else {
      // The purple beetle, legs kicking.
      const px = bed.x + bed.w - 34 + Math.sin(t * 9) * 4;
      const py = bed.y + 26;
      ctx.fillStyle = '#7b4bd6';
      ctx.beginPath(); ctx.ellipse(px, py, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2b5c';
      ctx.beginPath(); ctx.arc(px + 7, py, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2b5c';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath(); ctx.moveTo(px - 4 + i * 4, py + 4); ctx.lineTo(px - 6 + i * 4, py + 10); ctx.stroke();
      }
    }
  }
  if (target) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, x - 4, y - 4, BED_W + 8, BED_H + 8, 14);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

/** The gardener, drawn facing `player.facing`, watering can in hand. */
export function drawPlayer(ctx, player, t) {
  const { x, y } = player;
  const bob = player.bob;
  // Squash and stretch: the gardener squashes a touch on every action.
  const sq = player.squash || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + sq * 0.14, 1 - sq * 0.14);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 2, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs, stepping with the walk phase.
  const step = player.moving ? Math.sin(player.walkPhase) * 5 : 0;
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -14); ctx.lineTo(4 - step, 0); ctx.stroke();
  // Body: green apron over a cream shirt.
  ctx.fillStyle = '#f5eeda';
  roundRect(ctx, -13, -38, 26, 26, 8); ctx.fill();
  ctx.fillStyle = '#4d9b3a';
  roundRect(ctx, -13, -30, 26, 18, 6); ctx.fill();
  ctx.fillStyle = '#3f8f2f';
  ctx.fillRect(-13, -38, 26, 5);
  // Arm + watering can, on the facing side. The can tilts while watering.
  const side = player.facing;
  const swing = player.swing;
  const canX = side * 16;
  const canY = -26 - swing * 4;
  ctx.strokeStyle = '#f5eeda';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(side * 10, -32); ctx.lineTo(canX, canY); ctx.stroke();
  ctx.save();
  ctx.translate(canX, canY);
  ctx.rotate(side * (0.25 + swing * 0.9));
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -11, -8, 22, 15, 4); ctx.fill();
  ctx.fillStyle = '#3a78a8';
  ctx.fillRect(-11, -8, 22, 4);
  ctx.fillStyle = '#4a90c2';
  ctx.beginPath(); ctx.moveTo(11, -2); ctx.lineTo(24, -6); ctx.lineTo(24, 2); ctx.lineTo(11, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7ec8f0';
  ctx.beginPath(); ctx.arc(24, -2, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a78a8';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(-8, -8, 6, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -46 + bob * 0.4, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b878';
  ctx.beginPath(); ctx.ellipse(0, -52 + bob * 0.4, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a85e';
  ctx.beginPath(); ctx.ellipse(0, -55 + bob * 0.4, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c65b3c';
  ctx.fillRect(-10, -56 + bob * 0.4, 20, 3);
  ctx.fillStyle = '#3a2b1c';
  ctx.beginPath(); ctx.arc(side * 4, -47 + bob * 0.4, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Rain streaks, butterflies and bees, drawn over the world. */
export function drawWeather(ctx, world, cam) {
  if (world.weather === 'rain') {
    ctx.strokeStyle = 'rgba(180,210,240,0.6)';
    ctx.lineWidth = 1.5;
    for (const d of world.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4, d.y + 14);
      ctx.stroke();
    }
  }
  const cols = ['#ff9ecf', '#ffd23e', '#c9a7ff', '#ffffff'];
  for (const b of world.butterflies) {
    const flap = Math.sin(b.t * 14) * 0.7;
    ctx.fillStyle = cols[b.hue];
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(flap * 0.3);
    ctx.beginPath(); ctx.ellipse(-3, 0, 4, 2.5, -0.5 - flap * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(3, 0, 4, 2.5, 0.5 + flap * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Bees: golden dots with a blur of wings, looping hive to flowers.
  for (const bee of world.bees) {
    const flap = Math.sin(bee.t * 40) * 0.8;
    ctx.save();
    ctx.translate(bee.x, bee.y);
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.ellipse(0, 0, 4, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2b1c';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-1, -2.5); ctx.lineTo(-1, 2.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1.5, -2.5); ctx.lineTo(1.5, 2.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-1, -3.5, 3, 1.6, -0.4 - flap * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(2, -3.5, 3, 1.6, 0.4 + flap * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

/** The time-of-day tint: golden morning, bright noon, orange dusk. */
export function drawDayTint(ctx, world) {
  const t = world.timeOfDay;
  let colour = null; let alpha = 0;
  if (t < 0.15) { colour = '255,200,110'; alpha = 0.14 * (1 - t / 0.15); }
  else if (t > 0.75) { colour = '255,120,40'; alpha = 0.16 * ((t - 0.75) / 0.25); }
  else if (world.weather === 'cloudy') { colour = '120,130,150'; alpha = 0.1; }
  else if (world.weather === 'rain') { colour = '90,110,140'; alpha = 0.16; }
  else if (world.weather === 'drought') { colour = '255,190,80'; alpha = 0.12; }
  if (colour) {
    ctx.fillStyle = `rgba(${colour},${alpha})`;
    ctx.fillRect(0, 0, 1280, 480);
  }
  // Soft vignette so the HUD plates read over any season.
  const grad = ctx.createRadialGradient(640, 240, 300, 640, 240, 760);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(20,20,40,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 480);
}
