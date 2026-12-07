// Scene 2, the Keeper's Cottage. Focal point: the hearth, the only warm thing in Saltmoss
// tonight, with Marta's portrait above it and Bram in his wingback chair beside it.
import {
  createSeededRandom, fillVerticalGradient, paintBrushStrokes, paintGlow, paintSoftShade,
  paintStipple, traceRoundedRect, tracePolygon,
} from './paint-kit.js';
import { paintFlame, paintRisingSmoke } from './atmosphere.js';
import { paintBramSeated, paintCat } from './characters.js';
import { paintItemIcon } from './item-icons.js';

function paintWallsAndFloor(ctx, rand) {
  fillVerticalGradient(ctx, 0, 0, 1280, 340, [[0, '#5a3a2c'], [0.25, '#9a6a48'], [1, '#c08a5c']]);
  paintBrushStrokes(ctx, rand, 0, 40, 1280, 290, ['#d8a070', '#7a4a30', '#b07850'], 700, 22, 5, -0.4, 0.14);
  // Ceiling beams.
  ctx.fillStyle = '#2e1c16';
  ctx.fillRect(0, 0, 1280, 34);
  for (let x = 40; x < 1280; x += 210) {
    ctx.fillStyle = '#3a241a';
    ctx.fillRect(x, 0, 34, 52);
    ctx.fillStyle = 'rgba(255,180,110,0.2)';
    ctx.fillRect(x + 30, 0, 4, 52);
  }
  // Wainscot planks.
  fillVerticalGradient(ctx, 0, 330, 1280, 145, [[0, '#5a3424'], [1, '#3e241a']]);
  ctx.fillStyle = '#7a4c32';
  ctx.fillRect(0, 326, 1280, 8);
  ctx.strokeStyle = 'rgba(20,10,5,0.45)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 334);
    ctx.lineTo(x, 475);
    ctx.stroke();
  }
  // Floorboards in perspective, converging on the hearth.
  fillVerticalGradient(ctx, 0, 472, 1280, 128, [[0, '#4a2c1e'], [1, '#7a4c32']]);
  ctx.strokeStyle = 'rgba(25,12,8,0.5)';
  ctx.lineWidth = 2;
  for (let i = -14; i <= 14; i += 1) {
    ctx.beginPath();
    ctx.moveTo(830 + i * 60, 472);
    ctx.lineTo(830 + i * 150, 600);
    ctx.stroke();
  }
  for (const y of [500, 534, 574]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  paintBrushStrokes(ctx, rand, 0, 476, 1280, 124, ['#9a6440', '#2e1c16'], 300, 30, 2, 0.05, 0.2);
  // The rug.
  const stripes = ['#9a3426', '#d39a3a', '#6a2a3a', '#d39a3a', '#9a3426'];
  for (let i = 0; i < stripes.length; i += 1) {
    ctx.fillStyle = stripes[i];
    ctx.beginPath();
    ctx.ellipse(600, 546, 270 - i * 44, 50 - i * 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintStipple(ctx, rand, 340, 500, 520, 90, ['#2e1c16', '#f0d0a0'], 260, 1.4, 0.25);
}

function paintDoor(ctx) {
  ctx.fillStyle = '#2e1c16';
  ctx.fillRect(32, 222, 128, 256);
  const door = ctx.createLinearGradient(40, 0, 152, 0);
  door.addColorStop(0, '#4a6a6a');
  door.addColorStop(1, '#2f4a4e');
  ctx.fillStyle = door;
  ctx.fillRect(42, 232, 108, 244);
  ctx.strokeStyle = 'rgba(15,25,25,0.6)';
  ctx.lineWidth = 2;
  for (let x = 60; x < 150; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 234);
    ctx.lineTo(x, 474);
    ctx.stroke();
  }
  ctx.fillStyle = '#23302e';
  ctx.fillRect(42, 290, 108, 10);
  ctx.fillRect(42, 410, 108, 10);
  ctx.fillStyle = '#c9a046';
  ctx.beginPath();
  ctx.arc(136, 356, 6, 0, Math.PI * 2);
  ctx.fill();
  // Fog seeping under the door.
  ctx.fillStyle = 'rgba(220,210,225,0.25)';
  ctx.beginPath();
  ctx.ellipse(96, 480, 90, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oilskin on a peg beside it.
  ctx.fillStyle = '#d6a23c';
  tracePolygon(ctx, [[172, 250], [196, 250], [212, 380], [158, 384]]);
  ctx.fill();
  ctx.fillStyle = '#a87a22';
  ctx.beginPath();
  ctx.arc(184, 250, 12, Math.PI, 0);
  ctx.fill();
}

function paintDeskAndLogbook(ctx) {
  ctx.fillStyle = '#3a241a';
  ctx.fillRect(206, 410, 10, 70);
  ctx.fillRect(320, 410, 10, 70);
  ctx.fillStyle = '#6a4030';
  ctx.fillRect(194, 398, 148, 16);
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(194, 396, 148, 4);
  // The open logbook.
  ctx.fillStyle = '#efe0bc';
  tracePolygon(ctx, [[214, 394], [266, 382], [268, 396]]);
  ctx.fill();
  tracePolygon(ctx, [[268, 396], [270, 382], [322, 392]]);
  ctx.fill();
  ctx.fillStyle = '#efe0bc';
  ctx.fillRect(212, 384, 56, 12);
  ctx.fillRect(268, 384, 56, 12);
  ctx.fillStyle = '#5a1e18';
  ctx.fillRect(210, 394, 116, 4);
  ctx.strokeStyle = 'rgba(70,50,40,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(218, 387 + i * 3);
    ctx.lineTo(262, 387 + i * 3);
    ctx.moveTo(274, 387 + i * 3);
    ctx.lineTo(318, 387 + i * 3);
    ctx.stroke();
  }
  // Ink pot, quill and candle stub.
  ctx.fillStyle = '#1c1320';
  ctx.fillRect(328, 384, 10, 12);
  ctx.strokeStyle = '#f6e6c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(333, 384);
  ctx.lineTo(346, 356);
  ctx.stroke();
  ctx.fillStyle = '#efe0bc';
  ctx.fillRect(200, 368, 9, 26);
  // A shelf above with a ship in a bottle and jars.
  ctx.fillStyle = '#5a3424';
  ctx.fillRect(190, 250, 160, 10);
  ctx.fillStyle = 'rgba(200,230,220,0.35)';
  traceRoundedRect(ctx, 200, 222, 70, 28, 12);
  ctx.fill();
  ctx.fillStyle = '#f6e6c8';
  tracePolygon(ctx, [[226, 244], [236, 228], [236, 244]]);
  ctx.fill();
  ctx.fillStyle = '#7a3a2a';
  ctx.fillRect(220, 243, 30, 4);
  for (const [jx, jc] of [[290, '#b5452c'], [312, '#5d7a4a'], [332, '#d39a3a']]) {
    ctx.fillStyle = jc;
    ctx.fillRect(jx, 226, 16, 24);
    ctx.fillStyle = '#efe0bc';
    ctx.fillRect(jx, 222, 16, 5);
  }
}

function paintCabinetClosed(ctx) {
  ctx.fillStyle = 'rgba(20,10,8,0.4)';
  ctx.fillRect(386, 470, 116, 10);
  ctx.fillStyle = '#4a2c1e';
  ctx.fillRect(378, 268, 116, 208);
  ctx.fillStyle = '#6e4630';
  ctx.fillRect(386, 278, 100, 190);
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  ctx.strokeRect(396, 290, 80, 74);
  ctx.strokeRect(396, 378, 80, 78);
  ctx.fillStyle = '#3a2418';
  tracePolygon(ctx, [[370, 270], [436, 252], [502, 270]]);
  ctx.fill();
}

/** The cabinet's brass three-wheel lock, or the open cabinet with what is left inside. */
function paintCabinetState(ctx, story) {
  if (!story || !story.flag('cabinetOpen')) {
    ctx.fillStyle = '#c9a046';
    traceRoundedRect(ctx, 414, 348, 44, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#3a2418';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(418 + i * 13, 353, 10, 16);
    ctx.fillStyle = '#f6e6c8';
    ctx.font = 'bold 10px "DejaVu Sans Mono", monospace';
    for (let i = 0; i < 3; i += 1) ctx.fillText('?', 420 + i * 13, 365);
    return;
  }
  ctx.fillStyle = '#20140e';
  ctx.fillRect(386, 278, 100, 190);
  ctx.fillStyle = '#4a2c1e';
  ctx.fillRect(386, 370, 100, 6);
  ctx.fillRect(386, 320, 100, 5);
  // The swung-open door.
  ctx.fillStyle = '#6e4630';
  tracePolygon(ctx, [[486, 278], [528, 290], [528, 456], [486, 468]]);
  ctx.fill();
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(506, 360, 12, 18);
  ctx.fillStyle = '#7a6a5a';
  ctx.fillRect(396, 294, 18, 26);
  ctx.fillRect(452, 300, 22, 20);
  if (!story.flag('tookOil')) paintItemIcon(ctx, 'oilcan', 436, 346, 46);
  ctx.fillStyle = '#9a8a70';
  ctx.fillRect(400, 430, 70, 34);
}

function paintWindow(ctx) {
  ctx.fillStyle = '#3a241a';
  ctx.fillRect(522, 132, 136, 176);
  fillVerticalGradient(ctx, 532, 142, 116, 156, [[0, '#2a2a4a'], [0.6, '#5a5a78'], [1, '#8a8098']]);
  // The dark lighthouse far off through the fog.
  ctx.fillStyle = '#25233a';
  tracePolygon(ctx, [[594, 270], [606, 270], [603, 200], [597, 200]]);
  ctx.fill();
  ctx.fillRect(594, 192, 12, 9);
  ctx.fillStyle = 'rgba(230,220,235,0.4)';
  ctx.fillRect(532, 240, 116, 58);
  ctx.strokeStyle = '#3a241a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(590, 142);
  ctx.lineTo(590, 298);
  ctx.moveTo(532, 220);
  ctx.lineTo(648, 220);
  ctx.stroke();
  ctx.fillStyle = '#5a3424';
  ctx.fillRect(512, 304, 156, 10);
  // Curtains.
  ctx.fillStyle = '#8a3a3a';
  tracePolygon(ctx, [[514, 124], [548, 124], [534, 220], [522, 316], [508, 316]]);
  ctx.fill();
  tracePolygon(ctx, [[632, 124], [666, 124], [672, 316], [658, 316], [646, 220]]);
  ctx.fill();
  ctx.fillStyle = '#3a241a';
  ctx.fillRect(500, 118, 180, 8);
}

function paintHearthAndPortrait(ctx, rand) {
  // Chimney breast of rounded stones.
  ctx.fillStyle = '#6a564c';
  ctx.fillRect(712, 34, 228, 442);
  for (let y = 40; y < 470; y += 22) {
    for (let x = 712 + ((y / 22) % 2) * 18; x < 936; x += 38) {
      ctx.fillStyle = rand.pick(['#8a7468', '#7a6458', '#9a8274', '#6a564c']);
      traceRoundedRect(ctx, x + 2, y + 2, 34, 18, 7);
      ctx.fill();
    }
  }
  // Mantel.
  ctx.fillStyle = '#4a2c1e';
  ctx.fillRect(684, 246, 284, 18);
  ctx.fillStyle = '#7a4c32';
  ctx.fillRect(684, 244, 284, 5);
  // Fireplace mouth.
  ctx.fillStyle = '#1a0e0a';
  ctx.beginPath();
  ctx.moveTo(752, 476);
  ctx.lineTo(752, 372);
  ctx.quadraticCurveTo(826, 318, 900, 372);
  ctx.lineTo(900, 476);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e1a12';
  ctx.fillRect(770, 448, 112, 12);
  // Logs.
  ctx.fillStyle = '#5a3424';
  ctx.save();
  ctx.translate(826, 452);
  ctx.rotate(-0.12);
  traceRoundedRect(ctx, -48, -10, 96, 16, 7);
  ctx.fill();
  ctx.rotate(0.3);
  ctx.fillStyle = '#4a2c1e';
  traceRoundedRect(ctx, -44, -14, 88, 14, 7);
  ctx.fill();
  ctx.restore();
  // Kettle on its hook.
  ctx.strokeStyle = '#1c1320';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(866, 352);
  ctx.lineTo(866, 384);
  ctx.stroke();
  ctx.fillStyle = '#2a2228';
  ctx.beginPath();
  ctx.ellipse(866, 398, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Marta's portrait above the mantel.
  ctx.fillStyle = '#b8862e';
  ctx.fillRect(756, 104, 140, 134);
  ctx.fillStyle = '#e0b04a';
  ctx.fillRect(762, 110, 128, 122);
  fillVerticalGradient(ctx, 770, 118, 112, 106, [[0, '#4e2c55'], [0.6, '#e5845c'], [1, '#f7c47a']]);
  ctx.fillStyle = '#2a1a32';
  ctx.fillRect(770, 196, 112, 28);
  ctx.strokeStyle = '#2a1a32';
  ctx.lineWidth = 2;
  for (let x = 774; x < 882; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 184);
    ctx.lineTo(x, 198);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(770, 184);
  ctx.lineTo(882, 184);
  ctx.stroke();
  // Marta: headscarf, smock spattered with paint, brush raised.
  ctx.fillStyle = '#f0e0c8';
  tracePolygon(ctx, [[812, 224], [846, 224], [840, 168], [818, 168]]);
  ctx.fill();
  for (const [px, py, pc] of [[822, 190, '#c0442e'], [836, 204, '#2f6f73'], [828, 214, '#d39a3a'], [838, 182, '#a8506a']]) {
    ctx.fillStyle = pc;
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e9b48c';
  ctx.beginPath();
  ctx.arc(829, 156, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f6f73';
  ctx.beginPath();
  ctx.arc(829, 152, 12, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#e9b48c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(844, 176);
  ctx.lineTo(860, 150);
  ctx.stroke();
  ctx.fillStyle = '#c0442e';
  ctx.beginPath();
  ctx.arc(861, 146, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0c0';
  ctx.font = 'italic bold 12px "DejaVu Serif", serif';
  ctx.fillText('M.', 864, 220);
}

function paintArmchair(ctx) {
  ctx.fillStyle = 'rgba(20,10,8,0.45)';
  ctx.beginPath();
  ctx.ellipse(1070, 540, 100, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  const fabric = ctx.createLinearGradient(980, 0, 1150, 0);
  fabric.addColorStop(0, '#5a7a58');
  fabric.addColorStop(1, '#2e4434');
  ctx.fillStyle = fabric;
  traceRoundedRect(ctx, 1040, 300, 104, 230, 26);
  ctx.fill();
  traceRoundedRect(ctx, 994, 430, 156, 90, 18);
  ctx.fill();
  ctx.fillStyle = '#466a4a';
  traceRoundedRect(ctx, 990, 400, 44, 110, 16);
  ctx.fill();
  ctx.fillStyle = '#3a241a';
  ctx.fillRect(1002, 516, 10, 22);
  ctx.fillRect(1128, 516, 10, 22);
}

function paintCottageLighting(ctx) {
  paintGlow(ctx, 826, 420, 520, '#ff8a40', 0.28);
  paintGlow(ctx, 826, 430, 220, '#ffb060', 0.25);
  paintSoftShade(ctx, 0, 0, 520, '#140a10', 0.55);
  paintSoftShade(ctx, 1280, 0, 420, '#140a10', 0.4);
  paintSoftShade(ctx, 0, 600, 420, '#140a10', 0.45);
}

/** How cottage looks: the backdrop painted once, the living layer, the cast, the foreground. */
export const cottagePainter = {
  paintBackdrop(ctx) {
    const rand = createSeededRandom(1873);
    paintWallsAndFloor(ctx, rand);
    paintDoor(ctx);
    paintDeskAndLogbook(ctx);
    paintCabinetClosed(ctx);
    paintWindow(ctx);
    paintHearthAndPortrait(ctx, rand);
    paintArmchair(ctx);
    paintCottageLighting(ctx);
  },
  paintLive(ctx, t, story) {
    paintFlame(ctx, 826, 448, 120, 92, t);
    paintGlow(ctx, 826, 430, 170 + Math.sin(t * 7) * 8, '#ff9a40', 0.3);
    paintFlame(ctx, 204, 368, 8, 16, t * 1.3, 1);
    paintGlow(ctx, 204, 360, 60, '#ffc070', 0.35);
    paintCabinetState(ctx, story);
    if (story && !story.flag('tookMatches')) {
      ctx.fillStyle = '#7d5a5a';
      ctx.fillRect(916, 228, 34, 18);
      ctx.fillStyle = '#a89a8a';
      ctx.fillRect(916, 228, 34, 5);
    }
    if (story && story.flag('matchesDrying')) paintGlow(ctx, 790, 470, 30, '#ffd070', 0.5);
  },
  actors(story, t) {
    const list = [{ y: 548, paint: (ctx) => paintCat(ctx, 560, 548, 1, t) }];
    const reading = story.flag('bramReading');
    list.push({
      y: 530,
      paint: (ctx) => {
        paintBramSeated(ctx, 1092, 524, 1.05, {
          reading, spectacles: story.flag('bramHasSpectacles'), talking: story.isSpeaking('bram'), t,
        });
        paintRisingSmoke(ctx, 1040, 386, t, { scale: 0.6, rise: 50, color: '230,220,210', alpha: 0.4 });
      },
    });
    return list;
  },
  paintFront() {},
};
