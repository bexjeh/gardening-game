// Bloomhaven — the gardener: smooth movement with gradual acceleration and
// deceleration (never instant start/stop), a watering-can swing, and the
// context interaction that ties the player to the nearest bed.
import { BED_H, BED_W, WORLD_H, WORLD_W } from './config.js';
import { bedAction, interactBed, nearestBed } from './world.js';

export const PLAYER_SPEED = 235;
export const PLAYER_ACCEL = 1500;
export const PLAYER_FRICTION = 1500;
export const INTERACT_RANGE = 120;

export function createPlayer() {
  return {
    x: 700, y: 600, vx: 0, vy: 0,
    facing: 1, // 1 right, -1 left
    moving: false,
    bob: 0,
    swing: 0, // watering-can swing animation, 1 -> 0
    squash: 0, // squash-and-stretch on every action, 1 -> 0
    swingKind: null,
    actionCooldown: 0,
    queuedInteractUntil: 0, // a buffered E press, fired when the cooldown ends
    moveTarget: null, // {x, y, bed} for click-to-move
    walkPhase: 0,
  };
}

/**
 * Step the player one fixed step. `input` is the Input instance, `world` the
 * garden state. Returns events from any interaction performed.
 */
export function updatePlayer(player, input, world, dt) {
  const events = [];
  player.actionCooldown = Math.max(0, player.actionCooldown - dt);
  player.swing = Math.max(0, player.swing - dt * 2.2);
  player.squash = Math.max(0, player.squash - dt * 3);

  // Movement: ease toward the held direction, ease back to a stop.
  let mx = 0; let my = 0;
  if (player.moveTarget) {
    const dx = player.moveTarget.x - player.x;
    const dy = player.moveTarget.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 10) {
      const bed = player.moveTarget.bed;
      player.moveTarget = null;
      if (bed && player.actionCooldown <= 0) {
        player.actionCooldown = 0.35;
        player.swing = 1;
        player.squash = 1;
        events.push(...interactBed(world, bed));
      }
    } else {
      mx = dx / d; my = dy / d;
    }
  } else {
    const v = input.moveVector();
    mx = v.x; my = v.y;
  }

  if (mx !== 0 || my !== 0) {
    player.vx += mx * PLAYER_ACCEL * dt;
    player.vy += my * PLAYER_ACCEL * dt;
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > PLAYER_SPEED) {
      player.vx = (player.vx / speed) * PLAYER_SPEED;
      player.vy = (player.vy / speed) * PLAYER_SPEED;
    }
    if (mx !== 0) player.facing = mx > 0 ? 1 : -1;
    player.moving = true;
    player.walkPhase += dt * 11;
  } else {
    // Decelerate gradually instead of stopping dead.
    const speed = Math.hypot(player.vx, player.vy);
    if (speed > 0) {
      const drop = PLAYER_FRICTION * dt;
      if (drop >= speed) { player.vx = 0; player.vy = 0; }
      else { player.vx *= (speed - drop) / speed; player.vy *= (speed - drop) / speed; }
    }
    player.moving = false;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.x = Math.max(36, Math.min(WORLD_W - 36, player.x));
  player.y = Math.max(150, Math.min(WORLD_H - 30, player.y));
  player.bob = player.moving ? Math.sin(player.walkPhase) * 2 : 0;

  // Keyboard interact, buffered twice over: the input layer holds a press
  // for 180 ms, and a press that lands during the action cooldown is queued
  // here and fires the moment the cooldown ends — rapid E presses to
  // till, then plant, then water never feel swallowed.
  if (input.takeInteract()) player.queuedInteractUntil = performance.now() + 400;
  if (player.actionCooldown <= 0 && performance.now() <= player.queuedInteractUntil) {
    const bed = nearestBed(world, player.x, player.y, INTERACT_RANGE);
    player.queuedInteractUntil = 0;
    if (bed) {
      player.actionCooldown = 0.35;
      player.swing = 1;
      player.squash = 1;
      events.push(...interactBed(world, bed));
    }
  }
  return events;
}

/** The bed the player is standing closest to, for the hint line and highlight. */
export function playerTargetBed(player, world) {
  return nearestBed(world, player.x, player.y, INTERACT_RANGE);
}

/** What the hint line should say right now. */
export function playerHint(player, world) {
  const bed = playerTargetBed(player, world);
  if (bed) {
    const action = bedAction(world, bed);
    if (action) return `E — ${action.label}`;
  }
  const stallD = Math.hypot(1035 - player.x, 270 - player.y);
  if (stallD < 130) return 'E — Open the seed stall (or press B)';
  return 'WASD / arrows to walk · E to work the garden · 1–8 pick seeds · B shop';
}
