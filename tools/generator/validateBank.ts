/// <reference types="node" />
/**
 * Re-check the bank: `npm run validate:bank [-- --count 2000 --dir src/puzzles]`.
 * Exits with code 1 and lists the problems if any puzzle fails.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import type { Difficulty } from '../../src/engine/human/types';
import { DIFFICULTIES } from '../../src/engine/rater';
import { validateBank } from './validation';

const { values } = parseArgs({
  options: {
    count: { type: 'string', default: '2000' },
    dir: { type: 'string', default: 'src/puzzles' },
  },
});

const started = Date.now();
const bank = Object.fromEntries(
  DIFFICULTIES.map((level) => [
    level,
    JSON.parse(readFileSync(join(values.dir, `${level}.json`), 'utf8')) as unknown,
  ]),
) as Record<Difficulty, unknown>;

const errors = validateBank(bank, { count: Number(values.count) });
const seconds = ((Date.now() - started) / 1000).toFixed(0);
if (errors.length > 0) {
  for (const line of errors.slice(0, 50)) console.error(line);
  if (errors.length > 50) console.error(`… and ${errors.length - 50} more`);
  console.error(`Bank invalid: ${errors.length} problems (${seconds}s)`);
  process.exit(1);
}
const total = DIFFICULTIES.reduce((n, level) => n + (bank[level] as unknown[]).length, 0);
console.log(
  `Bank valid: ${total} puzzles, unique, rated at their level, no duplicates (${seconds}s)`,
);
