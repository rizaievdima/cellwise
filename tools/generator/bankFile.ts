/** Bank file text: a JSON array of `{ id, p, s }`, one puzzle per line for readable diffs. */
import type { Difficulty } from '../../src/engine/human/types';
import { puzzleId, type PuzzleEntry } from '../../src/puzzles/format';

export function bankEntries(
  level: Difficulty,
  puzzles: readonly { p: string; s: string }[],
): PuzzleEntry[] {
  return puzzles.map(({ p, s }, index) => ({ id: puzzleId(level, index), p, s }));
}

export function bankFileText(
  level: Difficulty,
  puzzles: readonly { p: string; s: string }[],
): string {
  const lines = bankEntries(level, puzzles).map((entry) => JSON.stringify(entry));
  return `[\n${lines.join(',\n')}\n]\n`;
}
