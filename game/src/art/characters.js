// The cast, painted in code and built to read by silhouette alone:
//   Tamsin, the night postwoman: long rust coat, square satchel, peaked cap with a tall yellow quill.
//   Bram, the lighthouse keeper: a round knitted bulk, a cloud of beard, a tall mustard bobble hat.
//   The Admiral, a herring gull in a folded paper bicorne, sitting on stolen treasure.
//   Moggins, the keeper's ginger cat, a breathing loaf on the rug.
// Every painter takes the feet position, a size scale and a pose; the feet sit at (x, y).

const SKIN = '#e9b48c';
const SKIN_SHADE = '#c98d6c';

function paintFootShadow(ctx, x, y, width, scale) {
  ctx.save();
  ctx.fillStyle = 'rgba(25,10,25,0.38)';
  ctx.beginPath();
  ctx.ellipse(x, y, width * scale, width * 0.24 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintLimb(ctx, fromX, fromY, angle, length, width, color, endColor, endRadius) {
  ctx.save();
  ctx.translate(fromX, fromY);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-width / 2, 0);
  ctx.lineTo(width / 2, 0);
  ctx.lineTo(width * 0.42, length);
  ctx.lineTo(-width * 0.42, length);
  ctx.closePath();
  ctx.fill();
  if (endColor) {
    ctx.fillStyle = endColor;
    ctx.beginPath();
    ctx.arc(0, length + endRadius * 0.4, endRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintTamsinLeg(ctx, hipX, hipY, angle, near) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(angle);
  ctx.fillStyle = near ? '#2f2840' : '#211b2e';
  ctx.fillRect(-6.5, 0, 13, 60);
  ctx.fillStyle = near ? '#4a2c1e' : '#35201a';
  ctx.beginPath();
  ctx.moveTo(-8, 56);
  ctx.lineTo(8, 56);
  ctx.quadraticCurveTo(20, 60, 21, 70);
  ctx.lineTo(-8, 71);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Tamsin, facing +1 (right) or -1 (left). pose: 'stand', 'reach' (front arm out, taking or using),
 * 'cheer' (both arms up, the ending). walkPhase drives the stride while walking.
 */
export function paintTamsin(ctx, x, y, scale, options = {}) {
  const { facing = 1, walking = false, walkPhase = 0, pose = 'stand', t = 0, talking = false } = options;
  paintFootShadow(ctx, x, y, 34, scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const swing = walking ? Math.sin(walkPhase) : 0;
  const bob = walking ? Math.abs(Math.cos(walkPhase)) * 3.2 : Math.sin(t * 1.8) * 0.7;
  const sway = Math.sin(t * 2.3) * 2;

  paintTamsinLeg(ctx, -3, -72, -swing * 0.5, false);

  ctx.save();
  ctx.translate(0, -bob);

  // Scarf tail streaming behind: the second silhouette cue after the quill.
  ctx.strokeStyle = '#2f8f8a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-6, -141);
  ctx.quadraticCurveTo(-26, -138 + sway, -40 - (walking ? 6 : 0), -122 + sway * 1.5);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7cc4b6';
  ctx.beginPath();
  ctx.moveTo(-38 - (walking ? 6 : 0), -124 + sway * 1.5);
  ctx.lineTo(-46 - (walking ? 6 : 0), -116 + sway * 1.5);
  ctx.stroke();

  // Back arm.
  const backAngle = pose === 'cheer' ? 2.7 : swing * 0.55 + 0.08;
  paintLimb(ctx, -4, -134, backAngle, 50, 12, '#7c2b1f', SKIN_SHADE, 5.5);

  // The long coat, flaring at the hem.
  const hem = swing * 3.5;
  const coat = ctx.createLinearGradient(-30, 0, 30, 0);
  coat.addColorStop(0, '#8e3322');
  coat.addColorStop(0.55, '#c24e31');
  coat.addColorStop(1, '#9a3a25');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, -143);
  ctx.lineTo(14, -143);
  ctx.quadraticCurveTo(21, -122, 21, -98);
  ctx.lineTo(31 + hem, -34);
  ctx.quadraticCurveTo(0, -27, -31 + hem, -36);
  ctx.lineTo(-21, -98);
  ctx.quadraticCurveTo(-21, -124, -15, -143);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,20,15,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -92);
  ctx.lineTo(9 + hem * 0.6, -33);
  ctx.moveTo(-10, -88);
  ctx.lineTo(-17 + hem * 0.6, -36);
  ctx.stroke();
  // Belt and buttons.
  ctx.fillStyle = '#5a1f16';
  ctx.fillRect(-21, -100, 42, 7);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(4, -100, 6, 7);
  ctx.fillStyle = '#f6e6c8';
  for (const by of [-130, -118, -84, -70]) {
    ctx.beginPath();
    ctx.arc(9, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Navy collar.
  ctx.fillStyle = '#26304a';
  ctx.beginPath();
  ctx.moveTo(-14, -144);
  ctx.lineTo(15, -144);
  ctx.lineTo(10, -128);
  ctx.lineTo(1, -137);
  ctx.lineTo(-10, -130);
  ctx.closePath();
  ctx.fill();

  // Satchel strap and the big square post satchel at the hip.
  const bagBob = walking ? Math.sin(walkPhase * 2) * 2 : 0;
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -141);
  ctx.lineTo(18, -96 + bagBob);
  ctx.stroke();
  ctx.fillStyle = '#c98a35';
  ctx.beginPath();
  ctx.moveTo(6, -98 + bagBob);
  ctx.lineTo(40, -98 + bagBob);
  ctx.lineTo(42, -64 + bagBob);
  ctx.lineTo(6, -62 + bagBob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a46b25';
  ctx.beginPath();
  ctx.moveTo(5, -100 + bagBob);
  ctx.lineTo(41, -100 + bagBob);
  ctx.lineTo(42, -80 + bagBob);
  ctx.quadraticCurveTo(24, -74 + bagBob, 6, -80 + bagBob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(21, -82 + bagBob, 6, 7);
  ctx.fillStyle = '#f6e6c8';
  ctx.fillRect(13, -97 + bagBob, 10, 3);

  ctx.restore();

  paintTamsinLeg(ctx, 3, -72, swing * 0.5, true);

  ctx.save();
  ctx.translate(0, -bob);
  // Front arm: swinging, reaching out, or thrown up in the ending.
  let frontAngle = -swing * 0.55 - 0.05;
  if (pose === 'reach') frontAngle = -1.25;
  if (pose === 'cheer') frontAngle = -2.6;
  paintLimb(ctx, 6, -134, frontAngle, 52, 12, '#b5452c', SKIN, 6);

  // Head: auburn bob behind, face forward, then the cap and its quill.
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(-3, -152, 9, 10);
  ctx.fillStyle = '#7a2f1c';
  ctx.beginPath();
  ctx.ellipse(-4, -160, 13, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(5, -161, 11.5, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -166);
  ctx.lineTo(20, -158);
  ctx.lineTo(14, -156);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a2f1c';
  ctx.beginPath();
  ctx.moveTo(-10, -170);
  ctx.quadraticCurveTo(6, -176, 15, -168);
  ctx.quadraticCurveTo(6, -167, -2, -163);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1820';
  ctx.beginPath();
  ctx.arc(10, -162, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(230,110,110,0.45)';
  ctx.beginPath();
  ctx.arc(8, -156, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a3a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (talking && Math.sin(t * 18) > 0) ctx.ellipse(13, -152.5, 2.4, 2, 0, 0, Math.PI * 2);
  else {
    ctx.moveTo(10, -152.5);
    ctx.lineTo(15, -153);
  }
  ctx.stroke();

  // The quill: tall, curved, unmistakable.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(-6, -178);
  ctx.quadraticCurveTo(-30, -196 + sway * 0.5, -22, -222 + sway);
  ctx.quadraticCurveTo(-10, -202, -1, -180);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b07a1e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-3, -179);
  ctx.quadraticCurveTo(-18, -198, -22, -220 + sway);
  ctx.stroke();
  // Cap crown, gold band and visor.
  ctx.fillStyle = '#26304a';
  ctx.beginPath();
  ctx.moveTo(-11, -172);
  ctx.lineTo(16, -172);
  ctx.lineTo(13, -184);
  ctx.quadraticCurveTo(2, -188, -9, -184);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d6a23c';
  ctx.fillRect(-11, -175, 27, 3);
  ctx.fillStyle = '#1a2136';
  ctx.beginPath();
  ctx.moveTo(13, -173);
  ctx.quadraticCurveTo(24, -173, 27, -169);
  ctx.lineTo(13, -169);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/**
 * Bram in his wingback chair, facing left into the room. reading: holding the letter up;
 * spectacles: wearing them; talking: the beard bobs.
 */
export function paintBramSeated(ctx, x, y, scale, options = {}) {
  const { reading = false, spectacles = false, talking = false, t = 0 } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const breathe = Math.sin(t * 1.6) * 1.5;
  const jaw = talking ? Math.max(0, Math.sin(t * 16)) * 2.5 : 0;

  // Legs stretched toward the fire: corduroy and big boots.
  ctx.fillStyle = '#5a4030';
  ctx.beginPath();
  ctx.moveTo(-6, -66);
  ctx.lineTo(-62, -60);
  ctx.lineTo(-64, -38);
  ctx.lineTo(-4, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-66, -54, 20, 46);
  ctx.fillStyle = '#2b1c16';
  traceBootShape(ctx, -72, -12);
  ctx.fill();

  // The round knitted body.
  const sweater = ctx.createRadialGradient(-24, -110, 10, -6, -92, 66);
  sweater.addColorStop(0, '#3f5677');
  sweater.addColorStop(1, '#212f45');
  ctx.fillStyle = sweater;
  ctx.beginPath();
  ctx.ellipse(-6, -96 - breathe * 0.4, 48, 54 + breathe * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,175,210,0.25)';
  ctx.lineWidth = 3;
  for (let cx = -38; cx <= 26; cx += 12) {
    ctx.beginPath();
    for (let cy = -140; cy <= -50; cy += 8) {
      const wx = cx + ((cy / 8) % 2 === 0 ? 2.5 : -2.5);
      if (cy === -140) ctx.moveTo(wx, cy);
      else ctx.lineTo(wx, cy);
    }
    ctx.stroke();
  }

  // Arms: resting, or holding the letter up to read.
  ctx.fillStyle = '#2c3e57';
  if (reading) {
    ctx.beginPath();
    ctx.ellipse(-40, -108, 13, 30, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(-70, -130);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#cfe0f0';
    ctx.fillRect(-16, -22, 34, 44);
    ctx.strokeStyle = 'rgba(40,60,100,0.6)';
    ctx.lineWidth = 1;
    for (let ly = -14; ly < 18; ly += 6) {
      ctx.beginPath();
      ctx.moveTo(-11, ly);
      ctx.lineTo(13, ly);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#e0a184';
    ctx.beginPath();
    ctx.arc(-58, -112, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(-30, -76, 12, 28, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0a184';
    ctx.beginPath();
    ctx.arc(-50, -70, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head, nose, brows, beard, hat.
  ctx.save();
  ctx.translate(0, -breathe * 0.6);
  ctx.fillStyle = '#e0a184';
  ctx.beginPath();
  ctx.arc(-10, -150, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#efe9e0';
  ctx.beginPath();
  ctx.moveTo(-40, -150);
  ctx.quadraticCurveTo(-52, -112 + jaw, -26, -92 + jaw);
  ctx.quadraticCurveTo(-8, -84 + jaw, 6, -100);
  ctx.quadraticCurveTo(14, -128, 8, -146);
  ctx.quadraticCurveTo(-14, -132, -40, -150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,140,130,0.6)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-34 + i * 7, -138 + i);
    ctx.quadraticCurveTo(-30 + i * 6, -118 + jaw, -24 + i * 5, -100 + jaw);
    ctx.stroke();
  }
  ctx.fillStyle = '#f7f2ea';
  ctx.beginPath();
  ctx.ellipse(-30, -138, 14, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d26a5a';
  ctx.beginPath();
  ctx.arc(-34, -149, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7f2ea';
  ctx.beginPath();
  ctx.ellipse(-24, -162, 10, 4.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1820';
  ctx.beginPath();
  ctx.arc(-24, -155, 2, 0, Math.PI * 2);
  ctx.fill();
  if (spectacles) {
    ctx.strokeStyle = '#c9a046';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-24, -155, 7, 0, Math.PI * 2);
    ctx.moveTo(-31, -155);
    ctx.arc(-38, -155, 6, 0, Math.PI * 2);
    ctx.moveTo(-17, -155);
    ctx.lineTo(0, -153);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.35)';
    ctx.beginPath();
    ctx.arc(-26, -157, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pipe.
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, -132);
  ctx.lineTo(-44, -128);
  ctx.stroke();
  ctx.fillStyle = '#4a2c1e';
  ctx.fillRect(-50, -138, 9, 12);
  // Tall mustard bobble hat, folded back.
  ctx.fillStyle = '#d39a3a';
  ctx.beginPath();
  ctx.moveTo(-36, -164);
  ctx.quadraticCurveTo(-24, -182, 14, -166);
  ctx.quadraticCurveTo(26, -196, 30, -214);
  ctx.quadraticCurveTo(0, -210, -24, -186);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b07a22';
  ctx.beginPath();
  ctx.moveTo(-38, -162);
  ctx.quadraticCurveTo(-12, -178, 16, -164);
  ctx.lineTo(14, -172);
  ctx.quadraticCurveTo(-12, -186, -36, -170);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e6c8';
  ctx.beginPath();
  ctx.arc(31, -216, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function traceBootShape(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 6);
  ctx.lineTo(x + 30, y - 6);
  ctx.lineTo(x + 30, y + 12);
  ctx.lineTo(x - 10, y + 12);
  ctx.quadraticCurveTo(x - 12, y, x + 8, y - 6);
  ctx.closePath();
}

/** The gull's folded paper bicorne. */
function paintPaperHat(ctx, x, y) {
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.lineTo(x + 16, y);
  ctx.lineTo(x + 4, y - 16);
  ctx.lineTo(x - 4, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,100,70,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 2);
  ctx.lineTo(x, y - 14);
  ctx.lineTo(x + 8, y - 2);
  ctx.stroke();
  ctx.fillStyle = '#c0442e';
  ctx.beginPath();
  ctx.arc(x, y - 6, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * The Admiral. pose 'nest': sitting, glaring, hat on. 'flying': wings beating, a sardine in its
 * beak, off to its far rock. facing +1 looks right.
 */
export function paintAdmiral(ctx, x, y, scale, options = {}) {
  const { pose = 'nest', t = 0, facing = -1 } = options;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  if (pose === 'flying') {
    const flap = Math.sin(t * 13);
    ctx.fillStyle = '#9aa3ad';
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * 0.1);
      ctx.beginPath();
      ctx.moveTo(-6, -26);
      ctx.quadraticCurveTo(-20, -26 - 40 * flap * side, -46, -30 - 34 * flap * side);
      ctx.lineTo(-26, -20);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f4f0e8';
    ctx.beginPath();
    ctx.ellipse(0, -24, 26, 11, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, -32, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0a83a';
    ctx.beginPath();
    ctx.moveTo(29, -34);
    ctx.lineTo(42, -31);
    ctx.lineTo(29, -29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b9c6d0';
    ctx.beginPath();
    ctx.ellipse(44, -26, 11, 3.5, 0.6, 0, Math.PI * 2);
    ctx.fill();
    paintPaperHat(ctx, 21, -39);
    ctx.restore();
    return;
  }
  const bob = Math.sin(t * 2.4) * 1.2;
  ctx.fillStyle = '#2f2a2a';
  ctx.beginPath();
  ctx.moveTo(-30, -20);
  ctx.lineTo(-48, -26);
  ctx.lineTo(-30, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f0e8';
  ctx.beginPath();
  ctx.ellipse(0, -20 + bob * 0.3, 32, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath();
  ctx.ellipse(-6, -25 + bob * 0.3, 26, 11, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f2a2a';
  ctx.beginPath();
  ctx.ellipse(-28, -23, 9, 5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f0e8';
  ctx.beginPath();
  ctx.arc(24, -40 + bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0a83a';
  ctx.beginPath();
  ctx.moveTo(33, -43 + bob);
  ctx.lineTo(50, -39 + bob);
  ctx.lineTo(33, -36 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d0352a';
  ctx.beginPath();
  ctx.arc(44, -38.5 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1416';
  ctx.beginPath();
  ctx.arc(28, -43 + bob, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b1416';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(23, -49 + bob);
  ctx.lineTo(33, -46 + bob);
  ctx.stroke();
  paintPaperHat(ctx, 22, -50 + bob);
  ctx.restore();
}

/** Moggins, curled on the rug, breathing. */
export function paintCat(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const breathe = 1 + Math.sin(t * 1.4) * 0.03;
  ctx.fillStyle = 'rgba(30,12,20,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 40, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d1823e';
  ctx.beginPath();
  ctx.ellipse(0, -14, 34, 16 * breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a85e26';
  ctx.lineWidth = 3;
  for (const sx of [-16, -4, 8]) {
    ctx.beginPath();
    ctx.moveTo(sx, -28);
    ctx.quadraticCurveTo(sx + 4, -16, sx, -4);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d1823e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -8);
  ctx.quadraticCurveTo(44, 2, 20, 2);
  ctx.stroke();
  ctx.fillStyle = '#d1823e';
  ctx.beginPath();
  ctx.arc(-30, -18, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-40, -24);
  ctx.lineTo(-38, -38);
  ctx.lineTo(-30, -28);
  ctx.moveTo(-28, -29);
  ctx.lineTo(-22, -38);
  ctx.lineTo(-20, -24);
  ctx.fill();
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-37, -18);
  ctx.quadraticCurveTo(-34, -15, -31, -18);
  ctx.moveTo(-28, -18);
  ctx.quadraticCurveTo(-25, -15, -22, -18);
  ctx.stroke();
  ctx.restore();
}

/** Bram standing and Lisbet beside him, as they meet on the quay in the ending. */
export function paintQuayFigure(ctx, x, y, scale, kind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(10,5,15,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === 'bram') {
    ctx.fillStyle = '#2b1c16';
    ctx.fillRect(-14, -16, 11, 16);
    ctx.fillRect(4, -16, 11, 16);
    ctx.fillStyle = '#4a3a2e';
    ctx.fillRect(-13, -30, 26, 16);
    const sweater = ctx.createLinearGradient(-24, 0, 24, 0);
    sweater.addColorStop(0, '#3f5677');
    sweater.addColorStop(1, '#1c2638');
    ctx.fillStyle = sweater;
    ctx.beginPath();
    ctx.ellipse(0, -48, 24, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8a084';
    ctx.beginPath();
    ctx.arc(-2, -86, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe9e0';
    ctx.beginPath();
    ctx.moveTo(-14, -86);
    ctx.quadraticCurveTo(-14, -58, 2, -56);
    ctx.quadraticCurveTo(14, -62, 10, -84);
    ctx.quadraticCurveTo(-2, -78, -14, -86);
    ctx.fill();
    ctx.fillStyle = '#d39a3a';
    ctx.beginPath();
    ctx.moveTo(-14, -94);
    ctx.quadraticCurveTo(0, -102, 12, -94);
    ctx.quadraticCurveTo(18, -112, 22, -120);
    ctx.quadraticCurveTo(4, -116, -10, -100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f6e6c8';
    ctx.beginPath();
    ctx.arc(23, -121, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a046';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(4, -88, 3.5, 0, Math.PI * 2);
    ctx.stroke();
    // An arm round his daughter.
    ctx.strokeStyle = '#2c3e57';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -64);
    ctx.quadraticCurveTo(30, -66, 40, -70);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#211b2e';
    ctx.fillRect(-9, -18, 7, 18);
    ctx.fillRect(3, -18, 7, 18);
    const coat = ctx.createLinearGradient(-16, 0, 16, 0);
    coat.addColorStop(0, '#2f6f73');
    coat.addColorStop(1, '#173a40');
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-11, -72);
    ctx.lineTo(11, -72);
    ctx.lineTo(18, -16);
    ctx.lineTo(-18, -16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0442e';
    ctx.fillRect(-11, -74, 22, 7);
    ctx.fillStyle = '#e9b48c';
    ctx.beginPath();
    ctx.arc(-1, -84, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2418';
    ctx.beginPath();
    ctx.arc(1, -87, 10, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.fillRect(2, -88, 9, 18);
    // Her duffel bag from the boat.
    ctx.fillStyle = '#9a8a6a';
    ctx.beginPath();
    ctx.ellipse(22, -12, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
