// Development tool: plays Saltmoss Light from the title to the ending in headless Chromium with
// real mouse clicks and key presses (DevTools Input events on the canvas), taking the harder
// branch: Tamsin lies to Bram about the letter and has to confess later. Fails loudly on any
// stuck step, console error, exception or network request.
// Usage: node tools/playtest.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchBrowser, ROOT, serveGame } from './browser-harness.mjs';

const server = await serveGame(8132);
const browser = await launchBrowser();
const log = (text) => console.log(`  ${text}`);
const S = 'window.__saltmoss.session';

async function state() {
  return browser.evaluate(`(() => { const s = ${S}; const f = s.frame(0); return {
    mode: s.mode, scene: s.scene.id, walking: s.player.walking, busy: s.runner.busy, blocking: s.runner.blocking,
    choices: s.runner.choices ? s.runner.choices.map((c) => c.text) : null, fade: f.changingScene, lock: s.codeLock.isOpen,
    inventory: [...s.story.inventory], flags: { ...s.story.state.flags }, line: s.runner.line ? s.runner.line.text : null,
    objective: f.objective, hint: f.hintText }; })()`);
}

async function pageXY(x, y) {
  return browser.evaluate(`window.__saltmoss.toPage(${x}, ${y})`);
}

async function waitIdle({ skipLines = true } = {}) {
  for (let i = 0; i < 400; i += 1) {
    const s = await state();
    if (s.mode !== 'play' || s.lock) return s;
    if (s.walking || s.fade) await browser.sleep(60);
    else if (s.choices) return s;
    else if (s.busy) {
      if (skipLines) await browser.key(' ');
      await browser.sleep(40);
    } else return s;
  }
  throw new Error('never became idle');
}

async function clickHotspot(id, button = 'left') {
  const c = await browser.evaluate(`${S}.hotspotCentre(${JSON.stringify(id)})`);
  if (!c) throw new Error(`hotspot ${id} not visible in ${(await state()).scene}`);
  const p = await pageXY(c.x, c.y);
  await browser.click(p.x, p.y, button);
  await browser.sleep(30);
  return waitIdle();
}

async function clickSlot(itemId, button = 'left') {
  const index = await browser.evaluate(`${S}.story.inventory.indexOf(${JSON.stringify(itemId)})`);
  if (index < 0) throw new Error(`no ${itemId} in satchel`);
  const p = await pageXY(22 + index * 86 + 39, 614 + 39);
  await browser.click(p.x, p.y, button);
  await browser.sleep(30);
}

async function useItemOn(itemId, hotspotId) {
  await clickSlot(itemId);
  return clickHotspot(hotspotId);
}

async function choose(textPart) {
  const s = await waitIdle();
  if (!s.choices) throw new Error(`expected choices for "${textPart}", line: ${s.line}`);
  const index = s.choices.findIndex((c) => c.includes(textPart));
  if (index < 0) throw new Error(`no choice "${textPart}" in ${JSON.stringify(s.choices)}`);
  const p = await pageXY(640, 14 + 12 + index * 38 + 17);
  await browser.click(p.x, p.y);
  await browser.sleep(30);
  return waitIdle();
}

function expect(condition, message) {
  if (!condition) throw new Error(`FAILED: ${message}`);
  log(`ok  ${message}`);
}

async function travel(...exits) {
  for (const exit of exits) await clickHotspot(exit);
  return state();
}

try {
  await browser.goto('http://127.0.0.1:8132/index.html?test=1');
  await browser.waitFor('window.__saltmoss !== undefined');
  let s = await state();
  expect(s.mode === 'title', 'title screen shows first');
  const centre = await pageXY(640, 400);
  await browser.click(centre.x, centre.y);
  s = await waitIdle();
  expect(s.mode === 'play' && s.scene === 'harbour', 'click starts the game in the harbour');
  expect(s.inventory.join() === 'letter,twine', 'satchel starts with the letter and the twine');

  // Hover feedback: the cursor and label change over a hotspot.
  const barrel = await browser.evaluate(`${S}.hotspotCentre('barrel')`);
  const bp = await pageXY(barrel.x, barrel.y);
  await browser.move(bp.x, bp.y);
  await browser.sleep(50);
  const hover = await browser.evaluate(`(() => { const h = ${S}.frame(0).hover; return { cursor: h.cursor, label: h.label }; })()`);
  expect(hover.cursor === 'take' && hover.label === 'Take Sardine barrel', `hover over the barrel says "${hover.label}" with a ${hover.cursor} cursor`);

  await browser.key('h');
  s = await state();
  expect(s.hint.length > 10, `H gives a hint: "${s.hint}"`);

  await clickHotspot('noticeboard');
  expect((await state()).flags.readNotice, 'read the noticeboard');
  await clickHotspot('postbox', 'right');
  await clickHotspot('barrel');
  expect((await state()).inventory.includes('sardine'), 'took a sardine from the barrel');

  s = await travel('laneExit');
  expect(s.scene === 'cottage', 'walked down the lane to the cottage');
  await clickHotspot('bram');
  s = await choose('No. Nothing today.');
  expect(s.flags.liedAboutLetter, 'lied to Bram about the letter');
  s = await choose('Why is the lighthouse dark?');
  expect(s.flags.knowsGull, 'Bram explains the gull took his spectacles');
  await choose('What does the lamp need?');
  await choose("What's the code");
  await choose('Who was Marta?');
  s = await choose('Goodbye.');
  expect(!s.busy, 'conversation ends on goodbye');

  const bramSpot = await browser.evaluate(`${S}.hotspotCentre('bram')`);
  const bramXY = await pageXY(bramSpot.x, bramSpot.y);
  await browser.click(bramXY.x, bramXY.y);
  await browser.waitFor(`${S}.runner.line !== null`);
  s = await state();
  expect(s.line.includes('Still no post'), `Bram remembers the lie: "${s.line}"`);
  await choose('Goodbye.');

  await clickHotspot('matchTin');
  await useItemOn('dampMatches', 'hearth');
  expect((await state()).inventory.includes('matches'), 'dried the damp matches at the hearth');
  await clickHotspot('logbook');
  await clickHotspot('portrait', 'right');
  await clickHotspot('cat');

  s = await travel('cottageDoor', 'cliffExit');
  expect(s.scene === 'cliff', 'climbed the cliff path');
  await clickHotspot('nest');
  expect(!(await state()).inventory.includes('spectacles'), 'the Admiral will not let me take the nest');
  await useItemOn('sardine', 'admiral');
  expect((await state()).flags.fedGull, 'bribed the Admiral with the sardine');
  await browser.sleep(400);
  await clickHotspot('nest');
  expect((await state()).inventory.includes('spectacles'), 'took the spectacles from the empty nest');
  await clickHotspot('lintel');
  await clickHotspot('lighthouseDoor');
  expect(!(await state()).flags.doorUnlocked, 'the lighthouse door is locked without the key');

  s = await travel('pathDown', 'laneExit');
  expect(s.scene === 'cottage', 'back at the cottage');
  s = await clickHotspot('cabinet');
  expect(s.lock, 'the cabinet shows its three-wheel lock');
  for (const k of ['7', '7', '7', 'Enter']) await browser.key(k);
  expect(!(await state()).flags.cabinetOpen, 'a wrong code does not open it');
  for (const k of ['ArrowLeft', 'ArrowLeft', '1', '4', '2', 'Enter']) await browser.key(k);
  s = await waitIdle();
  expect(s.flags.cabinetOpen && s.flags.cabinetOpenedUnasked === undefined, "142 (Marta's number) opens the cabinet");
  await clickHotspot('cabinet');
  expect((await state()).inventory.includes('oilcan'), 'took the lamp oil');
  await clickSlot('twine');
  await clickSlot('oilcan');
  s = await waitIdle();
  expect(s.inventory.includes('wick') && !s.inventory.includes('twine'), 'soaked the twine in oil to make a wick');

  await useItemOn('spectacles', 'bram');
  s = await state();
  expect(s.flags.bramHasSpectacles, 'gave Bram his spectacles');
  await useItemOn('letter', 'bram');
  s = await state();
  expect(s.flags.confessedLie && s.flags.letterRead && s.inventory.includes('key'), 'confessed, Bram read the letter and handed over the key');

  s = await travel('cottageDoor', 'cliffExit');
  await useItemOn('key', 'lighthouseDoor');
  s = await waitIdle();
  expect(s.scene === 'lamproom', 'unlocked the door and climbed to the lamp room');
  await clickHotspot('lightingCard');
  await useItemOn('oilcan', 'burner');
  expect(!(await state()).flags.oilPoured, 'oil before the wick is refused, as the card says');
  await useItemOn('wick', 'burner');
  await useItemOn('oilcan', 'burner');
  await clickHotspot('clockwork');
  expect(!(await state()).flags.clockWound, 'the clockwork waits for a flame');
  await useItemOn('matches', 'burner');
  expect((await state()).flags.lampLit, 'lit the lamp');
  await clickHotspot('clockwork');
  await browser.waitFor(`${S}.mode === 'ending'`, 8000);
  expect(true, 'the ending screen shows');
  await browser.sleep(300);
  mkdirSync(join(ROOT, '.shots-draft'), { recursive: true });
  writeFileSync(join(ROOT, '.shots-draft', 'playtest-ending.jpg'), await browser.screenshot());
  const stats = await browser.evaluate(`${S}.story.stats`);
  log(`stats: ${JSON.stringify(stats)}`);
  if (browser.problems.length) throw new Error(`browser problems:\n${browser.problems.join('\n')}`);
  console.log('PLAYTEST PASSED: completable end to end, no console errors, no network requests');
} catch (err) {
  console.log(String(err.stack ?? err));
  console.log('state:', JSON.stringify(await state().catch(() => null)));
  if (browser.problems.length) console.log(browser.problems.join('\n'));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
