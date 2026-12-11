/**
 * Bank validation: every puzzle has exactly one solution (backtracking count), that solution
 * is the stored one, the rater still puts it at its level, and no puzzle repeats in disguise.
 */
import { parseGrid } from '../../src/engine/board';
import type { Difficulty } from '../../src/engine/human/types';
import { DIFFICULTIES, ratePuzzle } from '../../src/engine/rater';
import { countSolutions } from '../../src/engine/solver';
import { isComplete } from '../../src/engine/validate';
import { puzzleId } from '../../src/puzzles/format';
import { canonicalForm } from './canonical';

export interface ValidateOptions {
  /** Puzzles expected per level; omit to accept any non-zero count. */
  count?: number;
}

/** Problems found, one line each; empty when the bank is valid. */
export function validateBank(
  bank: Readonly<Record<Difficulty, unknown>>,
  options: ValidateOptions = {},
): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const level of DIFFICULTIES) {
    const entries = bank[level];
    if (!Array.isArray(entries) || entries.length === 0) {
      errors.push(`${level}: expected a non-empty array`);
      continue;
    }
    if (options.count !== undefined && entries.length !== options.count) {
      errors.push(`${level}: ${entries.length} puzzles, expected ${options.count}`);
    }
    entries.forEach((entry: unknown, index) => {
      const id = puzzleId(level, index);
      const problem = checkEntry(level, id, entry);
      if (problem) {
        errors.push(`${id}: ${problem}`);
        return;
      }
      const { p, s } = entry as { p: string; s: string };
      const form = canonicalForm(p, s);
      const twin = seen.get(form);
      if (twin) errors.push(`${id}: same puzzle as ${twin}`);
      else seen.set(form, id);
    });
  }
  return errors;
}

function checkEntry(level: Difficulty, id: string, entry: unknown): string | null {
  if (typeof entry !== 'object' || entry === null) return 'not an object';
  const keys = Object.keys(entry).sort().join(',');
  if (keys !== 'id,p,s') return `keys are "${keys}", expected "id,p,s"`;
  const e = entry as Record<string, unknown>;
  if (e.id !== id) return `id is ${JSON.stringify(e.id)}`;
  if (typeof e.p !== 'string' || !/^[1-9.]{81}$/.test(e.p)) return 'p is not an 81-char puzzle';
  if (typeof e.s !== 'string' || !/^[1-9]{81}$/.test(e.s)) return 's is not an 81-char grid';
  const { p, s } = e as { p: string; s: string };
  if (!isComplete(parseGrid(s))) return 's is not a valid solved grid';
  if ([...p].some((ch, i) => ch !== '.' && ch !== s[i])) return 'a given differs from s';
  const solutions = countSolutions(p, 2);
  if (solutions !== 1) return solutions === 0 ? 'no solution' : 'more than one solution';
  const rating = ratePuzzle(p);
  if (!rating) return 'logic alone does not solve it';
  if (rating.difficulty !== level) return `rated ${rating.difficulty}`;
  if (rating.solution.join('') !== s) return 's is not its solution';
  return null;
}
