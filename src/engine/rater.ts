/**
 * Difficulty rater: a puzzle's level is the level of the hardest technique the
 * human-style solver needs. Puzzles that logic alone cannot finish are rejected.
 */
import type { Grid } from './board';
import { TECHNIQUES, solveHuman, type Difficulty, type Step, type Technique } from './human';
import { isComplete } from './validate';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export const TECHNIQUE_LEVEL = Object.fromEntries(
  TECHNIQUES.map(({ technique, level }) => [technique, level]),
) as Readonly<Record<Technique, Difficulty>>;

export interface Rating {
  difficulty: Difficulty;
  /** The hardest technique used (the latest one in solver order). */
  hardest: Technique;
  /** How many steps used each technique. */
  uses: Partial<Record<Technique, number>>;
  steps: Step[];
  solution: number[];
}

/**
 * Rate a puzzle, or return `null` to reject it: logic alone does not finish it (it needs
 * guessing, or has no or several solutions), or it has no empty cell. A grid that logic fills
 * completely always has exactly one solution, so a rated puzzle is also a unique one.
 */
export function ratePuzzle(puzzle: Grid | string): Rating | null {
  const { steps, values, solved } = solveHuman(puzzle);
  if (!solved || steps.length === 0 || !isComplete(values)) return null;

  const order = TECHNIQUES.map((t) => t.technique);
  const uses: Partial<Record<Technique, number>> = {};
  let hardest = 0;
  for (const step of steps) {
    uses[step.technique] = (uses[step.technique] ?? 0) + 1;
    hardest = Math.max(hardest, order.indexOf(step.technique));
  }
  return {
    difficulty: TECHNIQUES[hardest].level,
    hardest: order[hardest],
    uses,
    steps,
    solution: values,
  };
}
