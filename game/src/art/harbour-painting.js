// Scene 1, Saltmoss Harbour at sundown. Focal point: the dark lighthouse on the far headland,
// silhouetted against the sinking sun, the one light in the bay that should be lit and isn't.
// The quay runs left to the keeper's lane and right to the cliff path.
import {
  createSeededRandom, fillVerticalGradient, paintBrushStrokes, paintCloudBank, paintGlow,
  paintSoftShade, paintStipple, traceRoundedRect, tracePolygon,
} from './paint-kit.js';
import { paintDriftingFog, paintLanternLight, paintRisingSmoke, paintSeaGlitter } from './atmosphere.js';

const HORIZON = 338;
const SUN = { x: 1092, y: 214, r: 50 };

function paintHarbourSky(ctx, rand) {
  fillVerticalGradient(ctx, 0, 0, 1280, HORIZON + 4, [
    [0, '#221a3a'], [0.3, '#4e2c55'], [0.58, '#a24f68'], [0.8, '#e5845c'], [1, '#f7c47a'],
  ]);
  paintStipple(ctx, rand, 0, 0, 1280, 110, ['#fff2d0', '#d8d0ff'], 70, 1.1, 0.7);
  paintGlow(ctx, SUN.x, SUN.y + 60, 420, '#ff9a5a', 0.45);
  paintGlow(ctx, SUN.x, SUN.y, 140, '#ffd38a', 0.6);
  const sun = ctx.createRadialGradient(SUN.x - 10, SUN.y - 12, 6, SUN.x, SUN.y, SUN.r);
  sun.addColorStop(0, '#fff4c8');
  sun.addColorStop(1, '#f7a95e');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(SUN.x, SUN.y, SUN.r, 0, Math.PI * 2);
  ctx.fill();
  // Long cloud streaks, lit from beneath by the sun.
  for (let i = 0; i < 16; i += 1) {
    const y = rand.range(60, 270);
    const x = rand.range(-200, 1200);
    const w = rand.range(180, 520);
    const h = rand.range(5, 14);
    const lit = y > 170;
    ctx.fillStyle = lit ? 'rgba(255,170,120,0.33)' : 'rgba(120,60,110,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y, w / 2, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lit ? 'rgba(255,220,170,0.25)' : 'rgba(255,150,140,0.16)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.55, w * 0.42, h * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintCloudBank(ctx, rand, -60, 300, 700, 40, '#7a4565', 0.5);
}

function paintHeadlandAndLighthouse(ctx, rand) {
  // Far low hills on the left horizon.
  ctx.fillStyle = '#6a3a5a';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.quadraticCurveTo(160, 300, 330, 322);
  ctx.quadraticCurveTo(460, 336, 560, HORIZON);
  ctx.closePath();
  ctx.fill();
  // The headland.
  const land = ctx.createLinearGradient(0, 220, 0, HORIZON);
  land.addColorStop(0, '#3e2443');
  land.addColorStop(1, '#2a1830');
  ctx.fillStyle = land;
  tracePolygon(ctx, [[800, HORIZON + 2], [880, 306], [950, 276], [1030, 252], [1120, 240], [1200, 232], [1280, 226], [1280, HORIZON + 2]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,110,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(880, 306);
  ctx.lineTo(950, 276);
  ctx.lineTo(1030, 252);
  ctx.lineTo(1120, 240);
  ctx.stroke();
  // The lighthouse: tall, dark, unlit. Focal point of the whole bay.
  const lx = 1092;
  ctx.fillStyle = '#2a1a32';
  tracePolygon(ctx, [[lx - 19, 244], [lx + 19, 244], [lx + 12, 150], [lx - 12, 150]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,200,190,0.18)';
  for (const sy of [226, 200, 174]) {
    const k = (sy - 150) / 94;
    const half = 12 + k * 7;
    ctx.fillRect(lx - half, sy - 9, half * 2, 9);
  }
  ctx.fillStyle = '#2a1a32';
  ctx.fillRect(lx - 18, 146, 36, 5);
  ctx.fillStyle = '#3a2a44';
  ctx.fillRect(lx - 11, 130, 22, 16);
  ctx.strokeStyle = '#2a1a32';
  ctx.lineWidth = 2;
  for (let k = -8; k <= 8; k += 8) {
    ctx.beginPath();
    ctx.moveTo(lx + k, 130);
    ctx.lineTo(lx + k, 146);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a1a32';
  ctx.beginPath();
  ctx.moveTo(lx - 14, 131);
  ctx.quadraticCurveTo(lx, 114, lx + 14, 131);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(lx - 1, 108, 2, 10);
  // Keeper's outbuilding beside it.
  ctx.fillRect(lx + 30, 228, 40, 16);
  tracePolygon(ctx, [[lx + 26, 230], [lx + 50, 214], [lx + 74, 230]]);
  ctx.fill();
  void rand;
}

function paintHarbourSea(ctx, rand) {
  fillVerticalGradient(ctx, 0, HORIZON, 1280, 130, [
    [0, '#d07a62'], [0.18, '#94506a'], [0.55, '#45405f'], [1, '#22384f'],
  ]);
  // Sun road on the water.
  for (let i = 0; i < 60; i += 1) {
    const y = HORIZON + 3 + i * 2;
    const spread = 18 + i * 3.2;
    ctx.fillStyle = `rgba(255,200,130,${0.55 - i * 0.008})`;
    for (let k = 0; k < 3; k += 1) {
      const w = rand.range(10, spread * 0.8);
      ctx.fillRect(SUN.x + rand.range(-spread, spread) - w / 2, y, w, 1.6);
    }
  }
  paintBrushStrokes(ctx, rand, 0, HORIZON + 10, 1280, 120, ['#f0a070', '#5a3a6a', '#2f4a66', '#c06a6a'], 520, 26, 2, 0, 0.22);
  // Two far sails: the boats still out in the fog.
  for (const [bx, by, s] of [[392, HORIZON + 10, 1], [520, HORIZON + 16, 0.8]]) {
    ctx.fillStyle = '#3b2340';
    ctx.beginPath();
    ctx.moveTo(bx - 14 * s, by);
    ctx.lineTo(bx + 14 * s, by);
    ctx.lineTo(bx + 10 * s, by + 5 * s);
    ctx.lineTo(bx - 10 * s, by + 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx, by - 2);
    ctx.lineTo(bx, by - 28 * s);
    ctx.lineTo(bx + 13 * s, by - 4);
    ctx.closePath();
    ctx.fill();
  }
}

function paintVillage(ctx, rand) {
  const houses = [
    { x: 74, w: 104, top: 214, body: '#6a4a6a', roof: '#2c1c2c' },
    { x: 172, w: 92, top: 246, body: '#3f5d66', roof: '#24202c' },
    { x: 258, w: 96, top: 270, body: '#8a5448', roof: '#2e1c24' },
    { x: 348, w: 74, top: 300, body: '#5a4a72', roof: '#26202e' },
  ];
  const base = 456;
  for (const house of houses) {
    const peak = house.top - 44;
    ctx.fillStyle = house.body;
    ctx.fillRect(house.x, house.top, house.w, base - house.top);
    paintBrushStrokes(ctx, rand, house.x, house.top, house.w, base - house.top, ['#00000055', '#ffffff22'], 40, 10, 3, Math.PI / 2, 0.25);
    ctx.fillStyle = 'rgba(255,170,110,0.18)';
    ctx.fillRect(house.x + house.w - 10, house.top, 10, base - house.top);
    ctx.fillStyle = house.roof;
    tracePolygon(ctx, [[house.x - 8, house.top + 2], [house.x + house.w / 2, peak], [house.x + house.w + 8, house.top + 2]]);
    ctx.fill();
    ctx.fillRect(house.x + house.w * 0.7, peak + 4, 12, 30);
    // Windows: most lit warm, one dark.
    const cols = house.w > 90 ? 2 : 1;
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const wx = house.x + (cols === 1 ? house.w / 2 - 11 : 18 + col * (house.w - 58));
        const wy = house.top + 22 + row * 52;
        if (wy + 30 > base - 10) continue;
        const lit = rand() > 0.3;
        ctx.fillStyle = lit ? '#ffcf7a' : '#2a2238';
        ctx.fillRect(wx, wy, 22, 30);
        if (lit) paintGlow(ctx, wx + 11, wy + 15, 34, '#ffb060', 0.35);
        ctx.fillStyle = house.roof;
        ctx.fillRect(wx + 10, wy, 2, 30);
        ctx.fillRect(wx, wy + 14, 22, 2);
      }
    }
  }
  // The lane: a darker gap at the far left leading away, with a hanging sign.
  fillVerticalGradient(ctx, 0, 250, 74, 210, [[0, '#2c2035'], [1, '#4a3440']]);
  ctx.fillStyle = '#5a4340';
  tracePolygon(ctx, [[0, 456], [74, 456], [52, 360], [16, 360]]);
  ctx.fill();
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(28, 300, 14, 18);
  paintGlow(ctx, 35, 309, 50, '#ffb060', 0.4);
  ctx.strokeStyle = '#2a1e22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(84, 344);
  ctx.lineTo(118, 344);
  ctx.stroke();
  ctx.fillStyle = '#d6b07a';
  traceRoundedRect(ctx, 82, 348, 70, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.font = 'bold 10px "DejaVu Sans", sans-serif';
  ctx.fillText("◂ KEEPER'S", 88, 364);
}

function paintQuay(ctx, rand) {
  // Kerb stones along the water's edge.
  fillVerticalGradient(ctx, 0, 448, 1280, 20, [[0, '#b49482'], [1, '#6a524a']]);
  ctx.strokeStyle = 'rgba(50,30,30,0.6)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += rand.range(48, 80)) {
    ctx.beginPath();
    ctx.moveTo(x, 448);
    ctx.lineTo(x, 468);
    ctx.stroke();
  }
  // Cobbles, larger toward the viewer.
  fillVerticalGradient(ctx, 0, 468, 1280, 132, [[0, '#6e5250'], [1, '#9a7262']]);
  let y = 472;
  let row = 0;
  while (y < 606) {
    const size = 9 + (y - 468) * 0.11;
    for (let x = (row % 2) * size * 0.9 - 20; x < 1300; x += size * 1.8) {
      const shade = rand.pick(['#8a6a5e', '#7a5c54', '#a07a68', '#6a4e4a', '#946e60']);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(x + rand.range(-2, 2), y, size * 0.85, size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,210,170,0.16)';
      ctx.beginPath();
      ctx.ellipse(x - size * 0.2, y - size * 0.15, size * 0.5, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    y += size * 0.88;
    row += 1;
  }
  // Warm pool of light from the harbour lamp, and evening shade at the edges.
  paintGlow(ctx, 890, 530, 230, '#ff9a50', 0.22);
  paintSoftShade(ctx, 0, 600, 360, '#1c1320', 0.5);
}

function paintPostbox(ctx) {
  ctx.fillStyle = '#8e2a20';
  traceRoundedRect(ctx, 146, 402, 50, 98, 6);
  ctx.fill();
  ctx.fillStyle = '#c0442e';
  traceRoundedRect(ctx, 150, 404, 38, 94, 6);
  ctx.fill();
  ctx.fillStyle = '#8e2a20';
  ctx.beginPath();
  ctx.ellipse(171, 404, 29, 13, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1c1320';
  ctx.fillRect(156, 428, 30, 5);
  ctx.fillStyle = '#e6b04a';
  ctx.font = 'bold 11px "DejaVu Serif", serif';
  ctx.fillText('SM', 162, 456);
  ctx.fillStyle = '#5a1a14';
  ctx.fillRect(142, 496, 58, 8);
}

function paintNoticeboard(ctx) {
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(254, 372, 9, 120);
  ctx.fillRect(358, 372, 9, 120);
  ctx.fillStyle = '#7a4c32';
  ctx.fillRect(246, 366, 128, 84);
  ctx.fillStyle = '#4a2c1e';
  tracePolygon(ctx, [[238, 368], [310, 346], [382, 368]]);
  ctx.fill();
  ctx.fillStyle = '#f1e2c0';
  ctx.save();
  ctx.translate(256, 374);
  ctx.rotate(-0.04);
  ctx.fillRect(0, 0, 58, 66);
  ctx.fillStyle = '#b0281c';
  ctx.font = 'bold 14px "DejaVu Sans", sans-serif';
  ctx.fillText('FOG!', 10, 20);
  ctx.fillStyle = '#5a4a40';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(6, 30 + i * 6, 46 - (i % 3) * 8, 2);
  ctx.restore();
  ctx.fillStyle = '#e8d3a8';
  ctx.save();
  ctx.translate(322, 380);
  ctx.rotate(0.06);
  ctx.fillRect(0, 0, 42, 50);
  ctx.fillStyle = '#5a4a40';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(5, 8 + i * 8, 32 - (i % 2) * 10, 2);
  ctx.restore();
  ctx.fillStyle = '#d0352a';
  ctx.beginPath();
  ctx.arc(285, 376, 3, 0, Math.PI * 2);
  ctx.arc(343, 383, 3, 0, Math.PI * 2);
  ctx.fill();
}

function paintDinghy(ctx) {
  ctx.fillStyle = 'rgba(30,15,25,0.45)';
  ctx.beginPath();
  ctx.ellipse(520, 512, 98, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const hull = ctx.createLinearGradient(0, 456, 0, 508);
  hull.addColorStop(0, '#5a9a92');
  hull.addColorStop(1, '#2f6f73');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(428, 508);
  ctx.quadraticCurveTo(440, 462, 520, 456);
  ctx.quadraticCurveTo(600, 462, 614, 508);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f0dcc0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(436, 494);
  ctx.quadraticCurveTo(520, 480, 606, 494);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,40,45,0.5)';
  ctx.lineWidth = 1.5;
  for (const k of [470, 480]) {
    ctx.beginPath();
    ctx.moveTo(446, k + 14);
    ctx.quadraticCurveTo(520, k - 12, 596, k + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#f6e6c8';
  ctx.font = 'bold 12px "DejaVu Serif", serif';
  ctx.fillText('MARTA', 498, 506);
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(470, 506, 6, 8);
  ctx.fillRect(566, 506, 6, 8);
}

function paintBarrelAndCrates(ctx) {
  // Crates behind.
  for (const [cx, cy, s] of [[806, 452, 62], [846, 470, 56], [818, 400, 52]]) {
    ctx.fillStyle = '#8a5c3a';
    ctx.fillRect(cx, cy, s, s);
    ctx.strokeStyle = '#4a2c1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + 2, cy + 2, s - 4, s - 4);
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy + 3);
    ctx.lineTo(cx + s - 3, cy + s - 3);
    ctx.stroke();
  }
  // Coiled net.
  ctx.strokeStyle = 'rgba(150,170,140,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(640, 512 - i * 3, 40 - i * 3, 10 - i, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The sardine barrel.
  ctx.fillStyle = 'rgba(30,15,25,0.45)';
  ctx.beginPath();
  ctx.ellipse(754, 528, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(716, 0, 792, 0);
  body.addColorStop(0, '#5a3824');
  body.addColorStop(0.45, '#a8703e');
  body.addColorStop(1, '#5a3824');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(722, 450);
  ctx.quadraticCurveTo(712, 488, 722, 526);
  ctx.lineTo(786, 526);
  ctx.quadraticCurveTo(796, 488, 786, 450);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.6)';
  ctx.lineWidth = 1.5;
  for (let k = 732; k < 784; k += 10) {
    ctx.beginPath();
    ctx.moveTo(k, 452);
    ctx.quadraticCurveTo(k + (k - 754) * 0.08, 488, k, 524);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3a3438';
  ctx.lineWidth = 4;
  for (const hy of [462, 512]) {
    ctx.beginPath();
    ctx.moveTo(718, hy);
    ctx.lineTo(790, hy);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a2c1e';
  ctx.beginPath();
  ctx.ellipse(754, 450, 32, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sardine tails poking out, silver.
  for (const [fx, fy, a] of [[744, 446, -0.6], [760, 444, 0.4], [770, 448, -0.2]]) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(a);
    ctx.fillStyle = '#c9d6e0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, -12);
    ctx.lineTo(6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(240,235,220,0.85)';
  ctx.font = 'italic 10px "DejaVu Serif", serif';
  ctx.fillText('for gulls', 731, 486);
}

function paintLampPost(ctx) {
  ctx.fillStyle = '#231a22';
  ctx.fillRect(886, 300, 8, 204);
  ctx.fillRect(878, 496, 24, 10);
  ctx.fillRect(880, 296, 20, 6);
  ctx.fillStyle = '#ffe0a0';
  tracePolygon(ctx, [[878, 270], [902, 270], [898, 296], [882, 296]]);
  ctx.fill();
  ctx.fillStyle = '#231a22';
  tracePolygon(ctx, [[872, 272], [890, 256], [908, 272]]);
  ctx.fill();
  ctx.fillRect(889, 270, 2, 26);
}

function paintCliffSteps(ctx, rand) {
  // Stone steps climbing up and away to the right, toward the headland path.
  for (let i = 0; i < 12; i += 1) {
    const sx = 1140 + i * 13;
    const sy = 560 - i * 20;
    ctx.fillStyle = i % 2 === 0 ? '#9a7a68' : '#8a6c5e';
    ctx.fillRect(sx, sy, 180, 22);
    ctx.fillStyle = 'rgba(255,200,160,0.25)';
    ctx.fillRect(sx, sy, 180, 4);
  }
  paintBrushStrokes(ctx, rand, 1140, 330, 140, 250, ['#5d7a4a', '#34472f'], 60, 12, 3, -Math.PI / 2, 0.5);
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1150 + i * 40, 560 - i * 62);
    ctx.lineTo(1150 + i * 40, 520 - i * 62);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a46a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(1150, 522);
  ctx.quadraticCurveTo(1210, 470, 1270, 336);
  ctx.stroke();
  // Signpost.
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(1108, 408, 6, 100);
  ctx.fillStyle = '#d6b07a';
  tracePolygon(ctx, [[1080, 410], [1150, 410], [1162, 422], [1150, 434], [1080, 434]]);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.font = 'bold 11px "DejaVu Sans", sans-serif';
  ctx.fillText('CLIFF ▸', 1092, 427);
}

/** How harbour looks: the backdrop painted once, the living layer, the cast, the foreground. */
export const harbourPainter = {
  paintBackdrop(ctx) {
    const rand = createSeededRandom(1847);
    paintHarbourSky(ctx, rand);
    paintHeadlandAndLighthouse(ctx, rand);
    paintHarbourSea(ctx, rand);
    paintVillage(ctx, rand);
    paintQuay(ctx, rand);
    paintCliffSteps(ctx, rand);
    paintPostbox(ctx);
    paintNoticeboard(ctx);
    paintDinghy(ctx);
    paintBarrelAndCrates(ctx);
    paintLampPost(ctx);
  },
  paintLive(ctx, t, story) {
    paintSeaGlitter(ctx, SUN.x - 160, HORIZON + 4, 320, 100, t);
    paintSeaGlitter(ctx, 0, HORIZON + 40, 900, 70, t * 0.7, '230,170,190', 30);
    paintDriftingFog(ctx, HORIZON - 40, t, { height: 110, seed: 11, alpha: 0.12, speed: 9 });
    paintRisingSmoke(ctx, 146, 196, t, { scale: 1.1 });
    paintRisingSmoke(ctx, 241, 226, t + 1.3, { scale: 0.9 });
    paintLanternLight(ctx, 890, 284, 120, t);
    // The two boat lanterns, faint and blinking in the haze.
    for (const [bx, by, phase] of [[392, HORIZON + 6, 0], [520, HORIZON + 12, 1.7]]) {
      const a = 0.55 + Math.sin(t * 2.6 + phase) * 0.3;
      paintGlow(ctx, bx + 2, by - 4, 12, '#ffd080', a);
    }
    if (story && story.flag('lampLit')) paintGlow(ctx, 1092, 138, 90, '#fff0b0', 0.9);
  },
  actors() {
    return [];
  },
  paintFront(ctx, t) {
    paintDriftingFog(ctx, 520, t, { height: 90, seed: 23, alpha: 0.06, speed: 16 });
  },
};
