// Boots Saltmoss Light: builds the session, the renderer, the sound and the input, then runs one
// loop (update, then paint) on every animation frame.
//   ?shot=1..4  stages a screenshot moment instead of the loop (see shots.js) and sets
//               window.__shotReady once the frame is painted.
//   ?test=1     exposes window.__saltmoss so a scripted play-test can find hotspots to click.
import { createGameSession } from './game-session.js';
import { listenForInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { createRenderer } from './render.js';

const MAX_FRAME_SECONDS = 0.05;

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const session = createGameSession({ audio });
const renderer = createRenderer(canvas);

function announceObjective() {
  const text = session.mode === 'ending' ? 'The light is lit. You win.' : session.frame(0).objective;
  if (status.textContent !== text) status.textContent = text;
}

function runShot(name) {
  const t = stageShot(name, session);
  let painted = 0;
  function paint() {
    renderer.draw(session.frame(t));
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  listenForInput(canvas, session);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(MAX_FRAME_SECONDS, Math.max(0, (now - last) / 1000));
    last = now;
    session.update(dt);
    renderer.draw(session.frame(session.story.clock()));
    announceObjective();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (params.get('test') === '1') {
    window.__saltmoss = {
      session,
      /** Page coordinates of a virtual-screen point, for synthetic clicks. */
      toPage(x, y) {
        const rect = canvas.getBoundingClientRect();
        return { x: rect.left + (x / 1280) * rect.width, y: rect.top + (y / 720) * rect.height };
      },
    };
  }
}

const shot = params.get('shot');
if (shot) runShot(shot);
else runGame();
