/** Naked and hidden subsets (pairs and triples) inside one unit. */
import { bitCount, digitBit, digitsOf } from '../board';
import type { Elimination, EliminationStep, EliminationTechnique, SolverState } from './types';
import { SCAN_ORDER, ascending, cellsWith, combinations, normalizeEliminations } from './units';

/**
 * `size` cells of a unit whose candidates together are exactly `size` digits:
 * those digits must go in those cells, so they leave every other cell of the unit.
 */
export function findNakedSubset(
  state: SolverState,
  size: number,
  technique: EliminationTechnique,
): EliminationStep | null {
  const { values, candidates } = state;
  for (const { unit, cells } of SCAN_ORDER) {
    const open = cells.filter((i) => values[i] === 0);
    const small = open.filter((i) => {
      const n = bitCount(candidates[i]);
      return n >= 2 && n <= size;
    });
    for (const group of combinations(small, size)) {
      let union = 0;
      for (const i of group) union |= candidates[i];
      if (bitCount(union) !== size) continue;
      const eliminations: Elimination[] = [];
      for (const j of open) {
        if (group.includes(j)) continue;
        for (const d of digitsOf(candidates[j] & union)) eliminations.push({ cell: j, digit: d });
      }
      if (eliminations.length) {
        return {
          kind: 'eliminate',
          technique,
          cells: [...group].sort(ascending),
          digits: digitsOf(union),
          units: [unit],
          eliminations: normalizeEliminations(eliminations),
        };
      }
    }
  }
  return null;
}

/**
 * `size` digits that, within a unit, fit only in the same `size` cells:
 * those cells must hold those digits, so every other candidate leaves them.
 */
export function findHiddenSubset(
  state: SolverState,
  size: number,
  technique: EliminationTechnique,
): EliminationStep | null {
  const { candidates } = state;
  for (const { unit, cells } of SCAN_ORDER) {
    const places = new Map<number, number[]>();
    for (let d = 1; d <= 9; d++) {
      const where = cellsWith(state, cells, d);
      if (where.length >= 2 && where.length <= size) places.set(d, where);
    }
    for (const digits of combinations([...places.keys()], size)) {
      const group = new Set<number>();
      for (const d of digits) for (const i of places.get(d)!) group.add(i);
      if (group.size !== size) continue;
      let keep = 0;
      for (const d of digits) keep |= digitBit(d);
      const eliminations: Elimination[] = [];
      for (const i of group) {
        for (const d of digitsOf(candidates[i] & ~keep)) eliminations.push({ cell: i, digit: d });
      }
      if (eliminations.length) {
        return {
          kind: 'eliminate',
          technique,
          cells: [...group].sort(ascending),
          digits,
          units: [unit],
          eliminations: normalizeEliminations(eliminations),
        };
      }
    }
  }
  return null;
}

export const findNakedPair = (state: SolverState) => findNakedSubset(state, 2, 'nakedPair');
export const findHiddenPair = (state: SolverState) => findHiddenSubset(state, 2, 'hiddenPair');
export const findNakedTriple = (state: SolverState) => findNakedSubset(state, 3, 'nakedTriple');
export const findHiddenTriple = (state: SolverState) => findHiddenSubset(state, 3, 'hiddenTriple');
