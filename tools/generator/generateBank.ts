/// <reference types="node" />
/**
 * Rebuild the puzzle bank: `npm run generate [-- --count 2000 --seed 2026 --out src/puzzles]`.
 * Writes `<out>/<level>.json` for each level: an array of `{ id, p, s }`, one puzzle per line.
 * The same seed gives the same bank, so ids stay stable as long as seed and code do.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { DIFFICULTIES } from '../../src/engine/rater';
import { buildBank } from './bank';
import { bankFileText } from './bankFile';

const { values } = parseArgs({
  options: {
    count: { type: 'string', default: '2000' },
    seed: { type: 'string', default: '2026' },
    out: { type: 'string', default: 'src/puzzles' },
  },
});
const count = Number(values.count);
const seed = Number(values.seed);
if (!Number.isInteger(count) || count <= 0 || !Number.isInteger(seed)) {
  throw new Error('--count must be a positive integer and --seed an integer');
}

const started = Date.now();
const seconds = () => ((Date.now() - started) / 1000).toFixed(0);
const step = Math.max(1, Math.floor(count / 4));
const bank = buildBank({
  count,
  seed,
  onProgress: (level, found, tried) => {
    if (found % step === 0)
      console.log(`${level}: ${found}/${count} (${tried} tried, ${seconds()}s)`);
  },
});

mkdirSync(values.out, { recursive: true });
for (const level of DIFFICULTIES) {
  const { puzzles, tried, duplicates } = bank[level];
  const file = join(values.out, `${level}.json`);
  const text = bankFileText(level, puzzles);
  writeFileSync(file, text);
  const clues = puzzles.map((x) => x.clues);
  const avg = (clues.reduce((a, b) => a + b, 0) / clues.length).toFixed(1);
  const kb = (Buffer.byteLength(text) / 1024).toFixed(0);
  console.log(
    `${file}: ${puzzles.length} puzzles, ${kb} KB, clues ${Math.min(...clues)}–${Math.max(...clues)} (avg ${avg}), ` +
      `${tried} tried, ${duplicates} duplicates`,
  );
}
console.log(`Done in ${seconds()}s`);
