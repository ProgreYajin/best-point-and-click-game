// Tamsin's feet: where she may stand in each scene (a floor trapezoid), how big she is at each
// depth, and the walk itself, which starts the moment you click and turns on a sixpence.
import { RUN_FACTOR, WALK_SPEED } from './config.js';

export function createPlayer() {
  return { x: 330, y: 548, facing: 1, walking: false, running: false, phase: 0, target: null, pose: 'stand', poseTimer: 0 };
}

/** How large a figure stands at floor height y in this scene. */
export function depthScale(scene, y) {
  const { farY, nearY, farScale, nearScale } = scene.depth;
  const k = Math.max(0, Math.min(1, (y - farY) / (nearY - farY)));
  return farScale + (nearScale - farScale) * k;
}

/** The nearest standing spot on the scene's floor to (x, y). */
export function clampToFloor(scene, x, y) {
  const area = scene.walkArea;
  const cy = Math.max(area.top, Math.min(area.bottom, y));
  const k = (cy - area.top) / (area.bottom - area.top);
  const left = area.leftTop + (area.leftBottom - area.leftTop) * k;
  const right = area.rightTop + (area.rightBottom - area.rightTop) * k;
  return { x: Math.max(left, Math.min(right, x)), y: cy };
}

export function placePlayer(player, spot) {
  player.x = spot.x;
  player.y = spot.y;
  player.facing = spot.facing ?? player.facing;
  player.target = null;
  player.walking = false;
}

export function walkTo(player, scene, x, y, running = false) {
  const spot = clampToFloor(scene, x, y);
  player.target = spot;
  player.running = running;
  if (Math.abs(spot.x - player.x) > 2) player.facing = spot.x > player.x ? 1 : -1;
  player.walking = Math.hypot(spot.x - player.x, spot.y - player.y) > 3;
  if (!player.walking) player.target = null;
}

export function strikePose(player, pose, seconds) {
  player.pose = pose;
  player.poseTimer = seconds;
}

/** Move one frame. Returns true on the frame she arrives. */
export function stepPlayer(player, scene, dt) {
  if (player.poseTimer > 0) {
    player.poseTimer -= dt;
    if (player.poseTimer <= 0) player.pose = 'stand';
  }
  if (!player.target) return false;
  const scale = depthScale(scene, player.y);
  const speed = WALK_SPEED * scale * (player.running ? RUN_FACTOR : 1);
  const dx = player.target.x - player.x;
  const dy = player.target.y - player.y;
  const dist = Math.hypot(dx, dy);
  const stepLength = speed * dt;
  if (dist <= stepLength) {
    player.x = player.target.x;
    player.y = player.target.y;
    player.target = null;
    player.walking = false;
    return true;
  }
  player.x += (dx / dist) * stepLength;
  player.y += (dy / dist) * stepLength;
  if (Math.abs(dx) > 1) player.facing = dx > 0 ? 1 : -1;
  player.phase += dt * (player.running ? 15 : 10.5);
  return false;
}
