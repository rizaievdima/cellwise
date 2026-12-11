/** Basic fish: X-Wing (size 2) and Swordfish (size 3). */
import { COLS, ROWS, bitCount, colOf, rowOf } from '../board';
import type { Elimination, EliminationStep, EliminationTechnique, SolverState } from './types';
import { ascending, cellsWith, combinations, isPlaced, normalizeEliminations } from './units';

interface BaseLine {
  line: number;
  cells: number[];
  /** Bit `k` set when the digit can go in cross line `k`. */
  cross: number;
}

/**
 * `size` rows in which digit `d` fits only within the same `size` columns: those columns
 * get `d` from these rows, so `d` leaves the rest of the columns. Same with rows and columns swapped.
 */
export function findFish(
  state: SolverState,
  size: number,
  technique: EliminationTechnique,
): EliminationStep | null {
  for (let d = 1; d <= 9; d++) {
    for (const byRows of [true, false]) {
      const baseUnits = byRows ? ROWS : COLS;
      const coverUnits = byRows ? COLS : ROWS;
      const crossOf = byRows ? colOf : rowOf;
      const lineOf = byRows ? rowOf : colOf;

      const base: BaseLine[] = [];
      for (let k = 0; k < 9; k++) {
        if (isPlaced(state, baseUnits[k], d)) continue;
        const cells = cellsWith(state, baseUnits[k], d);
        if (cells.length < 2 || cells.length > size) continue;
        let cross = 0;
        for (const i of cells) cross |= 1 << crossOf(i);
        base.push({ line: k, cells, cross });
      }

      for (const group of combinations(base, size)) {
        let cover = 0;
        for (const g of group) cover |= g.cross;
        if (bitCount(cover) !== size) continue;
        const baseLines = new Set(group.map((g) => g.line));
        const coverLines = [...Array(9).keys()].filter((k) => cover & (1 << k));
        const eliminations: Elimination[] = [];
        for (const c of coverLines) {
          for (const i of cellsWith(state, coverUnits[c], d)) {
            if (!baseLines.has(lineOf(i))) eliminations.push({ cell: i, digit: d });
          }
        }
        if (eliminations.length) {
          const toUnit = (k: number, isRow: boolean) => (isRow ? k : 9 + k);
          return {
            kind: 'eliminate',
            technique,
            cells: group.flatMap((g) => g.cells).sort(ascending),
            digits: [d],
            units: [
              ...group.map((g) => toUnit(g.line, byRows)),
              ...coverLines.map((k) => toUnit(k, !byRows)),
            ],
            eliminations: normalizeEliminations(eliminations),
          };
        }
      }
    }
  }
  return null;
}

export const findXWing = (state: SolverState) => findFish(state, 2, 'xWing');
export const findSwordfish = (state: SolverState) => findFish(state, 3, 'swordfish');
