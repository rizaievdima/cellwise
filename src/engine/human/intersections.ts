/** Locked candidates: a digit confined to where a box and a line overlap. */
import { BOXES, COLS, ROWS, colOf, rowOf } from '../board';
import type { EliminationStep, SolverState } from './types';
import { cellsWith, colUnit, isPlaced, normalizeEliminations, rowUnit } from './units';

/**
 * Pointing pair (or triple): inside a box, digit `d` fits only in one row or column,
 * so `d` leaves the rest of that row or column outside the box.
 */
export function findPointingPair(state: SolverState): EliminationStep | null {
  for (let b = 0; b < 9; b++) {
    const box = BOXES[b];
    for (let d = 1; d <= 9; d++) {
      if (isPlaced(state, box, d)) continue;
      const where = cellsWith(state, box, d);
      if (where.length < 2) continue;
      const lines: { unit: number; cells: readonly number[] }[] = [];
      if (where.every((i) => rowOf(i) === rowOf(where[0]))) {
        lines.push({ unit: rowUnit(where[0]), cells: ROWS[rowOf(where[0])] });
      }
      if (where.every((i) => colOf(i) === colOf(where[0]))) {
        lines.push({ unit: colUnit(where[0]), cells: COLS[colOf(where[0])] });
      }
      for (const line of lines) {
        const outside = cellsWith(state, line.cells, d).filter((i) => !box.includes(i));
        if (outside.length) {
          return {
            kind: 'eliminate',
            technique: 'pointingPair',
            cells: where,
            digits: [d],
            units: [18 + b, line.unit],
            eliminations: normalizeEliminations(outside.map((cell) => ({ cell, digit: d }))),
          };
        }
      }
    }
  }
  return null;
}
