// Moving weather and light shared by the scenes: drifting fog banks, chimney and pipe smoke,
// living flames, sea glitter and lantern flicker. Everything is a pure function of time t, so a
// screenshot taken at the same t is the same picture.
import { createLayer, createSeededRandom, paintCloudBank, paintGlow } from './paint-kit.js';

const fogCache = new Map();

/** A wide, soft fog bank painted once and reused, keyed by its look. */
function fogBandLayer(width, height, seed, color, alpha) {
  const key = `${width}x${height}:${seed}:${color}:${alpha}`;
  if (!fogCache.has(key)) {
    const layer = createLayer(width, height);
    const rand = createSeededRandom(seed);
    paintCloudBank(layer.ctx, rand, -height, height * 0.55, width + height * 2, height * 0.42, color, alpha);
    paintCloudBank(layer.ctx, rand, -height * 0.5, height * 0.45, width + height, height * 0.3, color, alpha * 0.7);
    fogCache.set(key, layer.canvas);
  }
  return fogCache.get(key);
}

/** A fog bank sliding sideways forever at `speed` px/s, its top at y. */
export function paintDriftingFog(ctx, y, t, { width = 1280, height = 120, seed = 7, color = '#e8d8de', alpha = 0.3, speed = 12 } = {}) {
  const band = fogBandLayer(width, height, seed, color, alpha);
  const offset = ((t * speed) % width + width) % width;
  ctx.drawImage(band, offset - width, y);
  ctx.drawImage(band, offset, y);
}

/** Smoke puffs rising and fading from (x, y). */
export function paintRisingSmoke(ctx, x, y, t, { scale = 1, color = '200,190,200', puffs = 6, rise = 70, alpha = 0.32 } = {}) {
  ctx.save();
  for (let i = 0; i < puffs; i += 1) {
    const life = ((t * 0.35 + i / puffs) % 1);
    const px = x + Math.sin(life * 5 + i) * 8 * scale + life * 18 * scale;
    const py = y - life * rise * scale;
    const r = (4 + life * 14) * scale;
    ctx.fillStyle = `rgba(${color},${alpha * (1 - life)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A living flame: layered tongues of red, amber and white-gold, about w wide and h tall. */
export function paintFlame(ctx, x, y, w, h, t, intensity = 1) {
  const tongues = [
    { color: 'rgba(200,60,30,0.85)', sx: 1, sy: 1, speed: 7, phase: 0 },
    { color: 'rgba(245,140,50,0.9)', sx: 0.75, sy: 0.8, speed: 9, phase: 1.3 },
    { color: 'rgba(255,215,120,0.95)', sx: 0.45, sy: 0.55, speed: 11, phase: 2.1 },
  ];
  ctx.save();
  for (const tongue of tongues) {
    for (let k = -1; k <= 1; k += 1) {
      const flick = Math.sin(t * tongue.speed + tongue.phase + k * 2) * 0.18 + Math.sin(t * tongue.speed * 1.7 + k) * 0.08;
      const fw = (w / 3) * tongue.sx;
      const fh = h * tongue.sy * intensity * (k === 0 ? 1 : 0.7) * (1 + flick);
      const fx = x + k * w * 0.28 * tongue.sx;
      ctx.fillStyle = tongue.color;
      ctx.beginPath();
      ctx.moveTo(fx - fw, y);
      ctx.quadraticCurveTo(fx - fw * 0.9, y - fh * 0.55, fx + flick * fw * 2, y - fh);
      ctx.quadraticCurveTo(fx + fw * 0.9, y - fh * 0.55, fx + fw, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Glitter on water: short bright dashes that blink in and out across a band. */
export function paintSeaGlitter(ctx, x, y, w, h, t, color = '255,220,150', density = 60) {
  ctx.save();
  for (let i = 0; i < density; i += 1) {
    const u = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const v = (Math.sin(i * 78.233) * 12543.123) % 1;
    const gx = x + Math.abs(u) * w;
    const gy = y + Math.abs(v) * h;
    const blink = Math.sin(t * 2.2 + i * 1.7);
    if (blink < 0.2) continue;
    const len = (6 + Math.abs(u) * 18) * (0.6 + (gy - y) / h);
    ctx.fillStyle = `rgba(${color},${(blink - 0.2) * 0.9})`;
    ctx.fillRect(gx - len / 2 + Math.sin(t + i) * 3, gy, len, 1.6 + (gy - y) / h * 1.4);
  }
  ctx.restore();
}

/** A lantern's warm light that breathes a little, as an oil flame does. */
export function paintLanternLight(ctx, x, y, radius, t, color = '#ffc870', strength = 0.55) {
  const flicker = 0.9 + Math.sin(t * 9.1) * 0.04 + Math.sin(t * 13.7) * 0.03;
  paintGlow(ctx, x, y, radius * flicker, color, strength);
  paintGlow(ctx, x, y, radius * 0.25, '#fff0c0', 0.8);
}
