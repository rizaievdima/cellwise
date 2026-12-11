/** Simple chains: single-digit coloring of conjugate pairs. */
import type { Elimination, EliminationStep, SolverState } from './types';
import { SCAN_ORDER, ascending, cellsWith, isPlaced, normalizeEliminations, sees } from './units';

const ALL_CELLS = Array.from({ length: 81 }, (_, i) => i);

/**
 * Where digit `d` has exactly two places in a unit, one of them is `d` (a strong link).
 * Chaining such links and colouring the cells alternately gives two groups, one of which is
 * all `d`:
 * - wrap: two cells of the same colour see each other, so that colour is false — `d` leaves it;
 * - trap: a cell outside the chain that sees both colours cannot be `d`.
 */
export function findSimpleColoring(state: SolverState): EliminationStep | null {
  for (let d = 1; d <= 9; d++) {
    const links = new Map<number, { other: number; unit: number }[]>();
    for (const { unit, cells } of SCAN_ORDER) {
      if (isPlaced(state, cells, d)) continue;
      const where = cellsWith(state, cells, d);
      if (where.length !== 2) continue;
      const [a, b] = where;
      links.set(a, [...(links.get(a) ?? []), { other: b, unit }]);
      links.set(b, [...(links.get(b) ?? []), { other: a, unit }]);
    }

    const colour = new Map<number, number>();
    for (const start of [...links.keys()].sort(ascending)) {
      if (colour.has(start)) continue;
      const chain: number[] = [];
      const units = new Set<number>();
      const queue = [start];
      colour.set(start, 0);
      while (queue.length) {
        const x = queue.shift()!;
        chain.push(x);
        for (const { other, unit } of links.get(x)!) {
          units.add(unit);
          if (!colour.has(other)) {
            colour.set(other, 1 - colour.get(x)!);
            queue.push(other);
          }
        }
      }
      const groups = [0, 1].map((k) => chain.filter((i) => colour.get(i) === k).sort(ascending));
      const step = (eliminations: Elimination[]): EliminationStep => ({
        kind: 'eliminate',
        technique: 'simpleColoring',
        cells: [...chain].sort(ascending),
        digits: [d],
        units: [...units].sort(ascending),
        groups,
        eliminations: normalizeEliminations(eliminations),
      });

      for (const group of groups) {
        const clash = group.some((x, k) => group.slice(k + 1).some((y) => sees(x, y)));
        if (clash) return step(group.map((cell) => ({ cell, digit: d })));
      }

      const inChain = new Set(chain);
      const trapped = cellsWith(state, ALL_CELLS, d).filter(
        (j) =>
          !inChain.has(j) && groups[0].some((x) => sees(j, x)) && groups[1].some((x) => sees(j, x)),
      );
      if (trapped.length) return step(trapped.map((cell) => ({ cell, digit: d })));
    }
  }
  return null;
}
