/**
 * Bank format, shared by the generator (writes it) and the app loader (reads it).
 * Pure TypeScript with relative imports so plain Node can load it.
 */
import type { Difficulty } from '../engine/human/types';
import { DIFFICULTIES } from '../engine/rater';

/** One bank puzzle. `p` and `s` are 81 chars; `.` = empty in `p`. */
export interface PuzzleEntry {
  id: string;
  p: string;
  s: string;
}

/** `<level>-<number from 0001>`, e.g. `hard-0042`. */
export function puzzleId(level: Difficulty, index: number): string {
  return `${level}-${String(index + 1).padStart(4, '0')}`;
}

/** The level an id belongs to, or `null` for a malformed id. */
export function levelOfId(id: string): Difficulty | null {
  const match = /^([a-z]+)-\d{4,}$/.exec(id);
  if (!match) return null;
  const level = match[1] as Difficulty;
  return DIFFICULTIES.includes(level) ? level : null;
}
