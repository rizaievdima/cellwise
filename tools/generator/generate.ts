/**
 * Puzzle generation: a random full grid, then clues removed orbit by orbit while the
 * puzzle keeps exactly one solution.
 */
import { CELLS, serializeGrid, type Grid } from '../../src/engine/board';
import { countSolutions, solve } from '../../src/engine/solver';
import { shuffle, type Random } from './random';
import { orbits, type Symmetry } from './symmetry';

const EMPTY: readonly number[] = new Array<number>(CELLS).fill(0);

/** A random valid full grid (randomized backtracking from an empty grid). */
export function randomFullGrid(random: Random): number[] {
  const grid = solve(EMPTY, { random });
  if (!grid) throw new Error('The empty grid has no solution');
  return grid;
}

export interface RemoveOptions {
  /** Default `rot180`. */
  symmetry?: Symmetry;
  /** Never go below this many clues. Default 0: remove all the uniqueness check allows. */
  minClues?: number;
}

/**
 * Try every orbit once, in random order, and empty it if the puzzle still has a unique
 * solution. Without `minClues` the result is minimal for its symmetry: emptying any
 * remaining orbit would allow a second solution.
 */
export function removeClues(solution: Grid, random: Random, options: RemoveOptions = {}): number[] {
  const { symmetry = 'rot180', minClues = 0 } = options;
  const puzzle = [...solution];
  let clues = CELLS;
  for (const orbit of shuffle(orbits(symmetry), random)) {
    if (clues - orbit.length < minClues) continue;
    for (const i of orbit) puzzle[i] = 0;
    if (countSolutions(puzzle, 2) === 1) {
      clues -= orbit.length;
    } else {
      for (const i of orbit) puzzle[i] = solution[i];
    }
  }
  return puzzle;
}

export interface GeneratedPuzzle {
  /** 81 chars, `.` = empty. */
  puzzle: string;
  /** 81 chars. */
  solution: string;
  clues: number;
}

export function generatePuzzle(random: Random, options: RemoveOptions = {}): GeneratedPuzzle {
  const solution = randomFullGrid(random);
  const puzzle = removeClues(solution, random, options);
  return {
    puzzle: serializeGrid(puzzle),
    solution: serializeGrid(solution),
    clues: puzzle.filter((v) => v !== 0).length,
  };
}
