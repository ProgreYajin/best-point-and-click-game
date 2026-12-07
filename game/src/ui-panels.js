// The parts of the screen that are not the painted scene: the inventory strip with its items, the
// objective line and hint button, the dialogue box with its speaker plate and tail, the numbered
// reply choices, the hover label beside the cursor, and the scene name plaque. Layout helpers
// here are also what the click handling uses, so what you see is exactly what you can click.
import {
  FONT_SANS, FONT_SERIF, INVENTORY_SLOTS, SLOT_GAP, SLOT_LEFT, SLOT_SIZE, SLOT_TOP, SPEAKER_STYLE, STAGE_HEIGHT,
} from './config.js';
import { paintItemIcon } from './art/item-icons.js';
import { itemName } from './items.js';
import { paintShadowedText, traceRoundedRect, wrapText } from './art/paint-kit.js';

export const DIALOGUE_BOX = { x: 200, y: 14, w: 880 };
export const CHOICE_ROW = 38;
export const HINT_BUTTON = { x: 1236, y: 638, r: 17 };
export const SOUND_BUTTON = { x: 1236, y: 686, r: 15 };

export function slotRect(index) {
  return { x: SLOT_LEFT + index * (SLOT_SIZE + SLOT_GAP), y: SLOT_TOP, w: SLOT_SIZE, h: SLOT_SIZE };
}

export function slotAt(x, y) {
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function choiceRect(index) {
  return { x: DIALOGUE_BOX.x + 12, y: DIALOGUE_BOX.y + 12 + index * CHOICE_ROW, w: DIALOGUE_BOX.w - 24, h: CHOICE_ROW - 4 };
}

export function choiceAt(options, x, y) {
  if (!options) return -1;
  for (let i = 0; i < options.length; i += 1) {
    const r = choiceRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function inCircle(button, x, y) {
  return Math.hypot(x - button.x, y - button.y) <= button.r + 4;
}

function paintWoodPanel(ctx) {
  const wood = ctx.createLinearGradient(0, STAGE_HEIGHT, 0, 720);
  wood.addColorStop(0, '#4a2c1e');
  wood.addColorStop(1, '#2a1812');
  ctx.fillStyle = wood;
  ctx.fillRect(0, STAGE_HEIGHT, 1280, 120);
  ctx.fillStyle = '#c9a046';
  ctx.fillRect(0, STAGE_HEIGHT, 1280, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, STAGE_HEIGHT + 3, 1280, 4);
  ctx.strokeStyle = 'rgba(255,200,150,0.06)';
  ctx.lineWidth = 2;
  for (let y = STAGE_HEIGHT + 16; y < 720; y += 13) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(400, y + 4, 800, y - 4, 1280, y + 2);
    ctx.stroke();
  }
}

/** The satchel strip: eight slots, items painted in them, the selected one lit. */
export function paintInventoryStrip(ctx, story, hoverSlot, t) {
  paintWoodPanel(ctx);
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const r = slotRect(i);
    const id = story.inventory[i];
    const selected = id && story.selectedItem === id;
    ctx.fillStyle = selected ? '#7c4a22' : 'rgba(20,10,8,0.55)';
    traceRoundedRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd889' : hoverSlot === i && id ? '#e8c06a' : 'rgba(201,160,70,0.45)';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (id) {
      const lift = selected ? Math.sin(t * 5) * 2 : 0;
      paintItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 - 4 + lift, 56);
      ctx.font = `11px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(246,230,200,0.75)';
      ctx.fillText(String(i + 1), r.x + 9, r.y + 14);
      ctx.textAlign = 'left';
    }
  }
}

/** Objective, controls reminder, hint and sound buttons, at the right of the strip. */
export function paintObjectivePanel(ctx, objective, hintText, muted, hoverButton) {
  const left = 726;
  ctx.font = `bold 13px ${FONT_SANS}`;
  ctx.fillStyle = '#c9a046';
  ctx.fillText(hintText ? 'HINT' : 'NEXT', left, 628);
  ctx.font = `17px ${FONT_SERIF}`;
  const lines = wrapText(ctx, hintText || objective, 470).slice(0, 2);
  lines.forEach((line, i) => paintShadowedText(ctx, line, left, 650 + i * 21, hintText ? '#ffd889' : '#f6e6c8', 'rgba(0,0,0,0.6)', 3));
  ctx.font = `12px ${FONT_SANS}`;
  ctx.fillStyle = 'rgba(246,230,200,0.55)';
  ctx.fillText('Left-click: walk / use   Right-click: look   Tab: show hotspots   H: hint', left, 708);
  // Hint button.
  ctx.fillStyle = hoverButton === 'hint' ? '#d39a3a' : '#7c4a22';
  ctx.beginPath();
  ctx.arc(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd889';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff2d8';
  ctx.font = `bold 18px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText('?', HINT_BUTTON.x, HINT_BUTTON.y + 6);
  // Sound button: a little bell, crossed out when muted.
  ctx.fillStyle = hoverButton === 'sound' ? '#d39a3a' : '#7c4a22';
  ctx.beginPath();
  ctx.arc(SOUND_BUTTON.x, SOUND_BUTTON.y, SOUND_BUTTON.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff2d8';
  ctx.beginPath();
  ctx.moveTo(SOUND_BUTTON.x - 7, SOUND_BUTTON.y + 4);
  ctx.quadraticCurveTo(SOUND_BUTTON.x - 6, SOUND_BUTTON.y - 9, SOUND_BUTTON.x, SOUND_BUTTON.y - 9);
  ctx.quadraticCurveTo(SOUND_BUTTON.x + 6, SOUND_BUTTON.y - 9, SOUND_BUTTON.x + 7, SOUND_BUTTON.y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(SOUND_BUTTON.x - 2, SOUND_BUTTON.y + 4, 4, 3);
  if (muted) {
    ctx.strokeStyle = '#ff7a5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SOUND_BUTTON.x - 10, SOUND_BUTTON.y + 10);
    ctx.lineTo(SOUND_BUTTON.x + 10, SOUND_BUTTON.y - 10);
    ctx.stroke();
  }
  ctx.textAlign = 'left';
}

/** The dialogue box: a speaker plate, the line typed so far, and a tail pointing at whoever speaks. */
export function paintDialogueBox(ctx, line, anchor) {
  const style = SPEAKER_STYLE[line.who] ?? SPEAKER_STYLE.narrator;
  const narrator = line.who === 'narrator';
  ctx.font = `${narrator ? 'italic ' : ''}21px ${FONT_SERIF}`;
  const lines = wrapText(ctx, line.text, DIALOGUE_BOX.w - 56);
  const h = 34 + lines.length * 28;
  const { x, y, w } = DIALOGUE_BOX;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = 'rgba(28,19,32,0.9)';
  traceRoundedRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = narrator ? 'rgba(246,230,200,0.4)' : style.plate;
  ctx.lineWidth = 3;
  traceRoundedRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  if (anchor && !narrator) {
    const tx = Math.max(x + 40, Math.min(x + w - 40, anchor.x));
    ctx.fillStyle = 'rgba(28,19,32,0.9)';
    ctx.beginPath();
    ctx.moveTo(tx - 12, y + h - 1);
    ctx.lineTo(tx + 12, y + h - 1);
    ctx.lineTo(tx + (anchor.x - tx) * 0.3, Math.min(anchor.y - 10, y + h + 26));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = style.plate;
    ctx.stroke();
  }
  if (style.name) {
    ctx.font = `bold 15px ${FONT_SANS}`;
    const pw = ctx.measureText(style.name).width + 24;
    ctx.fillStyle = style.plate;
    traceRoundedRect(ctx, x + 22, y - 12, pw, 26, 8);
    ctx.fill();
    ctx.fillStyle = style.text;
    ctx.fillText(style.name, x + 34, y + 6);
  }
  ctx.font = `${narrator ? 'italic ' : ''}21px ${FONT_SERIF}`;
  let remaining = line.shown;
  lines.forEach((text, i) => {
    const part = text.slice(0, Math.max(0, remaining));
    remaining -= text.length + 1;
    ctx.fillStyle = narrator ? '#ead3a8' : '#fff3df';
    ctx.fillText(part, x + 28, y + 40 + i * 28);
  });
  if (line.shown >= line.text.length) {
    ctx.fillStyle = 'rgba(255,216,137,0.8)';
    ctx.beginPath();
    ctx.moveTo(x + w - 30, y + h - 18);
    ctx.lineTo(x + w - 18, y + h - 18);
    ctx.lineTo(x + w - 24, y + h - 11);
    ctx.closePath();
    ctx.fill();
  }
}

/** Numbered replies Tamsin can give. */
export function paintChoices(ctx, options, hoverIndex) {
  const { x, y, w } = DIALOGUE_BOX;
  const h = 24 + options.length * CHOICE_ROW;
  ctx.fillStyle = 'rgba(28,19,32,0.92)';
  traceRoundedRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = SPEAKER_STYLE.tamsin.plate;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = `20px ${FONT_SERIF}`;
  options.forEach((option, i) => {
    const r = choiceRect(i);
    if (i === hoverIndex) {
      ctx.fillStyle = 'rgba(181,69,44,0.55)';
      traceRoundedRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd889';
    ctx.fillText(`${i + 1}.`, r.x + 14, r.y + 24);
    ctx.fillStyle = i === hoverIndex ? '#fff8ea' : '#f6e6c8';
    ctx.fillText(option.text, r.x + 44, r.y + 24);
  });
}

/**
 * The verb and name beside the cursor, e.g. "Take Sardine barrel" or "Give Letter to Bram".
 * In the scene it sits below and right of the cursor, so the thing pointed at stays visible;
 * over the satchel it sits above the slot.
 */
export function paintHoverLabel(ctx, text, x, y, above = false) {
  ctx.font = `bold 17px ${FONT_SANS}`;
  const w = ctx.measureText(text).width + 22;
  const lx = above ? Math.max(6, Math.min(1274 - w, x - w / 2)) : Math.max(6, Math.min(1274 - w, x + 16));
  let ly = above ? y - 50 : y + 22;
  if (!above && ly + 30 > STAGE_HEIGHT) ly = y - 52;
  ly = Math.max(8, ly);
  ctx.fillStyle = 'rgba(28,19,32,0.82)';
  traceRoundedRect(ctx, lx, ly, w, 28, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,137,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fff3df';
  ctx.fillText(text, lx + 11, ly + 20);
}

/** Label tags for every hotspot at once (Tab). */
export function paintHotspotTag(ctx, text, x, y) {
  ctx.font = `bold 13px ${FONT_SANS}`;
  const w = ctx.measureText(text).width + 14;
  const lx = Math.max(4, Math.min(1276 - w, x - w / 2));
  ctx.fillStyle = 'rgba(28,19,32,0.78)';
  traceRoundedRect(ctx, lx, y - 26, w, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd889';
  ctx.fillText(text, lx + 7, y - 12);
}

/** The game's name and the current place, on a small plaque in the corner. */
export function paintPlacePlaque(ctx, sceneTitle) {
  ctx.fillStyle = 'rgba(28,19,32,0.72)';
  traceRoundedRect(ctx, 12, 12, 176, 50, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,160,70,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = `bold 17px ${FONT_SERIF}`;
  ctx.fillStyle = '#ffd889';
  ctx.fillText('Saltmoss Light', 24, 34);
  ctx.font = `italic 13px ${FONT_SERIF}`;
  ctx.fillStyle = '#ead3a8';
  ctx.fillText(sceneTitle, 24, 53);
}

export function itemLabel(id) {
  return itemName(id);
}
