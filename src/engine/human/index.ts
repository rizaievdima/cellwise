/**
 * Human-style solver: applies logical techniques one step at a time, easiest first.
 * Never guesses — if no technique applies, it stops.
 */
import type { Grid } from '../board';
import { isFilled } from '../validate';
import { findSimpleColoring } from './coloring';
import { findSwordfish, findXWing } from './fish';
import { findBoxLineReduction, findPointingPair } from './intersections';
import { findHiddenSingle, findNakedSingle } from './singles';
import { applyStep, createSolverState } from './state';
import { findHiddenPair, findHiddenTriple, findNakedPair, findNakedTriple } from './subsets';
import type { Difficulty, SolverState, Step, Technique } from './types';
import { findXYWing } from './wings';

export type {
  Difficulty,
  Elimination,
  EliminationStep,
  EliminationTechnique,
  PlacementStep,
  PlacementTechnique,
  SolverState,
  Step,
  Technique,
} from './types';
export { applyStep, createSolverState } from './state';
export { findHiddenSingle, findNakedSingle } from './singles';
export {
  findHiddenPair,
  findHiddenSubset,
  findHiddenTriple,
  findNakedPair,
  findNakedSubset,
  findNakedTriple,
} from './subsets';
export { findBoxLineReduction, findPointingPair } from './intersections';
export { findFish, findSwordfish, findXWing } from './fish';
export { findXYWing } from './wings';
export { findSimpleColoring } from './coloring';

export interface TechniqueInfo {
  technique: Technique;
  level: Difficulty;
  find: (state: SolverState) => Step | null;
}

/** Techniques in the order they are tried: by level, and within a level easiest first. */
export const TECHNIQUES: readonly TechniqueInfo[] = [
  { technique: 'hiddenSingle', level: 'easy', find: findHiddenSingle },
  { technique: 'nakedSingle', level: 'easy', find: findNakedSingle },
  { technique: 'pointingPair', level: 'medium', find: findPointingPair },
  { technique: 'nakedPair', level: 'medium', find: findNakedPair },
  { technique: 'hiddenPair', level: 'medium', find: findHiddenPair },
  { technique: 'boxLineReduction', level: 'hard', find: findBoxLineReduction },
  { technique: 'nakedTriple', level: 'hard', find: findNakedTriple },
  { technique: 'hiddenTriple', level: 'hard', find: findHiddenTriple },
  { technique: 'xWing', level: 'hard', find: findXWing },
  { technique: 'xyWing', level: 'expert', find: findXYWing },
  { technique: 'swordfish', level: 'expert', find: findSwordfish },
  { technique: 'simpleColoring', level: 'expert', find: findSimpleColoring },
];

/** The easiest next step, or `null` when no allowed technique applies. */
export function nextStep(
  state: SolverState,
  allowed: readonly Technique[] = TECHNIQUES.map((t) => t.technique),
): Step | null {
  for (const { technique, find } of TECHNIQUES) {
    if (!allowed.includes(technique)) continue;
    const step = find(state);
    if (step) return step;
  }
  return null;
}

export interface HumanSolveResult {
  steps: Step[];
  /** The grid after the last step. */
  values: number[];
  /** Every cell filled. */
  solved: boolean;
}

/** Apply steps until the grid is full or no technique applies. */
export function solveHuman(input: Grid | string, allowed?: readonly Technique[]): HumanSolveResult {
  let state = createSolverState(input);
  const steps: Step[] = [];
  for (let step = nextStep(state, allowed); step; step = nextStep(state, allowed)) {
    steps.push(step);
    state = applyStep(state, step);
  }
  const values = [...state.values];
  return { steps, values, solved: isFilled(values) };
}
