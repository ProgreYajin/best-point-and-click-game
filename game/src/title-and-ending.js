// The two screens outside the story: the title card laid over the harbour at sundown, and the
// ending, a painted night harbour where the boats come home under the turning beam. The ending's
// words change with what Tamsin did, and it shows how she did it (time, actions, hints).
import { FONT_SANS, FONT_SERIF } from './config.js';
import {
  createLayer, createSeededRandom, fillVerticalGradient, paintBrushStrokes, paintGlow, paintShadowedText,
  paintSoftShade, paintStipple, traceRoundedRect, tracePolygon, wrapText,
} from './art/paint-kit.js';
import { paintDriftingFog, paintSeaGlitter } from './art/atmosphere.js';
import { paintQuayFigure, paintTamsin } from './art/characters.js';
import { bramEndingLine } from './bram-dialogue.js';

const LIGHT = { x: 1086, y: 150 };
let endingLayer = null;

/** Title card over the living harbour scene. */
export function paintTitleCard(ctx, t) {
  ctx.save();
  const veil = ctx.createLinearGradient(0, 0, 0, 600);
  veil.addColorStop(0, 'rgba(20,12,28,0.75)');
  veil.addColorStop(0.55, 'rgba(20,12,28,0.25)');
  veil.addColorStop(1, 'rgba(20,12,28,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 1280, 600);
  ctx.textAlign = 'center';
  ctx.font = `bold 92px ${FONT_SERIF}`;
  paintShadowedText(ctx, 'Saltmoss Light', 640, 150, '#ffd889', 'rgba(60,10,20,0.9)', 18);
  ctx.font = `italic 26px ${FONT_SERIF}`;
  paintShadowedText(ctx, 'a tale of fog, the late post, and one stubborn gull', 640, 196, '#f6e6c8');
  const pulse = 0.65 + Math.sin(t * 3) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.font = `bold 24px ${FONT_SANS}`;
  paintShadowedText(ctx, 'Click anywhere to begin', 640, 262, '#fff3df');
  ctx.globalAlpha = 1;
  ctx.font = `15px ${FONT_SANS}`;
  paintShadowedText(ctx, 'Left-click to walk and use  ·  Right-click to look  ·  Tab shows hotspots  ·  H for a hint  ·  M mutes', 640, 292, '#ead3a8');
  ctx.textAlign = 'left';
  ctx.restore();
}

function paintEndingBackdrop(ctx) {
  const rand = createSeededRandom(610);
  fillVerticalGradient(ctx, 0, 0, 1280, 420, [[0, '#0e0c22'], [0.5, '#22224a'], [0.85, '#4a3a66'], [1, '#7a4a6a']]);
  paintStipple(ctx, rand, 0, 0, 1280, 320, ['#fff6dc', '#cfd8ff'], 320, 1.1, 0.85);
  // Headland and the lit lighthouse.
  ctx.fillStyle = '#1c1430';
  tracePolygon(ctx, [[760, 422], [860, 360], [960, 300], [1040, 260], [1140, 246], [1280, 236], [1280, 422]]);
  ctx.fill();
  ctx.fillStyle = '#2e2240';
  tracePolygon(ctx, [[LIGHT.x - 22, 262], [LIGHT.x + 22, 262], [LIGHT.x + 14, LIGHT.y + 16], [LIGHT.x - 14, LIGHT.y + 16]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,200,190,0.25)';
  for (const sy of [240, 210, 182]) ctx.fillRect(LIGHT.x - 18, sy - 9, 36, 9);
  ctx.fillStyle = '#fff4c8';
  ctx.fillRect(LIGHT.x - 12, LIGHT.y - 6, 24, 20);
  ctx.fillStyle = '#2e2240';
  ctx.beginPath();
  ctx.moveTo(LIGHT.x - 15, LIGHT.y - 5);
  ctx.quadraticCurveTo(LIGHT.x, LIGHT.y - 26, LIGHT.x + 15, LIGHT.y - 5);
  ctx.fill();
  // Sea.
  fillVerticalGradient(ctx, 0, 420, 1280, 140, [[0, '#4a3a62'], [1, '#141c30']]);
  paintBrushStrokes(ctx, rand, 0, 424, 1280, 130, ['#6a5a8a', '#1a2440', '#ffd88944'], 400, 28, 2, 0, 0.25);
  // The Marigold, tied up at last: hull, mast, furled sail, a lantern.
  ctx.fillStyle = '#3a2a3a';
  ctx.beginPath();
  ctx.moveTo(840, 520);
  ctx.lineTo(1080, 520);
  ctx.quadraticCurveTo(1060, 556, 1020, 560);
  ctx.lineTo(870, 560);
  ctx.quadraticCurveTo(850, 548, 840, 520);
  ctx.fill();
  ctx.fillStyle = '#d39a3a';
  ctx.fillRect(850, 524, 220, 6);
  ctx.fillStyle = '#f6e6c8';
  ctx.font = `bold 13px ${FONT_SERIF}`;
  ctx.fillText('MARIGOLD', 920, 548);
  ctx.fillStyle = '#2a2228';
  ctx.fillRect(958, 360, 6, 162);
  ctx.fillStyle = '#c9b89a';
  tracePolygon(ctx, [[964, 372], [1046, 500], [964, 500]]);
  ctx.fill();
  // The Little Wren behind.
  ctx.fillStyle = '#2a2236';
  tracePolygon(ctx, [[600, 470], [720, 470], [706, 488], [612, 488]]);
  ctx.fill();
  ctx.fillRect(656, 400, 4, 72);
  ctx.fillStyle = '#9a8a7a';
  tracePolygon(ctx, [[660, 404], [702, 466], [660, 466]]);
  ctx.fill();
  // Quay.
  fillVerticalGradient(ctx, 0, 556, 1280, 164, [[0, '#5a4448'], [1, '#2e2228']]);
  ctx.fillStyle = '#8a7068';
  ctx.fillRect(0, 552, 1280, 10);
  let y = 572;
  while (y < 720) {
    const size = 10 + (y - 556) * 0.1;
    for (let x = rand.range(-10, 10); x < 1290; x += size * 1.9) {
      ctx.fillStyle = rand.pick(['#4a383c', '#5a4448', '#3e2e32']);
      ctx.beginPath();
      ctx.ellipse(x, y, size * 0.85, size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    y += size * 0.9;
  }
  // Harbour lamp, warm.
  ctx.fillStyle = '#1c1320';
  ctx.fillRect(700, 420, 7, 140);
  ctx.fillStyle = '#ffe0a0';
  ctx.fillRect(694, 404, 19, 18);
  paintGlow(ctx, 703, 413, 160, '#ffb060', 0.5);
  paintSoftShade(ctx, 0, 720, 520, '#080410', 0.6);
}

/** Two broad beams swinging round from the lamp. */
function paintBeams(ctx, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k += 1) {
    const angle = t * 0.7 + k * Math.PI;
    const dx = Math.cos(angle);
    const reach = 1500 * Math.abs(dx);
    if (reach < 60) continue;
    const g = ctx.createLinearGradient(LIGHT.x, LIGHT.y, LIGHT.x + dx * reach, LIGHT.y);
    g.addColorStop(0, 'rgba(255,240,190,0.6)');
    g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(LIGHT.x, LIGHT.y - 6);
    ctx.lineTo(LIGHT.x + dx * reach, LIGHT.y - 120 * Math.abs(dx));
    ctx.lineTo(LIGHT.x + dx * reach, LIGHT.y + 160 * Math.abs(dx));
    ctx.lineTo(LIGHT.x, LIGHT.y + 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  paintGlow(ctx, LIGHT.x, LIGHT.y + 4, 120, '#fff0b0', 0.9);
}

function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

/** The win screen: boats home, Bram and Lisbet on the quay, Tamsin cheering, and the epilogue. */
export function paintEndingScreen(ctx, story, t) {
  if (!endingLayer) {
    endingLayer = createLayer(1280, 720);
    paintEndingBackdrop(endingLayer.ctx);
  }
  ctx.drawImage(endingLayer.canvas, 0, 0);
  paintSeaGlitter(ctx, 700, 430, 580, 110, t, '255,230,170', 50);
  paintBeams(ctx, t);
  paintDriftingFog(ctx, 400, t, { height: 100, seed: 61, alpha: 0.08, speed: 12 });
  paintGlow(ctx, 1002, 470, 30, '#ffd080', 0.8 + Math.sin(t * 3) * 0.15);
  // Bram and Lisbet, close together; Tamsin waving her cap.
  paintQuayFigure(ctx, 1010, 604, 1.4, 'bram');
  paintQuayFigure(ctx, 1062, 604, 1.3, 'lisbet');
  paintTamsin(ctx, 830, 664, 1.2, { facing: 1, pose: 'cheer', t });

  // The epilogue panel.
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,28,0.82)';
  traceRoundedRect(ctx, 48, 44, 620, 470, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,137,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = `bold 44px ${FONT_SERIF}`;
  paintShadowedText(ctx, 'The light is lit.', 80, 104, '#ffd889', 'rgba(80,20,10,0.8)', 10);
  ctx.font = `20px ${FONT_SERIF}`;
  const paragraphs = [
    'The Marigold and the Little Wren followed the beam home through the fog, and tied up at Saltmoss quay a little after ten.',
    bramEndingLine(story),
    'The Admiral was last seen on the harbour wall, wearing a new paper hat folded from a FOG WARNING.',
  ];
  let y = 146;
  for (const text of paragraphs) {
    for (const line of wrapText(ctx, text, 560)) {
      ctx.fillStyle = '#f6e6c8';
      ctx.fillText(line, 80, y);
      y += 27;
    }
    y += 12;
  }
  const stats = story.stats;
  const elapsed = (stats.finishedAt || story.clock()) - stats.startedAt;
  const honesty = story.flag('liedAboutLetter') ? 'forgiven' : 'honest';
  ctx.font = `bold 16px ${FONT_SANS}`;
  ctx.fillStyle = '#c9a046';
  ctx.fillText(`TIME ${formatDuration(elapsed)}   ·   ACTIONS ${stats.actions}   ·   HINTS ${stats.hints}   ·   ${honesty.toUpperCase()}`, 80, 470);
  ctx.font = `bold 18px ${FONT_SANS}`;
  ctx.globalAlpha = 0.65 + Math.sin(t * 3) * 0.35;
  ctx.fillStyle = '#fff3df';
  ctx.fillText('Click or press R to play again', 80, 500);
  ctx.restore();
}
