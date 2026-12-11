/**
 * Canonical form, for spotting the same puzzle in disguise. Sudoku stays valid under
 * relabelling digits, reordering rows inside a band, reordering bands, the same for columns
 * and stacks, and transposing. Two puzzles are equivalent under those moves exactly when
 * their canonical forms are equal.
 *
 * Method: find every move that turns the solution into its smallest form (read row by row),
 * apply each of them to the puzzle, and keep the smallest result. A random solution has one
 * such move; a symmetric one can have several, which is why all of them are tried.
 */
import { CELLS, parseGrid, serializeGrid, type Grid } from '../../src/engine/board';

const PERMS3 = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
] as const;

/** All 1296 column orders that keep each stack together. */
const COLUMN_ORDERS: readonly (readonly number[])[] = PERMS3.flatMap((stacks) =>
  PERMS3.flatMap((a) =>
    PERMS3.flatMap((b) =>
      PERMS3.map((c) => {
        const inner = [a, b, c];
        return stacks.flatMap((s, k) => inner[k].map((x) => s * 3 + x));
      }),
    ),
  ),
);

/** A move: read the (maybe transposed) grid in this row and column order, then relabel. */
interface Move {
  transpose: boolean;
  rows: number[];
  cols: readonly number[];
  /** `map[d]` = the new label of digit `d`. */
  map: number[];
}

function transposeGrid(grid: Grid): number[] {
  return Array.from({ length: CELLS }, (_, i) => grid[(i % 9) * 9 + Math.floor(i / 9)]);
}

function applyMove(grid: Grid, move: Move): number[] {
  const g = move.transpose ? transposeGrid(grid) : grid;
  const out = new Array<number>(CELLS);
  for (let k = 0; k < CELLS; k++) {
    const v = g[move.rows[Math.floor(k / 9)] * 9 + move.cols[k % 9]];
    out[k] = v === 0 ? 0 : move.map[v];
  }
  return out;
}

/** Rows `a`, `b`, `c` ordered by `lead`, written to `out` from `at`. */
function sort3(lead: Int8Array, a: number, b: number, c: number, out: number[], at: number): void {
  if (lead[a] > lead[b]) [a, b] = [b, a];
  if (lead[b] > lead[c]) [b, c] = [c, b];
  if (lead[a] > lead[b]) [a, b] = [b, a];
  out[at] = a;
  out[at + 1] = b;
  out[at + 2] = c;
}

/**
 * Every move that gives the smallest form of a full grid. Once the top row and the column
 * order are chosen, the digit labels follow (the top row reads 1–9), and since a column never
 * repeats a digit, the first column alone decides the best order of the remaining rows.
 */
function smallestMoves(solution: Grid): Move[] {
  let best: number[] | null = null;
  let moves: Move[] = [];
  const cur = new Array<number>(CELLS);
  const map = new Array<number>(10).fill(0);
  const lead = new Int8Array(9);
  const rows = new Array<number>(9);
  for (const transpose of [false, true]) {
    const g = transpose ? transposeGrid(solution) : solution;
    for (let top = 0; top < 9; top++) {
      const band = Math.floor(top / 3);
      const [m1, m2] = [0, 1, 2].map((k) => band * 3 + k).filter((r) => r !== top);
      const [b1, b2] = [0, 1, 2].filter((b) => b !== band);
      for (const cols of COLUMN_ORDERS) {
        for (let j = 0; j < 9; j++) map[g[top * 9 + cols[j]]] = j + 1;
        for (let r = 0; r < 9; r++) lead[r] = map[g[r * 9 + cols[0]]];

        rows[0] = top;
        rows[1] = lead[m1] < lead[m2] ? m1 : m2;
        rows[2] = lead[m1] < lead[m2] ? m2 : m1;
        sort3(lead, b1 * 3, b1 * 3 + 1, b1 * 3 + 2, rows, 3);
        sort3(lead, b2 * 3, b2 * 3 + 1, b2 * 3 + 2, rows, 6);
        if (lead[rows[6]] < lead[rows[3]]) {
          for (let k = 3; k < 6; k++) [rows[k], rows[k + 3]] = [rows[k + 3], rows[k]];
        }

        // The top row is always 1–9, so comparison starts at row 1.
        let cmp = best ? 0 : -1;
        for (let k = 9; k < CELLS; k++) {
          const v = map[g[rows[Math.floor(k / 9)] * 9 + cols[k % 9]]];
          if (cmp === 0) {
            if (v > best![k]) {
              cmp = 1;
              break;
            }
            if (v < best![k]) cmp = -1;
          }
          cur[k] = v;
        }
        if (cmp > 0) continue;
        const move: Move = { transpose, rows: [...rows], cols, map: [...map] };
        if (cmp < 0) {
          for (let k = 0; k < 9; k++) cur[k] = k + 1;
          best = [...cur];
          moves = [move];
        } else {
          moves.push(move);
        }
      }
    }
  }
  return moves;
}

/** The canonical form of a puzzle (81 chars, `.` = empty), given its full solution. */
export function canonicalForm(puzzle: Grid | string, solution: Grid | string): string {
  const p = typeof puzzle === 'string' ? parseGrid(puzzle) : puzzle;
  const s = typeof solution === 'string' ? parseGrid(solution) : solution;
  let best: string | null = null;
  for (const move of smallestMoves(s)) {
    const text = serializeGrid(applyMove(p, move));
    if (best === null || text < best) best = text;
  }
  return best!;
}
