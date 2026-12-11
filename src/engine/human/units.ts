/** Shared helpers for the techniques. */
import { BOXES, COLS, ROWS, boxOf, colOf, digitBit, rowOf } from '../board';
import type { Elimination, SolverState } from './types';

export interface ScanUnit {
  readonly unit: number;
  readonly cells: readonly number[];
}

/** Boxes first, then rows, then columns — the order people usually scan. */
export const SCAN_ORDER: readonly ScanUnit[] = [
  ...BOXES.map((cells, k) => ({ unit: 18 + k, cells })),
  ...ROWS.map((cells, k) => ({ unit: k, cells })),
  ...COLS.map((cells, k) => ({ unit: 9 + k, cells })),
];

export const rowUnit = (i: number): number => rowOf(i);
export const colUnit = (i: number): number => 9 + colOf(i);
export const boxUnit = (i: number): number => 18 + boxOf(i);

/** Two different cells that share a row, column or box. */
export function sees(a: number, b: number): boolean {
  return a !== b && (rowOf(a) === rowOf(b) || colOf(a) === colOf(b) || boxOf(a) === boxOf(b));
}

/** Whether digit `d` is already placed in one of `cells`. */
export function isPlaced(state: SolverState, cells: readonly number[], d: number): boolean {
  return cells.some((i) => state.values[i] === d);
}

/** Empty cells among `cells` that still have candidate `d`. */
export function cellsWith(state: SolverState, cells: readonly number[], d: number): number[] {
  const bit = digitBit(d);
  return cells.filter((i) => state.values[i] === 0 && state.candidates[i] & bit);
}

/** All `k`-element subsets of `items`, in lexicographic order of positions. */
export function* combinations<T>(items: readonly T[], k: number): Generator<T[]> {
  const n = items.length;
  if (k > n || k <= 0) return;
  const idx = Array.from({ length: k }, (_, j) => j);
  while (true) {
    yield idx.map((j) => items[j]);
    let j = k - 1;
    while (j >= 0 && idx[j] === n - k + j) j--;
    if (j < 0) return;
    idx[j]++;
    for (let m = j + 1; m < k; m++) idx[m] = idx[m - 1] + 1;
  }
}

/** Sort by cell, then digit, and drop duplicates. */
export function normalizeEliminations(list: readonly Elimination[]): Elimination[] {
  const seen = new Set<number>();
  const out: Elimination[] = [];
  for (const e of list) {
    const key = e.cell * 10 + e.digit;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out.sort((a, b) => a.cell - b.cell || a.digit - b.digit);
}

export const ascending = (a: number, b: number): number => a - b;
