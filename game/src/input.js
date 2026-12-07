// Mouse and keyboard, turned into virtual-screen coordinates (1280 x 720, whatever the window
// size) and handed to the session. Right-click never opens the browser menu; Tab and Space never
// scroll or move focus away from the game.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

const SWALLOWED_KEYS = new Set(['Tab', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export function toVirtual(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

export function listenForInput(canvas, session) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toVirtual(canvas, event.clientX, event.clientY);
    session.pointerMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const p = toVirtual(canvas, event.clientX, event.clientY);
    session.pointerMove(p.x, p.y);
    session.pointerDown(p.x, p.y, event.button === 2 ? 2 : 0, event.timeStamp / 1000);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointerleave', () => {
    session.frame(0).pointer.inside = false;
  });
  window.addEventListener('keydown', (event) => {
    if (SWALLOWED_KEYS.has(event.key)) event.preventDefault();
    if (event.repeat && event.key === 'Tab') return;
    session.keyDown(event.key);
  });
  window.addEventListener('keyup', (event) => session.keyUp(event.key));
  window.addEventListener('blur', () => session.keyUp('Tab'));
}
