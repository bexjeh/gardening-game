// Bloomhaven — the interface: the always-on HUD (coins, season calendar,
// seed and harvest inventories), the seed stall shop, and the title, pause,
// day-end and year-end screens. Every plate carries its own dark scrim so
// text reads over bright grass and dusk alike.
import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, LEVEL_XP, SEASONS, STAGE_NAMES,
} from './config.js';
import { cropPrice, dayInSeason, levelForXp, phaseFor, seasonIndexOf, seasonOf } from './world.js';

const CROP_GLYPH = { carrot: '🥕', tomato: '🍅', lettuce: '🥬', sunflower: '🌻', strawberry: '🍓', corn: '🌽', pumpkin: '🎃', blueberry: '🫐' };

function plate(ctx, x, y, w, h, r = 10) {
  ctx.fillStyle = 'rgba(28,32,18,0.72)';
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, s, x, y, size, colour, align = 'left', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(28,32,18,0.85)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(s, x, y);
}

/** The top bar: coins + level left, the season calendar centre, buttons right. */
export function drawHudTop(ctx, world, buttons) {
  // Left: coins, level, season goal.
  plate(ctx, 10, 8, 250, 64);
  text(ctx, `🪙 ${world.coins}`, 24, 32, 20, '#ffd23e', 'left', true);
  const season = seasonOf(world.day);
  const goalPct = Math.min(1, world.seasonCoins / season.goal);
  text(ctx, `Lv ${world.level} · ${world.xp} XP`, 24, 54, 13, '#e8f5d8');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(120, 44, 126, 8);
  ctx.fillStyle = '#8fd45a';
  ctx.fillRect(120, 44, 126 * (world.xp / (LEVEL_XP[world.level] || 999)), 8);
  text(ctx, `Goal ${world.seasonCoins}/${season.goal} 🪙`, 120, 68, 11, goalPct >= 1 ? '#ffe066' : '#d8e8c8');

  // Centre: the season calendar — season name, day dots, sun arc.
  plate(ctx, 470, 8, 340, 64);
  const seasonIdx = seasonIndexOf(world.day);
  text(ctx, `${season.name} · Day ${dayInSeason(world.day)} of ${DAYS_PER_SEASON}`, 640, 30, 17, '#ffffff', 'center', true);
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const dx = 500 + i * 27;
    ctx.beginPath();
    ctx.arc(dx, 52, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < dayInSeason(world.day) ? '#ffd23e' : 'rgba(255,255,255,0.3)';
    ctx.fill();
    if (i === dayInSeason(world.day) - 1) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Sun arc across the calendar: dawn left, dusk right.
  const sunX = 500 + world.timeOfDay * 280;
  const sunY = 52 - Math.sin(world.timeOfDay * Math.PI) * 14;
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(sunX, sunY, 5, 0, Math.PI * 2); ctx.fill();

  // Right: season strip + buttons.
  plate(ctx, 830, 8, 240, 64);
  SEASONS.forEach((s, i) => {
    const sx = 850 + i * 52;
    text(ctx, s.name.slice(0, 3), sx, 30, 12, i === seasonIdx ? '#ffd23e' : '#c8d8c0', 'center', i === seasonIdx);
    ctx.fillStyle = i === seasonIdx ? '#ffd23e' : 'rgba(255,255,255,0.3)';
    ctx.fillRect(sx - 18, 38, 36, 4);
  });
  text(ctx, `Year ${Math.floor((world.day - 1) / (DAYS_PER_SEASON * 4)) + 1} · ${phaseFor(world.level).name}`, 950, 62, 12, '#e8f5d8', 'center');

  buttons.length = 0;
  const btnDefs = [
    { id: 'mute', label: world.muted ? '🔇' : '🔊', x: 1090 },
    { id: 'help', label: '?', x: 1136 },
    { id: 'pause', label: 'II', x: 1182 },
  ];
  for (const b of btnDefs) {
    plate(ctx, b.x, 8, 40, 40, 8);
    text(ctx, b.label, b.x + 20, 35, 17, '#ffffff', 'center', true);
    buttons.push({ id: b.id, x: b.x, y: 8, w: 40, h: 40 });
  }
}

/** Bottom-left: seed inventory hotbar (1–8). Bottom-right: harvest basket. */
export function drawHudBottom(ctx, world, hint) {
  // Seed hotbar.
  const hotX = 10; const hotY = 480 - 62;
  plate(ctx, hotX, hotY, 420, 54);
  text(ctx, 'SEEDS', hotX + 12, hotY + 20, 11, '#c8d8c0', 'left', true);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const x = hotX + 56 + i * 48;
    const locked = world.level < crop.unlockLevel;
    const selected = world.selectedSeed === id;
    if (selected) {
      ctx.fillStyle = 'rgba(255,210,62,0.35)';
      ctx.fillRect(x - 4, hotY + 6, 44, 42);
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 4, hotY + 6, 44, 42);
    }
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = locked ? 0.35 : 1;
    ctx.fillText(CROP_GLYPH[id], x + 18, hotY + 28);
    ctx.globalAlpha = 1;
    text(ctx, `${world.seeds[id] || 0}`, x + 18, hotY + 46, 12, '#ffffff', 'center', true);
    text(ctx, `${i + 1}`, x + 2, hotY + 16, 10, '#ffd23e', 'left', true);
    if (locked) text(ctx, `L${crop.unlockLevel}`, x + 18, hotY + 46, 10, '#ffb3a0', 'center', true);
  });

  // Harvest basket.
  const harvX = 1280 - 390; const harvY = 480 - 62;
  plate(ctx, harvX, harvY, 380, 54);
  text(ctx, 'HARVEST', harvX + 12, harvY + 18, 11, '#c8d8c0', 'left', true);
  let total = 0;
  CROP_ORDER.forEach((id, i) => {
    const n = world.harvest[id] || 0;
    total += n;
    const x = harvX + 66 + i * 40;
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.globalAlpha = n > 0 ? 1 : 0.3;
    ctx.fillText(CROP_GLYPH[id], x + 14, harvY + 38);
    ctx.globalAlpha = 1;
    text(ctx, `${n}`, x + 14, harvY + 52, 12, '#ffffff', 'center', true);
  });
  const value = CROP_ORDER.reduce((s, id) => s + (world.harvest[id] || 0) * cropPrice(id, world.day), 0);
  text(ctx, total > 0 ? `Sell at stall: ${value} 🪙` : 'Sell at the stall', harvX + 368, harvY + 18, 11, '#ffd23e', 'right');

  // Centre hint line.
  if (hint) {
    const w = ctx.measureText(hint).width + 30;
    plate(ctx, 640 - w / 2, 480 - 40, w, 28, 14);
    text(ctx, hint, 640, 480 - 20, 13, '#ffffff', 'center');
  }
}

/** The seed stall shop. Returns the clickable rects for main.js hit-testing. */
export function drawShop(ctx, world) {
  ctx.fillStyle = 'rgba(20,24,12,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  // The panel sits between the top HUD and the bottom HUD, so the season
  // calendar and the seed/harvest bars stay visible while the shop is open.
  const x = 340; const y = 80; const w = 600; const h = 380;
  plate(ctx, x, y, w, h, 16);
  text(ctx, '🌻 Seed Stall — Bloomhaven Market', x + w / 2, y + 32, 20, '#ffe066', 'center', true);
  text(ctx, 'In-season crops sell for 1.5× · out of season 0.75× · bees help nearby beds grow', x + w / 2, y + 52, 13, '#d8e8c8', 'center');
  const rects = [];
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const ry = y + 66 + i * 30;
    const locked = world.level < crop.unlockLevel;
    const afford = world.coins >= crop.seedCost;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x + 16, ry, w - 32, 28);
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.globalAlpha = locked ? 0.4 : 1;
    ctx.fillText(CROP_GLYPH[id], x + 30, ry + 21);
    ctx.globalAlpha = 1;
    const seasonTag = crop.seasons.includes(seasonOf(world.day).name) ? '★ in season' : `· ${crop.seasons.join('/')}`;
    text(ctx, `${crop.name} — ${crop.blurb}`, x + 62, ry + 12, 13, '#ffffff', 'left', true);
    text(ctx, `${seasonTag} · sells ${cropPrice(id, world.day)} 🪙 · own ${world.seeds[id] || 0}`, x + 62, ry + 24, 11, '#c8d8c0');
    if (locked) {
      text(ctx, `Unlocks Lv ${crop.unlockLevel}`, x + w - 30, ry + 18, 13, '#ffb3a0', 'right', true);
    } else {
      const bw = 92;
      ctx.fillStyle = afford ? '#4d9b3a' : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.moveTo(x + w - 30 - bw + 8, ry + 3);
      ctx.arcTo(x + w - 30, ry + 3, x + w - 30, ry + 27, 8);
      ctx.arcTo(x + w - 30, ry + 27, x + w - 30 - bw, ry + 27, 8);
      ctx.arcTo(x + w - 30 - bw, ry + 27, x + w - 30 - bw, ry + 3, 8);
      ctx.arcTo(x + w - 30 - bw, ry + 3, x + w - 30 - bw + 8, ry + 3, 8);
      ctx.closePath();
      ctx.fill();
      text(ctx, `Buy ${crop.seedCost} 🪙`, x + w - 30 - bw / 2, ry + 19, 13, '#ffffff', 'center', true);
      rects.push({ action: 'buy', id, x: x + w - 30 - bw, y: ry + 3, w: bw, h: 24 });
    }
  });
  const value = CROP_ORDER.reduce((s, id) => s + (world.harvest[id] || 0) * cropPrice(id, world.day), 0);
  const total = CROP_ORDER.reduce((s, id) => s + (world.harvest[id] || 0), 0);
  const sy = y + h - 52;
  ctx.fillStyle = total > 0 ? '#c98f1b' : 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.moveTo(x + 60, sy);
  ctx.arcTo(x + w - 60, sy, x + w - 60, sy + 38, 10);
  ctx.arcTo(x + w - 60, sy + 38, x + 60, sy + 38, 10);
  ctx.arcTo(x + 60, sy + 38, x + 60, sy, 10);
  ctx.closePath();
  ctx.fill();
  text(ctx, total > 0 ? `Sell all harvest (${total} crops) for ${value} 🪙` : 'Harvest basket is empty', x + w / 2, sy + 24, 15, '#ffffff', 'center', true);
  rects.push({ action: 'sell', x: x + 60, y: sy, w: w - 120, h: 38 });
  text(ctx, 'B or Esc to close · 1–8 pick a seed', x + w / 2, y + h - 8, 12, '#c8d8c0', 'center');
  rects.push({ action: 'close', x: x + w - 44, y: y + 8, w: 32, h: 32 });
  text(ctx, '✕', x + w - 28, y + 30, 16, '#ffffff', 'center', true);
  return rects;
}

export function shopHit(rects, mx, my) {
  for (const r of rects) {
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return r;
  }
  return null;
}

export function drawTitle(ctx, world, best, t = 0) {
  ctx.fillStyle = 'rgba(24,32,16,0.58)';
  ctx.fillRect(0, 0, 1280, 480);
  // One dark card behind the whole title block: the title, taglines and
  // controls must never collide with the garden beds behind them.
  plate(ctx, 250, 118, 780, 272, 18);
  text(ctx, 'BLOOMHAVEN', 640, 150, 64, '#ffe066', 'center', true);
  text(ctx, 'Marigold trusted you with her last seed packets — one year to feed the lane.', 640, 186, 18, '#ffffff', 'center');
  text(ctx, 'Eight crops, five garden phases, bees, pests, Pip the cat and neighbour Marigold.', 640, 212, 15, '#d8f5c8', 'center');
  const pulse = 0.6 + Math.sin(t * 2.5) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Press ENTER or click to start', 640, 268, 22, '#ffffff', 'center', true);
  ctx.globalAlpha = 1;
  text(ctx, 'WASD / arrows — walk · E — till · plant · water · harvest · 1–8 — pick seeds · B — seed stall', 640, 316, 14, '#e8f5d8', 'center');
  text(ctx, 'Click a bed to walk over and work it · P — pause · M — mute · H — help', 640, 340, 14, '#e8f5d8', 'center');
  if (best > 0) text(ctx, `Best score so far: ${best}`, 640, 380, 14, '#ffe066', 'center', true);
  text(ctx, 'An original game — art, sounds and names made for this garden.', 640, 420, 12, '#c8d8c0', 'center');
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(20,24,12,0.6)';
  ctx.fillRect(0, 0, 1280, 480);
  const x = 390; const y = 50; const w = 500; const h = 380;
  plate(ctx, x, y, w, h, 16);
  text(ctx, 'How to play Bloomhaven', x + w / 2, y + 34, 20, '#ffe066', 'center', true);
  const lines = [
    ['Walk', 'WASD or arrow keys — or click anywhere to walk there.'],
    ['Work a bed', 'Stand by a bed and press E (or click the bed).'],
    ['Till', 'E on grass turns it into a tilled bed.'],
    ['Plant', 'Pick a seed with 1–8, then E on a tilled bed.'],
    ['Water', 'E again when the soil looks dry — wet crops grow fast.'],
    ['Harvest', 'E on a glowing ready crop, then sell at the stall (B).'],
    ['Weeds & pests', 'E pulls weeds and shoos beetles, aphids and crows.'],
    ['Bees', 'Bees from the hive tree help nearby beds grow faster.'],
    ['Phases', 'Level up to open new beds, seeds and garden phases.'],
    ['Drought', 'From phase 3, drought days dry beds fast — water often.'],
    ['Seasons', 'Each season lasts 10 days. In-season crops pay 1.5×.'],
    ['Rain', 'Rain waters every bed for free. Enjoy it.'],
    ['Goal', 'Earn the season’s coin goal, level up, unlock new seeds.'],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 66 + i * 22;
    text(ctx, head, x + 26, ly, 13, '#ffe066', 'left', true);
    text(ctx, body, x + 130, ly, 12, '#ffffff');
  });
  text(ctx, 'H or Esc to close', x + w / 2, y + h - 14, 13, '#c8d8c0', 'center');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,24,12,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  text(ctx, 'Paused', 640, 200, 40, '#ffffff', 'center', true);
  text(ctx, 'P or Esc to keep gardening · R to restart the year', 640, 246, 16, '#e8f5d8', 'center');
}

export function drawDayEnd(ctx, world, t = 0) {
  ctx.fillStyle = 'rgba(24,32,16,0.55)';
  ctx.fillRect(0, 0, 1280, 480);
  const day = world.day - 1;
  const season = seasonOf(day);
  text(ctx, `Day ${day} done — ${season.name}`, 640, 150, 36, '#ffe066', 'center', true);
  text(ctx, `Harvested ${world.lastDayHarvested} crops · earned ${world.lastDayEarned} 🪙 today`, 640, 196, 18, '#ffffff', 'center');
  const goalMet = world.lastSeasonGoalMet;
  text(ctx, world.lastWasSeasonEnd
    ? (goalMet ? `Season goal met! ${world.lastSeasonCoins} 🪙 banked.` : `Season goal was ${season.goal} 🪙 — you banked ${world.lastSeasonCoins} 🪙.`)
    : `Season goal: ${world.lastSeasonCoins}/${season.goal} 🪙`, 640, 228, 16, goalMet ? '#b8e986' : '#e8f5d8', 'center');
  text(ctx, `Tomorrow: Day ${world.day} — ${seasonOf(world.day).name}`, 640, 262, 16, '#ffffff', 'center');
  const pulse = 0.6 + Math.sin(t * 2.5) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Press ENTER for the next day', 640, 320, 20, '#ffffff', 'center', true);
  ctx.globalAlpha = 1;
}

export function drawYearEnd(ctx, world, score, grade, t = 0) {
  ctx.fillStyle = 'rgba(24,32,16,0.6)';
  ctx.fillRect(0, 0, 1280, 480);
  text(ctx, '🌻 A Year in Bloomhaven! 🌻', 640, 130, 38, '#ffe066', 'center', true);
  text(ctx, `You planted ${world.totalPlanted} seeds and harvested ${world.totalHarvested} crops.`, 640, 178, 18, '#ffffff', 'center');
  text(ctx, `Total earned: ${world.totalEarned} 🪙 · reached level ${world.level}`, 640, 210, 18, '#ffffff', 'center');
  text(ctx, `Final score: ${score} — ${grade}`, 640, 250, 22, '#b8e986', 'center', true);
  const pulse = 0.6 + Math.sin(t * 2.5) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Press ENTER to keep gardening (endless) · R to start a new year', 640, 310, 18, '#ffffff', 'center', true);
  ctx.globalAlpha = 1;
}

/** One-line stage label under a ready crop, for the hint line. */
export function stageLabel(bed) {
  if (!bed || !bed.crop) return '';
  return STAGE_NAMES[bed.crop.stage];
}
