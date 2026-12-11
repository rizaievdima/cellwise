import { indexOf } from '../board';
import {
  applyStep,
  createSolverState,
  findHiddenPair,
  findNakedPair,
  findPointingPair,
  findXWing,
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

describe('box/line reduction', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.boxLineReduction, 'boxLineReduction')).toEqual({
      kind: 'eliminate',
      technique: 'boxLineReduction',
      cells: [15, 16],
      digits: [4],
      units: [1, 20],
      eliminations: elim([6, 8, 24, 25], 4),
    });
  });
});

describe('naked triple', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.nakedTriple, 'nakedTriple')).toEqual({
      kind: 'eliminate',
      technique: 'nakedTriple',
      cells: [4, 13, 58],
      digits: [1, 7, 9],
      units: [13],
      eliminations: [
        { cell: 22, digit: 1 },
        { cell: 22, digit: 7 },
        { cell: 22, digit: 9 },
        { cell: 31, digit: 1 },
        { cell: 40, digit: 1 },
        { cell: 40, digit: 7 },
        { cell: 49, digit: 1 },
        { cell: 49, digit: 7 },
      ],
    });
  });
});

describe('hidden triple', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.hiddenTriple, 'hiddenTriple')).toEqual({
      kind: 'eliminate',
      technique: 'hiddenTriple',
      cells: [0, 1, 18],
      digits: [7, 8, 9],
      units: [18],
      eliminations: [
        { cell: 0, digit: 1 },
        { cell: 1, digit: 4 },
        { cell: 18, digit: 6 },
      ],
    });
  });
});

describe('X-Wing', () => {
  it('finds the known grid', () => {
    expect(firstStep(TECHNIQUE_GRIDS.xWing, 'xWing')).toEqual({
      kind: 'eliminate',
      technique: 'xWing',
      cells: [50, 52, 77, 79],
      digits: [4],
      units: [14, 16, 5, 8],
      eliminations: elim([48, 72, 75], 4),
    });
  });

  it('clears the two columns when two rows hold 1 only there', () => {
    // Rows 0 and 4 are full except columns 2 and 6.
    const state = createSolverState(
      gridWith([
        [0, 0, 2],
        [0, 1, 3],
        [0, 3, 4],
        [0, 4, 5],
        [0, 5, 6],
        [0, 7, 7],
        [0, 8, 8],
        [4, 0, 3],
        [4, 1, 2],
        [4, 3, 5],
        [4, 4, 4],
        [4, 5, 7],
        [4, 7, 8],
        [4, 8, 6],
      ]),
    );
    expect(findXWing(state)).toEqual({
      kind: 'eliminate',
      technique: 'xWing',
      cells: [2, 6, 38, 42],
      digits: [1],
      units: [0, 4, 11, 15],
      eliminations: elim([11, 15, 20, 24, 29, 33, 47, 51, 56, 60, 65, 69, 74, 78], 1),
    });
  });
});

describe('XY-Wing', () => {
  it('finds the known grid', () => {
    // Pivot r0c6 {1,6}; wings r1c8 {1,3} and r8c6 {3,6}; cells seeing both wings lose 3.
    expect(firstStep(TECHNIQUE_GRIDS.xyWing, 'xyWing')).toEqual({
      kind: 'eliminate',
      technique: 'xyWing',
      cells: [6, 17, 78],
      digits: [1, 3, 6],
      units: [],
      groups: [[6], [17, 78]],
      eliminations: elim([62, 80], 3),
    });
  });
});

describe('Swordfish', () => {
  it('finds the known grid', () => {
    // 6 in rows 0, 5, 7 fits only in columns 2, 6, 7.
    expect(firstStep(TECHNIQUE_GRIDS.swordfish, 'swordfish')).toEqual({
      kind: 'eliminate',
      technique: 'swordfish',
      cells: [2, 6, 51, 52, 65, 70],
      digits: [6],
      units: [0, 5, 7, 11, 15, 16],
      eliminations: elim([11, 16, 20, 74, 78, 79], 6),
    });
  });
});

describe('simple coloring', () => {
  it('wrap: removes a colour whose cells see each other', () => {
    // r1c4 and r3c4 share a colour and a column, so that whole colour is not 5.
    expect(firstStep(TECHNIQUE_GRIDS.simpleColoringWrap, 'simpleColoring')).toEqual({
      kind: 'eliminate',
      technique: 'simpleColoring',
      cells: [13, 15, 25, 31, 34, 42],
      digits: [5],
      units: [1, 3, 15, 16, 20, 23],
      groups: [
        [13, 25, 31, 42],
        [15, 34],
      ],
      eliminations: elim([13, 25, 31, 42], 5),
    });
  });

  it('trap: removes the digit from a cell that sees both colours', () => {
    // r8c0 sees r8c7 (colour A) and r4c0 (colour B).
    expect(firstStep(TECHNIQUE_GRIDS.simpleColoringTrap, 'simpleColoring')).toEqual({
      kind: 'eliminate',
      technique: 'simpleColoring',
      cells: [28, 34, 36, 51, 79],
      digits: [1],
      units: [3, 16, 21, 23],
      groups: [
        [28, 51, 79],
        [34, 36],
      ],
      eliminations: elim([72], 1),
    });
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
