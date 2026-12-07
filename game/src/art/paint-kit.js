// The brushes every painter shares: a seeded random source (so every backdrop paints the same
// strokes every time), gradients, soft glows, painterly stroke and stipple textures, organic blobs,
// and text with a shadow. Nothing here knows about any one scene.

/** A small seeded random source (mulberry32): same seed, same strokes, same picture. */
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + next() * (hi - lo);
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
}

/** An off-screen canvas to paint a backdrop into once and copy every frame. */
export function createLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function fillVerticalGradient(ctx, x, y, w, h, stops) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
}

/** A soft round light: bright at the centre, fading to nothing at radius r. */
export function paintGlow(ctx, x, y, r, color, alpha = 1) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The same soft light, painted normally (for shadows and dark vignettes). */
export function paintSoftShade(ctx, x, y, r, color, alpha = 1) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Short, slanted, half-transparent brush strokes over a rectangle: the painted texture. */
export function paintBrushStrokes(ctx, rand, x, y, w, h, colors, count, length = 14, width = 3, angle = 0, alpha = 0.18) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    const a = angle + rand.range(-0.35, 0.35);
    const len = length * rand.range(0.5, 1.4);
    ctx.globalAlpha = alpha * rand.range(0.5, 1.2);
    ctx.strokeStyle = rand.pick(colors);
    ctx.lineWidth = width * rand.range(0.6, 1.3);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
}

/** Dots of colour scattered over a rectangle (grain, gravel, starlight). */
export function paintStipple(ctx, rand, x, y, w, h, colors, count, size = 1.5, alpha = 0.35) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    ctx.globalAlpha = alpha * rand.range(0.4, 1);
    ctx.fillStyle = rand.pick(colors);
    const r = size * rand.range(0.5, 1.4);
    ctx.beginPath();
    ctx.arc(x + rand() * w, y + rand() * h, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** An irregular rounded blob around (cx, cy): rocks, bushes, cloud puffs. */
export function traceBlob(ctx, rand, cx, cy, rx, ry, wobble = 0.18, points = 12) {
  const radii = [];
  for (let i = 0; i < points; i += 1) radii.push(1 + rand.range(-wobble, wobble));
  ctx.beginPath();
  for (let i = 0; i <= points; i += 1) {
    const a0 = (i / points) * Math.PI * 2;
    const a1 = ((i + 0.5) / points) * Math.PI * 2;
    const r0 = radii[i % points];
    const r1 = (radii[i % points] + radii[(i + 1) % points]) / 2;
    const x0 = cx + Math.cos(a0) * rx * r0;
    const y0 = cy + Math.sin(a0) * ry * r0;
    if (i === 0) ctx.moveTo(x0, y0);
    else ctx.quadraticCurveTo(cx + Math.cos(a0 - Math.PI / points) * rx * r1 * 1.08, cy + Math.sin(a0 - Math.PI / points) * ry * r1 * 1.08, x0, y0);
    void a1;
  }
  ctx.closePath();
}

/** A long soft cloud or fog bank made of overlapping puffs. */
export function paintCloudBank(ctx, rand, x, y, w, h, color, alpha) {
  ctx.save();
  ctx.fillStyle = color;
  const puffs = Math.max(4, Math.round(w / (h * 0.9)));
  for (let i = 0; i < puffs; i += 1) {
    ctx.globalAlpha = alpha * rand.range(0.5, 1);
    const px = x + (i / (puffs - 1)) * w + rand.range(-h * 0.3, h * 0.3);
    traceBlob(ctx, rand, px, y + rand.range(-h * 0.15, h * 0.15), h * rand.range(0.9, 1.6), h * rand.range(0.35, 0.6), 0.2, 9);
    ctx.fill();
  }
  ctx.restore();
}

export function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function tracePolygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

/** Text with a soft dark shadow underneath, readable over any painted background. */
export function paintShadowedText(ctx, text, x, y, fill, shadow = 'rgba(15,8,20,0.85)', blur = 6) {
  ctx.save();
  ctx.shadowColor = shadow;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Split text into lines no wider than maxWidth in the current font. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const tryLine = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(tryLine).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = tryLine;
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** A small four-pointed sparkle: the glint that marks something worth clicking. */
export function paintSparkle(ctx, x, y, size, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.18, y - size * 0.18, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.18, y + size * 0.18, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.18, y + size * 0.18, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.18, y - size * 0.18, x, y - size);
  ctx.fill();
  ctx.restore();
}

/** Ease in and out between 0 and 1. */
export function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
