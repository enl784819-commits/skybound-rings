// Skybound Rings — entry program for the make.fun flight game bounty.
// Runs on Node 22 with only the standard library plus the vendored
// make.fun dossier builder. It stages the static game and its
// screenshots into the output folder, then writes dossier.json so
// the grader can inspect exactly what was submitted.
//
// Local run:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the flight bounty gate: four screenshots at most,
// each no larger than 256 KiB, and a bounded static game tree.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageFolder(name: string): void {
  const from = join(rootDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
stageFolder('game');
stageFolder('screenshots');

const dossier = buildDossier(outputDir, gateCaps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const shotNames = readdirSync(join(outputDir, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
console.log(
  `skybound-rings ready: dossier ${dossier.length} bytes, ` +
    `${shotNames.length} screenshots (${shotNames.join(', ')})`,
);
