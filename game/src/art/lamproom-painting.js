// Scene 4, the Lamp Room at the top of the 142 steps. Focal point: the great glass lens, a
// beehive of rings around an empty burner. As the puzzle is solved the room changes: the wick
// goes in, oil fills the font, the flame catches, and the clockwork sets the beams turning.
import {
  createSeededRandom, fillVerticalGradient, paintBrushStrokes, paintCloudBank, paintGlow,
  paintSoftShade, paintStipple, traceRoundedRect, tracePolygon,
} from './paint-kit.js';
import { paintDriftingFog, paintFlame } from './atmosphere.js';

const LENS = { x: 640, top: 96, bottom: 368, half: 112 };

function paintNightPanes(ctx, rand) {
  ctx.fillStyle = '#1a1420';
  ctx.fillRect(0, 0, 1280, 470);
  // The view: night sky, the far sea, fog, through the glass.
  fillVerticalGradient(ctx, 0, 30, 1280, 410, [[0, '#121230'], [0.55, '#2a2a58'], [0.75, '#3a3a66'], [1, '#1a2a44']]);
  paintStipple(ctx, rand, 0, 30, 1280, 220, ['#fff6dc', '#cfd8ff'], 200, 1.1, 0.8);
  fillVerticalGradient(ctx, 0, 330, 1280, 110, [[0, '#2a3a5a'], [1, '#141e30']]);
  paintBrushStrokes(ctx, rand, 0, 334, 1280, 100, ['#4a5a8a', '#1a2440'], 260, 26, 2, 0, 0.3);
  paintCloudBank(ctx, rand, -40, 318, 1360, 34, '#c8c0d8', 0.3);
  // Brass mullions of the octagonal lantern.
  for (const mx of [0, 214, 428, 852, 1066, 1280]) {
    const g = ctx.createLinearGradient(mx - 14, 0, mx + 14, 0);
    g.addColorStop(0, '#5a4018');
    g.addColorStop(0.5, '#d8b058');
    g.addColorStop(1, '#5a4018');
    ctx.fillStyle = g;
    ctx.fillRect(mx - 12, 20, 24, 440);
  }
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(0, 14, 1280, 18);
  ctx.fillRect(0, 438, 1280, 30);
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(0, 436, 1280, 4);
  // Reflections on the glass.
  ctx.strokeStyle = 'rgba(200,210,255,0.08)';
  ctx.lineWidth = 18;
  for (const rx of [100, 320, 960, 1180]) {
    ctx.beginPath();
    ctx.moveTo(rx, 40);
    ctx.lineTo(rx - 60, 430);
    ctx.stroke();
  }
}

function paintIronFloor(ctx, rand) {
  fillVerticalGradient(ctx, 0, 466, 1280, 134, [[0, '#2a2228'], [1, '#3e3238']]);
  ctx.strokeStyle = 'rgba(120,100,90,0.35)';
  ctx.lineWidth = 2;
  for (let r = 1; r < 9; r += 1) {
    ctx.beginPath();
    ctx.ellipse(LENS.x, 480, r * 90, r * 16, 0, 0, Math.PI);
    ctx.stroke();
  }
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(LENS.x, 480);
    ctx.lineTo(LENS.x + Math.cos(ang) * 820, 480 + Math.sin(ang) * 150);
    ctx.stroke();
  }
  paintStipple(ctx, rand, 0, 470, 1280, 130, ['#8a7468', '#0a0608'], 300, 1.4, 0.3);
  // The stair hatch at left: a dark hole with the top of the spiral rail.
  ctx.fillStyle = '#0c080a';
  ctx.beginPath();
  ctx.ellipse(168, 532, 96, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a046';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(168, 532, 96, 26, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.strokeStyle = '#5a4a44';
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(112 + i * 32, 540 + i * 2);
    ctx.lineTo(132 + i * 32, 552 + i * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8c8a8';
  ctx.font = 'italic 12px "DejaVu Serif", serif';
  ctx.fillText('142 down', 136, 586);
}

function paintPedestalAndLensFrame(ctx) {
  // Cast-iron pedestal.
  ctx.fillStyle = '#2a2228';
  tracePolygon(ctx, [[LENS.x - 70, 470], [LENS.x + 70, 470], [LENS.x + 46, 376], [LENS.x - 46, 376]]);
  ctx.fill();
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(LENS.x - 76, 466, 152, 8);
  ctx.fillRect(LENS.x - 50, 370, 100, 8);
  ctx.fillStyle = '#4a3a3a';
  for (let i = -1; i <= 1; i += 1) {
    traceRoundedRect(ctx, LENS.x + i * 34 - 10, 400, 20, 50, 8);
    ctx.fill();
  }
}

/** The lens rings: glassy bands with amber or cold highlights depending on whether the lamp burns. */
function paintLensRings(ctx, lit, t) {
  const rings = 11;
  for (let i = 0; i < rings; i += 1) {
    const y0 = LENS.top + ((LENS.bottom - LENS.top) * i) / rings;
    const h = (LENS.bottom - LENS.top) / rings;
    const bulge = Math.sin(((i + 0.5) / rings) * Math.PI);
    const half = LENS.half * (0.62 + bulge * 0.38);
    const g = ctx.createLinearGradient(LENS.x - half, 0, LENS.x + half, 0);
    if (lit) {
      const shimmer = 0.5 + Math.sin(t * 3 + i) * 0.15;
      g.addColorStop(0, 'rgba(255,190,90,0.5)');
      g.addColorStop(0.5, `rgba(255,248,210,${0.75 + shimmer * 0.2})`);
      g.addColorStop(1, 'rgba(255,170,80,0.5)');
    } else {
      g.addColorStop(0, 'rgba(90,110,150,0.45)');
      g.addColorStop(0.45, 'rgba(200,220,255,0.35)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(70,90,130,0.45)');
    }
    ctx.fillStyle = g;
    traceRoundedRect(ctx, LENS.x - half, y0 + 1, half * 2, h - 2, h / 2);
    ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(200,140,40,0.7)' : 'rgba(200,170,90,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // Brass cage bars.
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 3;
  for (const k of [-1, -0.33, 0.33, 1]) {
    ctx.beginPath();
    ctx.moveTo(LENS.x + k * LENS.half * 0.62, LENS.top);
    ctx.quadraticCurveTo(LENS.x + k * LENS.half * 1.1, (LENS.top + LENS.bottom) / 2, LENS.x + k * LENS.half * 0.62, LENS.bottom);
    ctx.stroke();
  }
  ctx.fillStyle = '#b8862e';
  ctx.beginPath();
  ctx.ellipse(LENS.x, LENS.top, LENS.half * 0.66, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a1e';
  ctx.beginPath();
  ctx.ellipse(LENS.x, LENS.top - 6, 30, 22, 0, Math.PI, 0);
  ctx.fill();
}

/** The burner in the heart of the lens: empty, wicked, fuelled, or burning. */
function paintBurner(ctx, story, t) {
  const cx = LENS.x;
  const cy = 262;
  ctx.fillStyle = '#8a6420';
  traceRoundedRect(ctx, cx - 26, cy, 52, 30, 8);
  ctx.fill();
  ctx.fillStyle = story.flag('oilPoured') ? '#d0a040' : '#5a4018';
  ctx.fillRect(cx - 20, cy + 8, 40, 6);
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(cx - 8, cy - 14, 16, 16);
  if (story.flag('wickIn')) {
    ctx.strokeStyle = '#3a2418';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy - 24);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1c1320';
    ctx.fillRect(cx - 3, cy - 18, 6, 5);
  }
  if (story.flag('lampLit')) {
    paintFlame(ctx, cx, cy - 20, 28, 56, t, 1.1);
    paintGlow(ctx, cx, cy - 40, 160, '#ffd070', 0.9);
  }
}

function paintClockwork(ctx, story, t) {
  const x = 924;
  const y = 384;
  ctx.fillStyle = '#3a2a2a';
  traceRoundedRect(ctx, x - 56, y, 112, 86, 8);
  ctx.fill();
  ctx.fillStyle = '#5a4040';
  traceRoundedRect(ctx, x - 48, y + 8, 96, 70, 6);
  ctx.fill();
  const turning = story.flag('clockWound');
  for (const [gx, gy, r, dir] of [[x - 18, y + 40, 20, 1], [x + 20, y + 32, 13, -1]]) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(turning ? t * 1.6 * dir : 0.3);
    ctx.fillStyle = '#c9a046';
    for (let k = 0; k < 10; k += 1) {
      ctx.rotate((Math.PI * 2) / 10);
      ctx.fillRect(-3, -r - 5, 6, 8);
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4040';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The crank handle.
  ctx.save();
  ctx.translate(x + 56, y + 46);
  ctx.rotate(turning ? t * 2 : -0.6);
  ctx.strokeStyle = '#2a2228';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(30, 0);
  ctx.stroke();
  ctx.fillStyle = '#7a3a2a';
  traceRoundedRect(ctx, 26, -6, 10, 22, 4);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#f0dcb4';
  ctx.font = 'bold 10px "DejaVu Sans", sans-serif';
  ctx.fillText('CLOCKWORK', x - 34, y - 6);
}

function paintLightingCard(ctx) {
  ctx.save();
  ctx.translate(282, 236);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#efe0bc';
  ctx.fillRect(0, 0, 96, 112);
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 96, 112);
  ctx.fillStyle = '#3a2418';
  ctx.font = 'bold 11px "DejaVu Serif", serif';
  ctx.fillText('LIGHTING', 18, 18);
  ctx.font = '10px "DejaVu Serif", serif';
  ['1. wick', '2. oil', '3. flame', '4. wind it', '   to turn'].forEach((line, i) => ctx.fillText(line, 12, 38 + i * 15));
  ctx.restore();
  ctx.fillStyle = '#c0442e';
  ctx.beginPath();
  ctx.arc(330, 238, 4, 0, Math.PI * 2);
  ctx.fill();
}

function paintBoatLights(ctx, t, lit) {
  const boats = [[1130, 352, 0], [1010, 362, 1.4]];
  for (const [bx, by, phase] of boats) {
    const drift = lit ? Math.min(40, t * 2) : 0;
    const a = 0.6 + Math.sin(t * 2.4 + phase) * 0.3;
    paintGlow(ctx, bx - drift, by, 14, '#ffd080', a);
  }
}

/** Turning beams once the clockwork is wound: two broad shafts sweeping round. */
function paintSweepingBeams(ctx, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k += 1) {
    const angle = t * 0.9 + k * Math.PI;
    const dx = Math.cos(angle);
    const reach = 900 * Math.abs(dx);
    if (reach < 40) continue;
    const g = ctx.createLinearGradient(LENS.x, 240, LENS.x + dx * reach, 240);
    g.addColorStop(0, 'rgba(255,240,190,0.55)');
    g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(LENS.x, 220);
    ctx.lineTo(LENS.x + dx * reach, 150);
    ctx.lineTo(LENS.x + dx * reach, 330);
    ctx.lineTo(LENS.x, 262);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** How the lamp room looks: the backdrop painted once, the living layer, the cast, the foreground. */
export const lamproomPainter = {
  paintBackdrop(ctx) {
    const rand = createSeededRandom(77);
    paintNightPanes(ctx, rand);
    paintIronFloor(ctx, rand);
    paintPedestalAndLensFrame(ctx);
    paintLightingCard(ctx);
    paintSoftShade(ctx, 0, 600, 420, '#08040a', 0.5);
    paintSoftShade(ctx, 1280, 600, 420, '#08040a', 0.5);
  },
  paintLive(ctx, t, story) {
    const lit = story.flag('lampLit');
    paintDriftingFog(ctx, 300, t, { height: 90, seed: 51, alpha: 0.12, speed: 10 });
    paintBoatLights(ctx, t, lit);
    if (!lit) paintGlow(ctx, LENS.x, 230, 260, '#6a7ab8', 0.18);
    paintBurner(ctx, story, t);
    paintLensRings(ctx, lit, t);
    if (lit) {
      paintGlow(ctx, LENS.x, 240, 640, '#ffb050', 0.32);
      if (story.flag('clockWound')) paintSweepingBeams(ctx, t);
    }
    paintClockwork(ctx, story, t);
  },
  actors() {
    return [];
  },
  paintFront() {},
};
