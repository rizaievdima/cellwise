import { indexOf } from '../board';
import {
  applyStep,
  createSolverState,
  findHiddenPair,
  findNakedPair,
  findPointingPair,
  nextStep,
  solveHuman,
  type EliminationStep,
  type Technique,
} from '../human';
import { combinations } from '../human/units';
import { solve } from '../solver';
import { TECHNIQUE_GRIDS } from './fixtures';

/** Run the solver on `puzzle` and return the first step that uses `technique`. */
function firstStep(puzzle: string, technique: Technique): EliminationStep {
  let state = createSolverState(puzzle);
  for (let step = nextStep(state); step; step = nextStep(state)) {
    if (step.technique === technique && step.kind === 'eliminate') return step;
    state = applyStep(state, step);
  }
  throw new Error(`${technique} never used`);
}

const gridWith = (cells: [number, number, number][]) => {
  const grid = new Array<number>(81).fill(0);
  for (const [r, c, d] of cells) grid[indexOf(r, c)] = d;
  return grid;
};

const elim = (cells: number[], digit: number) => cells.map((cell) => ({ cell, digit }));

describe('helpers', () => {
  it('lists combinations in order', () => {
    expect([...combinations([1, 2, 3, 4], 2)]).toEqual([
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 3],
      [2, 4],
      [3, 4],
    ]);
    expect([...combinations([1, 2], 3)]).toEqual([]);
  });

  it('applies eliminations without touching values', () => {
    const state = createSolverState('.'.repeat(81));
    const next = applyStep(state, {
      kind: 'eliminate',
      technique: 'nakedPair',
      cells: [1, 2],
      digits: [1, 2],
      units: [0],
      eliminations: [{ cell: 0, digit: 1 }],
    });
    expect(next.candidates[0]).toBe(0x1ff & ~1);
    expect(next.values).toEqual(state.values);
  });
});

describe('pointing pair', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.pointingPair, 'pointingPair')).toEqual({
      kind: 'eliminate',
      technique: 'pointingPair',
      cells: [19, 20],
      digits: [5],
      units: [18, 2],
      eliminations: [{ cell: 23, digit: 5 }],
    });
  });

  it('handles a pointing triple along a column', () => {
    // Columns 1–2 of box 0 are full, so 1 fits only in column 0 of the box.
    const state = createSolverState(
      gridWith([
        [0, 1, 2],
        [0, 2, 3],
        [1, 1, 4],
        [1, 2, 5],
        [2, 1, 6],
        [2, 2, 7],
      ]),
    );
    expect(findPointingPair(state)).toEqual({
      kind: 'eliminate',
      technique: 'pointingPair',
      cells: [0, 9, 18],
      digits: [1],
      units: [18, 9],
      eliminations: elim([27, 36, 45, 54, 63, 72], 1),
    });
  });
});

describe('naked pair', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.nakedPair, 'nakedPair')).toEqual({
      kind: 'eliminate',
      technique: 'nakedPair',
      cells: [12, 13],
      digits: [4, 9],
      units: [19],
      eliminations: elim([5, 23], 4),
    });
  });

  it('reports nothing when there is nothing to remove', () => {
    expect(findNakedPair(createSolverState('.'.repeat(81)))).toBeNull();
  });
});

describe('hidden pair', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.hiddenPair, 'hiddenPair')).toEqual({
      kind: 'eliminate',
      technique: 'hiddenPair',
      cells: [6, 51],
      digits: [8, 9],
      units: [15],
      eliminations: [
        { cell: 6, digit: 3 },
        { cell: 6, digit: 6 },
        { cell: 6, digit: 7 },
        { cell: 51, digit: 3 },
        { cell: 51, digit: 6 },
      ],
    });
  });

  it('reports nothing on an empty grid', () => {
    expect(findHiddenPair(createSolverState('.'.repeat(81)))).toBeNull();
  });
});

describe('soundness on the known grids', () => {
  it.each(Object.entries(TECHNIQUE_GRIDS))(
    '%s: solves it, never against the solution',
    (_, puzzle) => {
      const solution = solve(puzzle)!;
      const result = solveHuman(puzzle);
      expect(result.solved).toBe(true);
      expect(result.values).toEqual(solution);
      for (const step of result.steps) {
        if (step.kind === 'place') {
          expect(step.digit).toBe(solution[step.cells[0]]);
        } else {
          expect(step.eliminations.length).toBeGreaterThan(0);
          for (const e of step.eliminations) expect(solution[e.cell]).not.toBe(e.digit);
        }
      }
    },
  );
});
