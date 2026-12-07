// The painted cursor, which says what a click will do before you click: an arrow to walk, an eye
// to look, an open hand to take or use, a speech bubble to talk, a direction arrow at exits, the
// carried item itself when one is selected, and a pocket watch while a scene plays out.
import { paintItemIcon } from './art/item-icons.js';

function outlineAndFill(ctx, fill) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1c1320';
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

function paintWalkArrow(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(6, 17);
  ctx.lineTo(10, 26);
  ctx.lineTo(14, 24);
  ctx.lineTo(10, 15);
  ctx.lineTo(17, 15);
  ctx.closePath();
  outlineAndFill(ctx, '#f6e6c8');
}

function paintEye(ctx) {
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.quadraticCurveTo(0, -14, 15, 0);
  ctx.quadraticCurveTo(0, 14, -15, 0);
  ctx.closePath();
  outlineAndFill(ctx, '#f6e6c8');
  ctx.fillStyle = '#2f6f73';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1320';
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function paintHand(ctx) {
  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.lineTo(-12, -2);
  ctx.quadraticCurveTo(-13, -6, -9, -5);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-6, -14);
  ctx.quadraticCurveTo(-3, -18, 0, -14);
  ctx.lineTo(0, -4);
  ctx.lineTo(1, -16);
  ctx.quadraticCurveTo(4, -19, 7, -16);
  ctx.lineTo(6, -3);
  ctx.lineTo(8, -12);
  ctx.quadraticCurveTo(11, -15, 13, -11);
  ctx.lineTo(12, 4);
  ctx.quadraticCurveTo(10, 14, 4, 16);
  ctx.closePath();
  outlineAndFill(ctx, '#f2c9a0');
}

function paintSpeechBubble(ctx) {
  ctx.beginPath();
  ctx.ellipse(0, -2, 16, 12, 0, 0, Math.PI * 2);
  ctx.moveTo(-6, 8);
  ctx.lineTo(-12, 18);
  ctx.lineTo(2, 9);
  outlineAndFill(ctx, '#f6e6c8');
  ctx.fillStyle = '#b5452c';
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.arc(dx, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBook(ctx) {
  ctx.beginPath();
  ctx.moveTo(-16, -10);
  ctx.quadraticCurveTo(-8, -14, 0, -9);
  ctx.quadraticCurveTo(8, -14, 16, -10);
  ctx.lineTo(16, 10);
  ctx.quadraticCurveTo(8, 6, 0, 11);
  ctx.quadraticCurveTo(-8, 6, -16, 10);
  ctx.closePath();
  outlineAndFill(ctx, '#f6e6c8');
  ctx.strokeStyle = '#7a4c32';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(0, 11);
  for (const y of [-4, 0, 4]) {
    ctx.moveTo(-12, y);
    ctx.lineTo(-4, y);
    ctx.moveTo(4, y);
    ctx.lineTo(12, y);
  }
  ctx.stroke();
}

function paintExitArrow(ctx, direction) {
  const angle = { right: 0, left: Math.PI, up: -Math.PI / 2, down: Math.PI / 2 }[direction] ?? 0;
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(2, -6);
  ctx.lineTo(2, -14);
  ctx.lineTo(18, 0);
  ctx.lineTo(2, 14);
  ctx.lineTo(2, 6);
  ctx.lineTo(-14, 6);
  ctx.closePath();
  outlineAndFill(ctx, '#ffd889');
}

function paintWatch(ctx, t) {
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  outlineAndFill(ctx, '#e8c06a');
  ctx.strokeStyle = '#1c1320';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(t * 4) * 9, Math.sin(t * 4) * 9);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -6);
  ctx.stroke();
}

/**
 * Paint the cursor of `kind` at (x, y). kind: walk, look, take, use, open, talk, read, exit,
 * item, wait, ui. `extra` is the exit direction for exit, the item id for item.
 */
export function paintCursor(ctx, kind, x, y, t, extra) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.lineJoin = 'round';
  switch (kind) {
    case 'look':
      paintEye(ctx);
      break;
    case 'take':
    case 'use':
    case 'open':
      paintHand(ctx);
      break;
    case 'talk':
      paintSpeechBubble(ctx);
      break;
    case 'read':
      paintBook(ctx);
      break;
    case 'exit':
      paintExitArrow(ctx, extra);
      break;
    case 'wait':
      paintWatch(ctx, t);
      break;
    case 'item':
      ctx.fillStyle = 'rgba(28,19,32,0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      paintItemIcon(ctx, extra, 0, 0, 40);
      ctx.strokeStyle = '#ffd889';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      break;
    default:
      paintWalkArrow(ctx);
  }
  ctx.restore();
}
