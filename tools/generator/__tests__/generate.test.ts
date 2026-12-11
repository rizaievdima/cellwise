import { CELLS, parseGrid } from '../../../src/engine/board';
import { countSolutions } from '../../../src/engine/solver';
import { isComplete } from '../../../src/engine/validate';
import { generatePuzzle, randomFullGrid, removeClues } from '../generate';
import { createRandom, shuffle } from '../random';
import { SYMMETRIES, isSymmetric, mapCell, orbits } from '../symmetry';

describe('createRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = createRandom(42);
    const b = createRandom(42);
    const seqA = Array.from({ length: 20 }, a);
    expect(Array.from({ length: 20 }, b)).toEqual(seqA);
    expect(Array.from({ length: 20 }, createRandom(43))).not.toEqual(seqA);
  });

  it('stays in [0, 1)', () => {
    const random = createRandom(1);
    for (let k = 0; k < 10_000; k++) {
      const x = random();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('shuffles in place and keeps every item', () => {
    const items = Array.from({ length: 30 }, (_, k) => k);
    const out = shuffle(items, createRandom(7));
    expect(out).toBe(items);
    expect([...items].sort((a, b) => a - b)).toEqual(Array.from({ length: 30 }, (_, k) => k));
    expect(items).not.toEqual(Array.from({ length: 30 }, (_, k) => k));
  });
});

describe('symmetry orbits', () => {
  it.each(SYMMETRIES)('%s orbits cover every cell exactly once', (symmetry) => {
    const cells = orbits(symmetry).flat();
    expect(cells).toHaveLength(CELLS);
    expect(new Set(cells).size).toBe(CELLS);
  });

  it.each([
    ['rot180', 41, [1, 2]],
    ['rot90', 21, [1, 4]],
    ['mirror', 45, [1, 2]],
    ['diagonal', 45, [1, 2]],
    ['none', 81, [1]],
  ] as const)('%s has %i orbits of sizes %j', (symmetry, count, sizes) => {
    const all = orbits(symmetry);
    expect(all).toHaveLength(count);
    expect([...new Set(all.map((o) => o.length))].sort()).toEqual(sizes);
  });

  it('maps each orbit onto itself', () => {
    for (const symmetry of SYMMETRIES) {
      for (const orbit of orbits(symmetry)) {
        for (const i of orbit) expect(orbit).toContain(mapCell(symmetry, i));
      }
    }
  });

  it('pairs a cell with its half-turn image', () => {
    const orbit = orbits('rot180').find((o) => o.includes(0))!;
    expect(orbit).toEqual([0, 80]);
    expect(orbits('rot180').find((o) => o.includes(40))).toEqual([40]);
  });

  it('checks a clue pattern against a symmetry', () => {
    const grid = new Array<number>(CELLS).fill(0);
    grid[0] = 1;
    expect(isSymmetric(grid, 'rot180')).toBe(false);
    grid[80] = 2;
    expect(isSymmetric(grid, 'rot180')).toBe(true);
    expect(isSymmetric(grid, 'mirror')).toBe(false);
    expect(isSymmetric(grid, 'none')).toBe(true);
  });
});

describe('randomFullGrid', () => {
  it('returns a valid full grid', () => {
    const random = createRandom(3);
    for (let k = 0; k < 20; k++) expect(isComplete(randomFullGrid(random))).toBe(true);
  });

  it('is repeatable by seed and varies between seeds', () => {
    expect(randomFullGrid(createRandom(5))).toEqual(randomFullGrid(createRandom(5)));
    expect(randomFullGrid(createRandom(5))).not.toEqual(randomFullGrid(createRandom(6)));
  });
});

describe('removeClues', () => {
  const solution = randomFullGrid(createRandom(11));

  it.each(SYMMETRIES)('leaves a unique, %s-symmetric, minimal puzzle', (symmetry) => {
    const puzzle = removeClues(solution, createRandom(12), { symmetry });
    expect(puzzle.every((v, i) => v === 0 || v === solution[i])).toBe(true);
    expect(countSolutions(puzzle)).toBe(1);
    expect(isSymmetric(puzzle, symmetry)).toBe(true);
    for (const orbit of orbits(symmetry)) {
      if (puzzle[orbit[0]] === 0) continue;
      const fewer = [...puzzle];
      for (const i of orbit) fewer[i] = 0;
      expect(countSolutions(fewer)).toBe(2);
    }
  });

  it('defaults to half-turn symmetry', () => {
    expect(isSymmetric(removeClues(solution, createRandom(13)), 'rot180')).toBe(true);
  });

  it('keeps at least minClues clues', () => {
    for (const minClues of [30, 36, 45]) {
      const puzzle = removeClues(solution, createRandom(minClues), { minClues });
      const clues = puzzle.filter((v) => v !== 0).length;
      expect(clues).toBeGreaterThanOrEqual(minClues);
      expect(clues).toBeLessThanOrEqual(minClues + 1); // orbits hold one or two cells
      expect(countSolutions(puzzle)).toBe(1);
    }
  });

  it('does not mutate the solution', () => {
    const copy = [...solution];
    removeClues(solution, createRandom(14));
    expect(solution).toEqual(copy);
  });
});

describe('generatePuzzle', () => {
  it('returns matching puzzle and solution strings', () => {
    const random = createRandom(2026);
    for (let k = 0; k < 10; k++) {
      const { puzzle, solution, clues } = generatePuzzle(random);
      expect(puzzle).toMatch(/^[1-9.]{81}$/);
      expect(solution).toMatch(/^[1-9]{81}$/);
      expect([...puzzle].every((ch, i) => ch === '.' || ch === solution[i])).toBe(true);
      expect(clues).toBe(puzzle.replace(/\./g, '').length);
      expect(clues).toBeGreaterThanOrEqual(17);
      expect(countSolutions(parseGrid(puzzle))).toBe(1);
    }
  });

  it('is repeatable by seed', () => {
    expect(generatePuzzle(createRandom(9))).toEqual(generatePuzzle(createRandom(9)));
  });
});
