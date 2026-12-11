/**
 * Puzzle bank loader. Each level's JSON is required on first use, so app start does not
 * parse all four files. Built by `npm run generate` (tools/generator).
 */
import type { Difficulty } from '../engine/human/types';
import { levelOfId, type PuzzleEntry } from './format';

export { levelOfId, puzzleId, type PuzzleEntry } from './format';

const loaded: Partial<Record<Difficulty, readonly PuzzleEntry[]>> = {};

function load(level: Difficulty): readonly PuzzleEntry[] {
  switch (level) {
    case 'easy':
      return require('./easy.json');
    case 'medium':
      return require('./medium.json');
    case 'hard':
      return require('./hard.json');
    case 'expert':
      return require('./expert.json');
  }
}

/** Every puzzle of a level, in bank order. */
export function getPuzzles(level: Difficulty): readonly PuzzleEntry[] {
  return (loaded[level] ??= load(level));
}

/** The puzzle with this id, or `undefined` if the bank has none. */
export function findPuzzle(id: string): PuzzleEntry | undefined {
  const level = levelOfId(id);
  if (!level) return undefined;
  const entry = getPuzzles(level)[Number(id.slice(level.length + 1)) - 1];
  return entry?.id === id ? entry : undefined;
}

/**
 * A random puzzle of the level whose id is not in `played`. Once every puzzle of the level
 * has been played, any of them.
 */
export function pickPuzzle(
  level: Difficulty,
  played: ReadonlySet<string>,
  random: () => number = Math.random,
): PuzzleEntry {
  const all = getPuzzles(level);
  const fresh = all.filter((entry) => !played.has(entry.id));
  const pool = fresh.length > 0 ? fresh : all;
  return pool[Math.floor(random() * pool.length)];
}
