import { CELLS, PEERS, bitCount, digitsOf } from '../board';
import type { Elimination, EliminationStep, SolverState } from './types';
import { ascending, combinations, normalizeEliminations, sees } from './units';

/**
 * XY-Wing: a pivot with candidates {x, y} sees two wings {x, z} and {y, z}.
 * Whichever digit the pivot takes, one wing becomes z — so z leaves every cell
 * that sees both wings.
 */
export function findXYWing(state: SolverState): EliminationStep | null {
  const { values, candidates } = state;
  const bivalue = (i: number) => values[i] === 0 && bitCount(candidates[i]) === 2;

  for (let pivot = 0; pivot < CELLS; pivot++) {
    if (!bivalue(pivot)) continue;
    const xy = candidates[pivot];
    // Wings share exactly one digit with the pivot.
    const wings = PEERS[pivot].filter((i) => bivalue(i) && bitCount(candidates[i] & xy) === 1);
    for (const [a, b] of combinations(wings, 2)) {
      if ((candidates[a] & xy) === (candidates[b] & xy)) continue;
      const z = candidates[a] & ~xy;
      if (z !== (candidates[b] & ~xy)) continue;
      const eliminations: Elimination[] = [];
      for (let j = 0; j < CELLS; j++) {
        if (j === pivot || j === a || j === b || values[j] !== 0) continue;
        if (candidates[j] & z && sees(j, a) && sees(j, b)) {
          eliminations.push({ cell: j, digit: digitsOf(z)[0] });
        }
      }
      if (eliminations.length) {
        return {
          kind: 'eliminate',
          technique: 'xyWing',
          cells: [pivot, a, b].sort(ascending),
          digits: digitsOf(xy | z),
          units: [],
          groups: [[pivot], [a, b].sort(ascending)],
          eliminations: normalizeEliminations(eliminations),
        };
      }
    }
  }
  return null;
}
