// Module 7: The Orbital Greenhouse — hand-in program for the make.fun
// escape-room bounty. Copies game/ and screenshots/ from this repository
// into the output directory and writes dossier.json with the kit's own
// buildDossier, so the dossier matches the gate's rebuild byte for byte.
// Deterministic: sorted traversal, no timestamps, no randomness.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(repoRoot, part), join(outDir, part), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Module 7 handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) -> ${outDir}`);
