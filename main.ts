// Gobble Getaway — a make.fun turkey-run-game-01 entry (Node 22,
// standard library only). The game is this directory's game/ folder, plain
// static files a desktop browser loads offline (game/index.html, style.css
// and main.js plus its src/ modules: Canvas 2D side-scrolling turkey escape
// runner, no library, no network request), and this program hands it in.
// It copies game/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json, the summary the judge reads, with the
// vendored make.fun library.
//
// Play it locally: serve game/ with any static server and open index.html,
// e.g. `cd game && python3 -m http.server 8000`.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly, before copying anything, if the game entrypoint is missing:
// a dossier without a playable game would be worse than no dossier at all.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('error: game/index.html is missing next to main.ts; nothing to hand in');
  process.exit(1);
}

try {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
} catch (err) {
  console.error(`error: could not stage the game into ${out}: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`handed in Gobble Getaway — Turkey Escape to ${out} (dossier.json ${dossier.length} bytes)`);
