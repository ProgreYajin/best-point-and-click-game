// The brass three-wheel lock on Bram's oil cabinet, shown close up. Click the arrows (or type
// digits, use the arrow keys) and press TRY. The answer is never written on the lock itself:
// it is Marta's number, painted over the lighthouse door.
import { FONT_SERIF } from './config.js';
import { paintShadowedText, traceRoundedRect } from './art/paint-kit.js';

const PANEL = { x: 400, y: 120, w: 480, h: 330 };
const WHEEL_X = [520, 640, 760];
const WHEEL_Y = 290;
const SOLUTION = [1, 4, 2];

export function createCodeLock({ onSolved, onSound }) {
  const lock = { open: false, digits: [0, 0, 0], focus: 0, shake: 0, message: '', hover: null };

  function regions() {
    const list = [];
    WHEEL_X.forEach((x, i) => {
      list.push({ id: `up${i}`, x: x - 40, y: WHEEL_Y - 112, w: 80, h: 40 });
      list.push({ id: `down${i}`, x: x - 40, y: WHEEL_Y + 72, w: 80, h: 40 });
      list.push({ id: `wheel${i}`, x: x - 44, y: WHEEL_Y - 66, w: 88, h: 132 });
    });
    list.push({ id: 'try', x: 570, y: 400, w: 140, h: 40 });
    list.push({ id: 'close', x: PANEL.x + PANEL.w - 46, y: PANEL.y + 10, w: 36, h: 36 });
    return list;
  }

  function hit(x, y) {
    return regions().find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) ?? null;
  }

  function turn(i, delta) {
    lock.digits[i] = (lock.digits[i] + delta + 10) % 10;
    lock.focus = i;
    lock.message = '';
    onSound('tick');
  }

  function tryCode() {
    if (lock.digits.every((d, i) => d === SOLUTION[i])) {
      lock.open = false;
      onSound('unlock');
      onSolved();
    } else {
      lock.shake = 0.35;
      lock.message = 'Clunk. Not that.';
      onSound('clunk');
    }
  }

  return {
    get isOpen() {
      return lock.open;
    },
    show() {
      lock.open = true;
      lock.message = '';
    },
    hide() {
      lock.open = false;
    },
    setDigits(digits) {
      lock.digits = [...digits];
    },
    pointerMove(x, y) {
      const region = hit(x, y);
      lock.hover = region ? region.id : null;
      return region ? 'ui' : 'ui';
    },
    pointerDown(x, y) {
      const region = hit(x, y);
      if (!region) {
        if (x < PANEL.x || x > PANEL.x + PANEL.w || y < PANEL.y || y > PANEL.y + PANEL.h) lock.open = false;
        return;
      }
      if (region.id === 'close') lock.open = false;
      else if (region.id === 'try') tryCode();
      else if (region.id.startsWith('up')) turn(Number(region.id.slice(2)), 1);
      else if (region.id.startsWith('down')) turn(Number(region.id.slice(4)), -1);
      else if (region.id.startsWith('wheel')) turn(Number(region.id.slice(5)), 1);
    },
    key(key) {
      if (/^[0-9]$/.test(key)) {
        lock.digits[lock.focus] = Number(key);
        lock.focus = Math.min(2, lock.focus + 1);
        lock.message = '';
        onSound('tick');
      } else if (key === 'ArrowLeft') lock.focus = Math.max(0, lock.focus - 1);
      else if (key === 'ArrowRight') lock.focus = Math.min(2, lock.focus + 1);
      else if (key === 'ArrowUp') turn(lock.focus, 1);
      else if (key === 'ArrowDown') turn(lock.focus, -1);
      else if (key === 'Enter' || key === ' ') tryCode();
      else if (key === 'Escape') lock.open = false;
    },
    update(dt) {
      lock.shake = Math.max(0, lock.shake - dt);
    },
    paint(ctx) {
      if (!lock.open) return;
      ctx.save();
      ctx.fillStyle = 'rgba(15,8,14,0.6)';
      ctx.fillRect(0, 0, 1280, 600);
      const shakeX = lock.shake > 0 ? Math.sin(lock.shake * 60) * 8 * lock.shake : 0;
      ctx.translate(shakeX, 0);
      const brass = ctx.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
      brass.addColorStop(0, '#e8c06a');
      brass.addColorStop(0.5, '#b8862e');
      brass.addColorStop(1, '#7a5418');
      ctx.fillStyle = brass;
      traceRoundedRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 22);
      ctx.fill();
      ctx.strokeStyle = '#4a3010';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.font = `bold 20px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4a3010';
      ctx.fillText('LAMP OIL', 640, PANEL.y + 40);
      WHEEL_X.forEach((x, i) => {
        const focused = lock.focus === i;
        ctx.fillStyle = '#2a1a10';
        traceRoundedRect(ctx, x - 44, WHEEL_Y - 66, 88, 132, 14);
        ctx.fill();
        const drum = ctx.createLinearGradient(0, WHEEL_Y - 60, 0, WHEEL_Y + 60);
        drum.addColorStop(0, '#5a4a3a');
        drum.addColorStop(0.5, '#f6e6c8');
        drum.addColorStop(1, '#5a4a3a');
        ctx.fillStyle = drum;
        traceRoundedRect(ctx, x - 36, WHEEL_Y - 58, 72, 116, 10);
        ctx.fill();
        ctx.fillStyle = 'rgba(60,40,20,0.45)';
        ctx.font = `bold 26px ${FONT_SERIF}`;
        ctx.fillText(String((lock.digits[i] + 9) % 10), x, WHEEL_Y - 32);
        ctx.fillText(String((lock.digits[i] + 1) % 10), x, WHEEL_Y + 52);
        ctx.fillStyle = '#2a1a10';
        ctx.font = `bold 46px ${FONT_SERIF}`;
        ctx.fillText(String(lock.digits[i]), x, WHEEL_Y + 16);
        if (focused) {
          ctx.strokeStyle = '#fff2c0';
          ctx.lineWidth = 3;
          traceRoundedRect(ctx, x - 46, WHEEL_Y - 68, 92, 136, 15);
          ctx.stroke();
        }
        for (const [dir, y] of [[-1, WHEEL_Y - 92], [1, WHEEL_Y + 92]]) {
          const id = dir < 0 ? `up${i}` : `down${i}`;
          ctx.fillStyle = lock.hover === id ? '#fff2c0' : '#4a3010';
          ctx.beginPath();
          ctx.moveTo(x - 18, y - dir * 8);
          ctx.lineTo(x + 18, y - dir * 8);
          ctx.lineTo(x, y + dir * 12);
          ctx.closePath();
          ctx.fill();
        }
      });
      ctx.fillStyle = lock.hover === 'try' ? '#7c2b1f' : '#4a3010';
      traceRoundedRect(ctx, 570, 400, 140, 40, 10);
      ctx.fill();
      ctx.fillStyle = '#f6e6c8';
      ctx.font = `bold 20px ${FONT_SERIF}`;
      ctx.fillText('TRY', 640, 427);
      ctx.fillStyle = lock.hover === 'close' ? '#7c2b1f' : '#4a3010';
      ctx.font = `bold 26px ${FONT_SERIF}`;
      ctx.fillText('✕', PANEL.x + PANEL.w - 28, PANEL.y + 38);
      if (lock.message) {
        ctx.font = `italic 18px ${FONT_SERIF}`;
        paintShadowedText(ctx, lock.message, 640, PANEL.y + PANEL.h + 34, '#ffd889');
      }
      ctx.font = `14px ${FONT_SERIF}`;
      paintShadowedText(ctx, 'Click the arrows or type digits · Enter tries · Esc closes', 640, PANEL.y - 14, '#f6e6c8');
      ctx.textAlign = 'left';
      ctx.restore();
    },
  };
}
