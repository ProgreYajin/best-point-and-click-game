// Development tool: renders the four staged moments (?shot=1..4, see game/src/shots.js) in
// headless Chromium at 1280 x 720 and writes them to screenshots/ as JPEGs under 256 KiB.
// Usage: node tools/take-screenshots.mjs [outDir]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchBrowser, ROOT, serveGame } from './browser-harness.mjs';

const SHOTS = [
  ['1-harbour-start.jpg', '1'],
  ['2-cottage-dialogue.jpg', '2'],
  ['3-clifftop-gull.jpg', '3'],
  ['4-ending.jpg', '4'],
];
const LIMIT = 256 * 1024;
const outDir = process.argv[2] ?? join(ROOT, 'screenshots');
mkdirSync(outDir, { recursive: true });

const server = await serveGame(8131);
const browser = await launchBrowser();
try {
  for (const [name, shot] of SHOTS) {
    await browser.goto(`http://127.0.0.1:8131/index.html?shot=${shot}`);
    await browser.waitFor('window.__shotReady === true');
    let quality = 90;
    let bytes = await browser.screenshot({ quality });
    while (bytes.length > LIMIT && quality > 40) {
      quality -= 6;
      bytes = await browser.screenshot({ quality });
    }
    writeFileSync(join(outDir, name), bytes);
    console.log(`${name}: ${bytes.length} bytes at quality ${quality}`);
  }
  if (browser.problems.length) console.log('PROBLEMS:\n' + browser.problems.join('\n'));
} finally {
  await browser.close();
  server.close();
}
