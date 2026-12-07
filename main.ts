// Hands in Saltmoss Light (Node 22+, standard library only).
// The game is game/: static files a desktop browser opens offline (index.html, style.css and the ES
// modules under game/src). This program copies game/ and screenshots/ into the output directory
// (/output in the grader, $MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json, the summary the
// judge reads, with the kit's unchanged vendor/makefun-game.ts.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ENTRY_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The scorer's caps: 160 KiB of source text, 4 screenshots of at most 256 KiB, game/ within 993 entries and 48 MiB. */
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(ENTRY_DIR, name);
  const to = join(OUTPUT_DIR, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

/** A plain list of what the screenshots folder holds, printed when the dossier is refused. */
function describeScreenshots(): string {
  const dir = join(OUTPUT_DIR, 'screenshots');
  if (!existsSync(dir)) return 'screenshots/ is missing';
  return readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .map((name) => `${name} (${lstatSync(join(dir, name)).size} bytes)`)
    .join(', ');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), buildDossier(OUTPUT_DIR, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(`main.ts: screenshots handed in: ${describeScreenshots()}`);
  process.exitCode = 1;
}
