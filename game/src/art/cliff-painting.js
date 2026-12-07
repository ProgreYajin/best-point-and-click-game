// Scene 3, the Clifftop. Focal point: the striped lighthouse rising the full height of the frame,
// its lamp room dark against the first stars. The Admiral holds the cliff edge on a nest of
// driftwood and stolen things; Marta's painted lintel waits above the door.
import {
  createSeededRandom, fillVerticalGradient, paintBrushStrokes, paintCloudBank, paintGlow,
  paintSoftShade, paintStipple, traceBlob, traceRoundedRect, tracePolygon,
} from './paint-kit.js';
import { paintDriftingFog, paintSeaGlitter } from './atmosphere.js';
import { paintAdmiral } from './characters.js';
import { paintItemIcon } from './item-icons.js';

const TOWER = { x: 640, baseY: 476, topY: 150, baseHalf: 92, topHalf: 60 };
const NEST = { x: 1066, y: 452 };
const FAR_ROCK = { x: 1218, y: 520 };

function towerHalfAt(y) {
  const k = (y - TOWER.topY) / (TOWER.baseY - TOWER.topY);
  return TOWER.topHalf + (TOWER.baseHalf - TOWER.topHalf) * k;
}

function paintCliffSky(ctx, rand) {
  fillVerticalGradient(ctx, 0, 0, 1280, 400, [
    [0, '#15122a'], [0.35, '#2e2048'], [0.7, '#7a3a5e'], [0.9, '#c8645e'], [1, '#e8915e'],
  ]);
  paintStipple(ctx, rand, 0, 0, 1280, 260, ['#fff6dc', '#cfd8ff', '#ffe0b0'], 220, 1.1, 0.85);
  for (let i = 0; i < 10; i += 1) {
    const sx = rand.range(20, 1260);
    const sy = rand.range(10, 200);
    paintGlow(ctx, sx, sy, 6, '#fff6dc', 0.9);
  }
  // A thin crescent moon.
  ctx.fillStyle = '#fff0c8';
  ctx.beginPath();
  ctx.arc(196, 92, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1834';
  ctx.beginPath();
  ctx.arc(206, 86, 24, 0, Math.PI * 2);
  ctx.fill();
  paintGlow(ctx, 190, 96, 90, '#c8b8ff', 0.18);
  paintCloudBank(ctx, rand, 760, 300, 600, 36, '#8a4a66', 0.45);
  paintCloudBank(ctx, rand, -60, 330, 560, 30, '#7a4060', 0.4);
}

function paintSeaBelow(ctx, rand) {
  fillVerticalGradient(ctx, 0, 380, 1280, 220, [[0, '#a8586a'], [0.25, '#5a3e66'], [1, '#1c2c44']]);
  paintBrushStrokes(ctx, rand, 0, 390, 1280, 210, ['#e08a70', '#3a3a66', '#20354e'], 380, 30, 2, 0, 0.25);
  // The far sea stack the Admiral flies off to.
  ctx.fillStyle = '#2a1e30';
  traceBlob(ctx, rand, FAR_ROCK.x, FAR_ROCK.y + 30, 46, 40, 0.15, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,160,130,0.25)';
  ctx.fillRect(FAR_ROCK.x - 30, FAR_ROCK.y - 6, 50, 3);
}

function paintClifftop(ctx, rand) {
  const grass = ctx.createLinearGradient(0, 420, 0, 600);
  grass.addColorStop(0, '#4f6a44');
  grass.addColorStop(1, '#2e3f2c');
  ctx.fillStyle = grass;
  tracePolygon(ctx, [[0, 430], [200, 444], [460, 452], [800, 456], [1000, 460], [1040, 520], [1010, 600], [0, 600]]);
  ctx.fill();
  // The cliff face dropping to the sea at the right.
  ctx.fillStyle = '#4a3440';
  tracePolygon(ctx, [[1000, 460], [1130, 470], [1150, 520], [1120, 600], [1010, 600], [1040, 520]]);
  ctx.fill();
  paintBrushStrokes(ctx, rand, 1004, 470, 140, 130, ['#6a4a52', '#2e2030', '#8a5a5a'], 80, 16, 4, Math.PI / 2, 0.5);
  // Worn path from the left edge to the lighthouse door.
  ctx.fillStyle = '#9a7a5e';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(300, 470, 610, 478);
  ctx.lineTo(670, 478);
  ctx.quadraticCurveTo(420, 520, 0, 586);
  ctx.closePath();
  ctx.fill();
  paintStipple(ctx, rand, 0, 470, 680, 120, ['#c9a884', '#6a5040'], 300, 1.6, 0.4);
  // Wind-bent grass and sea pinks.
  paintBrushStrokes(ctx, rand, 0, 440, 1010, 160, ['#6a8a54', '#8aa868', '#3e5236', '#a8b870'], 900, 14, 2, -1.2, 0.45);
  for (let i = 0; i < 90; i += 1) {
    const fx = rand.range(10, 1000);
    const fy = rand.range(470, 596);
    if (fy > 470 + (fx < 680 ? 0 : 0) && Math.abs(fy - (520 + (fx / 680) * -40 + 30)) < 24 && fx < 680) continue;
    ctx.fillStyle = rand.pick(['#f08aa8', '#ffb6c8', '#e86a8a']);
    ctx.beginPath();
    ctx.arc(fx, fy, rand.range(1.5, 3.2), 0, Math.PI * 2);
    ctx.fill();
  }
  // The edge of the path down, at the far left.
  ctx.fillStyle = 'rgba(20,12,20,0.5)';
  tracePolygon(ctx, [[0, 470], [60, 500], [70, 600], [0, 600]]);
  ctx.fill();
}

function paintLighthouse(ctx, rand) {
  const { x, baseY, topY } = TOWER;
  // Shadow side gradient across the tower.
  const bands = 7;
  for (let i = 0; i < bands; i += 1) {
    const y0 = topY + ((baseY - topY) * i) / bands;
    const y1 = topY + ((baseY - topY) * (i + 1)) / bands;
    const h0 = towerHalfAt(y0);
    const h1 = towerHalfAt(y1);
    const red = i % 2 === 0;
    const g = ctx.createLinearGradient(x - h1, 0, x + h1, 0);
    g.addColorStop(0, red ? '#7c2b1f' : '#b8a08e');
    g.addColorStop(0.35, red ? '#c24e31' : '#f4e2c6');
    g.addColorStop(1, red ? '#5a1f16' : '#8a7468');
    ctx.fillStyle = g;
    tracePolygon(ctx, [[x - h0, y0], [x + h0, y0], [x + h1, y1 + 0.5], [x - h1, y1 + 0.5]]);
    ctx.fill();
  }
  paintBrushStrokes(ctx, rand, x - 90, topY, 180, baseY - topY, ['rgba(0,0,0,0.5)', 'rgba(255,230,200,0.6)'], 160, 10, 2, Math.PI / 2, 0.12);
  // Warm sunset rim on the left edge.
  ctx.strokeStyle = 'rgba(255,170,120,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - TOWER.topHalf + 2, topY);
  ctx.lineTo(x - TOWER.baseHalf + 2, baseY);
  ctx.stroke();
  // Little windows up the tower.
  for (const wy of [220, 318]) {
    ctx.fillStyle = '#2a1e30';
    traceRoundedRect(ctx, x + 6, wy, 16, 26, 8);
    ctx.fill();
  }
  // Gallery and railing.
  ctx.fillStyle = '#2a2228';
  ctx.fillRect(x - 84, topY - 8, 168, 10);
  ctx.strokeStyle = '#2a2228';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 84, topY - 30);
  ctx.lineTo(x + 84, topY - 30);
  for (let k = -84; k <= 84; k += 12) {
    ctx.moveTo(x + k, topY - 30);
    ctx.lineTo(x + k, topY - 8);
  }
  ctx.stroke();
  // Lamp room: dark glass, brass mullions, red dome.
  fillVerticalGradient(ctx, x - 48, topY - 66, 96, 58, [[0, '#2a2e4a'], [1, '#141428']]);
  ctx.strokeStyle = '#c9a046';
  ctx.lineWidth = 2.5;
  for (let k = -48; k <= 48; k += 24) {
    ctx.beginPath();
    ctx.moveTo(x + k, topY - 66);
    ctx.lineTo(x + k, topY - 8);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c2b1f';
  ctx.beginPath();
  ctx.moveTo(x - 56, topY - 64);
  ctx.quadraticCurveTo(x, topY - 118, x + 56, topY - 64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2228';
  ctx.fillRect(x - 2, topY - 112, 4, 18);
  ctx.beginPath();
  ctx.arc(x, topY - 112, 5, 0, Math.PI * 2);
  ctx.fill();
  // Door: arched, teal, iron studs.
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.moveTo(604, baseY);
  ctx.lineTo(604, 418);
  ctx.quadraticCurveTo(640, 382, 676, 418);
  ctx.lineTo(676, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6f73';
  ctx.beginPath();
  ctx.moveTo(610, baseY);
  ctx.lineTo(610, 420);
  ctx.quadraticCurveTo(640, 390, 670, 420);
  ctx.lineTo(670, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2a2c';
  for (let sy = 424; sy < 470; sy += 14) {
    for (const sx of [618, 662]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(656, 444, 8, 10);
  // Marta's painted lintel: the code, hidden in plain sight.
  ctx.fillStyle = '#f0dcb4';
  traceRoundedRect(ctx, 580, 352, 120, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7c2b1f';
  ctx.font = 'bold 13px "DejaVu Serif", serif';
  ctx.textAlign = 'center';
  ctx.fillText('142 STEPS', 640, 367);
  ctx.font = 'italic 10px "DejaVu Serif", serif';
  ctx.fillText('to the stars  ✶ M', 640, 380);
  ctx.textAlign = 'left';
  // Step down at the threshold.
  ctx.fillStyle = '#8a7468';
  ctx.fillRect(596, baseY - 2, 88, 8);
}

function paintBenchAndTelescope(ctx) {
  ctx.fillStyle = 'rgba(15,10,15,0.4)';
  ctx.beginPath();
  ctx.ellipse(322, 522, 84, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3424';
  ctx.fillRect(254, 470, 136, 10);
  ctx.fillRect(254, 494, 136, 10);
  ctx.fillRect(262, 502, 8, 22);
  ctx.fillRect(374, 502, 8, 22);
  ctx.fillRect(262, 466, 8, 40);
  ctx.fillRect(374, 466, 8, 40);
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(310, 472, 24, 7);
  // Brass coin telescope on a post.
  ctx.fillStyle = '#2a2228';
  ctx.fillRect(862, 450, 8, 66);
  ctx.fillRect(850, 512, 32, 6);
  ctx.save();
  ctx.translate(866, 440);
  ctx.rotate(-0.25);
  const brass = ctx.createLinearGradient(0, -10, 0, 10);
  brass.addColorStop(0, '#f0c860');
  brass.addColorStop(1, '#8a6420');
  ctx.fillStyle = brass;
  traceRoundedRect(ctx, -26, -9, 60, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#6a4a18';
  ctx.fillRect(30, -11, 8, 22);
  ctx.restore();
}

function paintNestRock(ctx, rand) {
  // A weathered granite outcrop at the cliff edge: dark base, lit top, cracks and lichen.
  ctx.fillStyle = 'rgba(15,8,15,0.45)';
  ctx.beginPath();
  ctx.ellipse(NEST.x, NEST.y + 66, 84, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(0, NEST.y, 0, NEST.y + 70);
  body.addColorStop(0, '#6a5660');
  body.addColorStop(1, '#2e2230');
  ctx.fillStyle = body;
  tracePolygon(ctx, [
    [NEST.x - 78, NEST.y + 66], [NEST.x - 70, NEST.y + 26], [NEST.x - 52, NEST.y + 8], [NEST.x - 18, NEST.y + 2],
    [NEST.x + 26, NEST.y + 4], [NEST.x + 58, NEST.y + 14], [NEST.x + 76, NEST.y + 40], [NEST.x + 82, NEST.y + 66],
  ]);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,175,140,0.28)';
  tracePolygon(ctx, [[NEST.x - 52, NEST.y + 9], [NEST.x - 18, NEST.y + 3], [NEST.x + 26, NEST.y + 5], [NEST.x + 20, NEST.y + 16], [NEST.x - 44, NEST.y + 18]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,20,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(NEST.x - 30, NEST.y + 20);
  ctx.lineTo(NEST.x - 36, NEST.y + 44);
  ctx.lineTo(NEST.x - 28, NEST.y + 62);
  ctx.moveTo(NEST.x + 30, NEST.y + 18);
  ctx.lineTo(NEST.x + 40, NEST.y + 50);
  ctx.stroke();
  paintStipple(ctx, rand, NEST.x - 66, NEST.y + 24, 140, 36, ['#9aa86a', '#c8b86a'], 18, 2.4, 0.45);
  paintBrushStrokes(ctx, rand, NEST.x - 74, NEST.y + 6, 150, 14, ['#6a8a54', '#8aa868'], 30, 9, 2, -1.3, 0.6);
  // The nest: driftwood, rope ends, a bottle cap.
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(NEST.x - 46 + rand.range(0, 10), NEST.y + rand.range(-4, 6));
    ctx.lineTo(NEST.x + 36 + rand.range(0, 10), NEST.y + rand.range(-6, 6));
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a46a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(NEST.x - 50, NEST.y + 2);
  ctx.quadraticCurveTo(NEST.x - 62, NEST.y + 16, NEST.x - 54, NEST.y + 26);
  ctx.stroke();
  ctx.fillStyle = '#c0442e';
  ctx.beginPath();
  ctx.arc(NEST.x + 30, NEST.y - 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,235,225,0.7)';
  for (const [dx, dy, r] of [[-60, 30, 3], [52, 26, 2.5], [-8, 22, 2]]) {
    ctx.beginPath();
    ctx.arc(NEST.x + dx, NEST.y + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The Admiral on his nest, mid-flight with the sardine, or a dot eating on the far rock. */
function paintAdmiralState(ctx, t, story) {
  const fledAt = story ? story.flagValue('gullFledAt') : null;
  if (fledAt === null || fledAt === undefined) {
    paintAdmiral(ctx, NEST.x, NEST.y + 2, 1.15, { pose: 'nest', t, facing: -1 });
    return;
  }
  const since = story.clock() - fledAt;
  const flight = 2.4;
  if (since < flight) {
    const k = since / flight;
    const fx = NEST.x + (FAR_ROCK.x - NEST.x) * k;
    const fy = NEST.y - Math.sin(k * Math.PI) * 120 + (FAR_ROCK.y - NEST.y) * k;
    paintAdmiral(ctx, fx, fy, 1.1 - k * 0.45, { pose: 'flying', t: since, facing: 1 });
  } else {
    paintAdmiral(ctx, FAR_ROCK.x, FAR_ROCK.y, 0.6, { pose: 'nest', t, facing: 1 });
  }
  if (!story.flag('tookSpectacles')) {
    paintItemIcon(ctx, 'spectacles', NEST.x - 4, NEST.y - 6, 40);
    const shine = 0.5 + Math.sin(t * 4) * 0.4;
    paintGlow(ctx, NEST.x - 12, NEST.y - 10, 18, '#fff4c0', shine);
  }
}

/** How cliff looks: the backdrop painted once, the living layer, the cast, the foreground. */
export const cliffPainter = {
  paintBackdrop(ctx) {
    const rand = createSeededRandom(142);
    paintCliffSky(ctx, rand);
    paintSeaBelow(ctx, rand);
    paintClifftop(ctx, rand);
    paintLighthouse(ctx, rand);
    paintBenchAndTelescope(ctx);
    paintNestRock(ctx, rand);
    paintSoftShade(ctx, 0, 600, 380, '#120a14', 0.5);
  },
  paintLive(ctx, t, story) {
    paintSeaGlitter(ctx, 1000, 400, 280, 90, t, '255,190,160', 26);
    paintDriftingFog(ctx, 360, t, { height: 130, seed: 31, alpha: 0.13, speed: 14 });
    if (story && story.flag('lampLit')) {
      paintGlow(ctx, TOWER.x, TOWER.topY - 38, 260, '#ffe08a', 0.9);
      paintGlow(ctx, TOWER.x, TOWER.topY - 38, 70, '#fffbe0', 1);
    }
  },
  actors(story, t) {
    return [{ y: NEST.y, paint: (ctx) => paintAdmiralState(ctx, t, story) }];
  },
  paintFront(ctx, t) {
    paintDriftingFog(ctx, 500, t + 40, { height: 100, seed: 37, alpha: 0.06, speed: 22 });
  },
};
