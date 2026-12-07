// Little painted icons for the inventory strip and the cursor that carries an item.
// paintItemIcon(ctx, id, cx, cy, size) paints the item centred on (cx, cy), about size px across.

function paintLetterIcon(ctx) {
  ctx.rotate(-0.12);
  ctx.fillStyle = '#9cc0e0';
  ctx.fillRect(-26, -17, 52, 34);
  ctx.strokeStyle = '#5a7fa8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, -17);
  ctx.lineTo(0, 4);
  ctx.lineTo(26, -17);
  ctx.stroke();
  ctx.fillStyle = '#c0442e';
  ctx.beginPath();
  ctx.arc(0, 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c46a';
  ctx.fillRect(14, -14, 9, 10);
}

function paintTwineIcon(ctx) {
  ctx.fillStyle = '#d9b77a';
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67f42';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 7 + Math.abs(i) * 2, i * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d9b77a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(18, 10);
  ctx.quadraticCurveTo(30, 18, 24, 26);
  ctx.stroke();
}

function paintSardineIcon(ctx) {
  ctx.rotate(-0.35);
  const body = ctx.createLinearGradient(0, -9, 0, 9);
  body.addColorStop(0, '#4f6c86');
  body.addColorStop(0.5, '#c9d6e0');
  body.addColorStop(1, '#eef2f4');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.quadraticCurveTo(0, -12, 18, 0);
  ctx.quadraticCurveTo(0, 12, -24, 0);
  ctx.fill();
  ctx.fillStyle = '#6d8aa2';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(28, -9);
  ctx.lineTo(28, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1b1416';
  ctx.beginPath();
  ctx.arc(-16, -2, 2, 0, Math.PI * 2);
  ctx.fill();
}

function paintSpectaclesIcon(ctx) {
  ctx.strokeStyle = '#c9a046';
  ctx.lineWidth = 3.5;
  ctx.fillStyle = 'rgba(200,230,255,0.35)';
  for (const x of [-13, 13]) {
    ctx.beginPath();
    ctx.arc(x, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-3, -2);
  ctx.quadraticCurveTo(0, -6, 3, -2);
  ctx.moveTo(-24, -2);
  ctx.lineTo(-30, -8);
  ctx.moveTo(24, -2);
  ctx.lineTo(30, -8);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(-16, -4, 3, 0, Math.PI * 2);
  ctx.arc(10, -4, 3, 0, Math.PI * 2);
  ctx.fill();
}

function paintKeyIcon(ctx) {
  ctx.rotate(-0.6);
  ctx.strokeStyle = '#3d3a40';
  ctx.fillStyle = '#5d5862';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillRect(-8, -3, 34, 6);
  ctx.fillRect(18, 2, 5, 9);
  ctx.fillRect(10, 2, 4, 6);
  ctx.strokeStyle = '#c0442e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.quadraticCurveTo(-30, 22, -16, 24);
  ctx.stroke();
}

function paintOilcanIcon(ctx) {
  ctx.fillStyle = '#4b7a6e';
  ctx.fillRect(-15, -12, 30, 30);
  ctx.fillStyle = '#356055';
  ctx.fillRect(-15, -12, 30, 6);
  ctx.fillStyle = '#d39a3a';
  ctx.fillRect(-10, 0, 20, 10);
  ctx.strokeStyle = '#2b4a42';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, -12);
  ctx.lineTo(24, -26);
  ctx.moveTo(-10, -12);
  ctx.quadraticCurveTo(-4, -24, 4, -12);
  ctx.stroke();
}

function paintWickIcon(ctx) {
  ctx.strokeStyle = '#6a4a22';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 16);
  ctx.bezierCurveTo(-30, -10, 10, 10, 2, -14);
  ctx.quadraticCurveTo(-2, -24, 18, -20);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,140,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(80,50,20,0.5)';
  ctx.beginPath();
  ctx.ellipse(-20, 20, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintMatchesIcon(ctx, dry) {
  ctx.fillStyle = dry ? '#c0442e' : '#7d5a5a';
  ctx.fillRect(-20, -6, 40, 22);
  ctx.fillStyle = dry ? '#f2c14e' : '#a89a8a';
  ctx.fillRect(-20, -6, 40, 6);
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(-14 + i * 8, -22, 3, 18);
    ctx.fillStyle = dry ? '#b0281c' : '#6d5050';
    ctx.beginPath();
    ctx.arc(-12.5 + i * 8, -22, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!dry) {
    ctx.fillStyle = 'rgba(140,190,230,0.9)';
    ctx.beginPath();
    ctx.arc(18, 20, 3.5, 0, Math.PI * 2);
    ctx.arc(-17, 22, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,200,90,0.5)';
    ctx.beginPath();
    ctx.arc(0, -26, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

const ICON_PAINTERS = {
  letter: paintLetterIcon,
  twine: paintTwineIcon,
  sardine: paintSardineIcon,
  spectacles: paintSpectaclesIcon,
  key: paintKeyIcon,
  oilcan: paintOilcanIcon,
  wick: paintWickIcon,
  dampMatches: (ctx) => paintMatchesIcon(ctx, false),
  matches: (ctx) => paintMatchesIcon(ctx, true),
};

/** Paint item `id` centred at (cx, cy), drawn on a 64 px grid and scaled to `size`. */
export function paintItemIcon(ctx, id, cx, cy, size) {
  const painter = ICON_PAINTERS[id];
  if (!painter) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 64, size / 64);
  painter(ctx);
  ctx.restore();
}
