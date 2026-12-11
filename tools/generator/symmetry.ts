/**
 * Clue symmetries. Clues are removed one orbit at a time, so the pattern of givens
 * keeps the symmetry: an orbit is a cell together with every cell the symmetry maps it to.
 */
import { CELLS, colOf, indexOf, rowOf } from '../../src/engine/board';

export const SYMMETRIES = ['rot180', 'rot90', 'mirror', 'diagonal', 'none'] as const;
export type Symmetry = (typeof SYMMETRIES)[number];

/** Where one application of the symmetry moves cell `i`. */
const MAPS: Record<Symmetry, (r: number, c: number) => number> = {
  /** Half turn about the centre. */
  rot180: (r, c) => indexOf(8 - r, 8 - c),
  /** Quarter turn about the centre (four cells per orbit). */
  rot90: (r, c) => indexOf(c, 8 - r),
  /** Left–right mirror about the middle column. */
  mirror: (r, c) => indexOf(r, 8 - c),
  /** Reflection in the main diagonal. */
  diagonal: (r, c) => indexOf(c, r),
  none: (r, c) => indexOf(r, c),
};

export function mapCell(symmetry: Symmetry, i: number): number {
  return MAPS[symmetry](rowOf(i), colOf(i));
}

/** The orbits of a symmetry: disjoint groups of cells that cover the grid, each ascending. */
export function orbits(symmetry: Symmetry): number[][] {
  const seen = new Array<boolean>(CELLS).fill(false);
  const out: number[][] = [];
  for (let i = 0; i < CELLS; i++) {
    if (seen[i]) continue;
    const orbit: number[] = [];
    for (let j = i; !seen[j]; j = mapCell(symmetry, j)) {
      seen[j] = true;
      orbit.push(j);
    }
    out.push(orbit.sort((a, b) => a - b));
  }
  return out;
}

/** The givens of `puzzle` (0 = empty) follow the symmetry. */
export function isSymmetric(puzzle: readonly number[], symmetry: Symmetry): boolean {
  for (let i = 0; i < CELLS; i++) {
    if ((puzzle[i] !== 0) !== (puzzle[mapCell(symmetry, i)] !== 0)) return false;
  }
  return true;
}
