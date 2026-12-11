import { bitCount, digitBit, digitsOf } from '../board';
import type { PlacementStep, SolverState } from './types';
import { SCAN_ORDER } from './units';

/** A digit that fits in only one cell of some row, column or box. */
export function findHiddenSingle(state: SolverState): PlacementStep | null {
  const { values, candidates } = state;
  for (const { unit, cells } of SCAN_ORDER) {
    for (let d = 1; d <= 9; d++) {
      const bit = digitBit(d);
      let place = -1;
      let count = 0;
      for (const i of cells) {
        if (values[i] === d) {
          count = -1;
          break;
        }
        if (values[i] === 0 && candidates[i] & bit) {
          place = i;
          count++;
        }
      }
      if (count === 1) {
        return { kind: 'place', technique: 'hiddenSingle', cells: [place], digit: d, unit };
      }
    }
  }
  return null;
}

/** A cell with only one candidate left. */
export function findNakedSingle(state: SolverState): PlacementStep | null {
  const { values, candidates } = state;
  for (let i = 0; i < values.length; i++) {
    if (values[i] === 0 && bitCount(candidates[i]) === 1) {
      return {
        kind: 'place',
        technique: 'nakedSingle',
        cells: [i],
        digit: digitsOf(candidates[i])[0],
      };
    }
  }
  return null;
}
