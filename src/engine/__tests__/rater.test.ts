import { indexOf, parseGrid, serializeGrid } from '../board';
import { TECHNIQUES } from '../human';
import { DIFFICULTIES, TECHNIQUE_LEVEL, ratePuzzle } from '../rater';
import { solve } from '../solver';
import { EASY, EMPTY, INKALA, TECHNIQUE_GRIDS } from './fixtures';

describe('technique levels', () => {
  it('tries techniques level by level, easiest first', () => {
    const ranks = TECHNIQUES.map((t) => DIFFICULTIES.indexOf(t.level));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('matches the levels in CLAUDE.md', () => {
    expect(TECHNIQUE_LEVEL).toEqual({
      hiddenSingle: 'easy',
      nakedSingle: 'easy',
      pointingPair: 'medium',
      nakedPair: 'medium',
      hiddenPair: 'medium',
      boxLineReduction: 'hard',
      nakedTriple: 'hard',
      hiddenTriple: 'hard',
      xWing: 'hard',
      xyWing: 'expert',
      swordfish: 'expert',
      simpleColoring: 'expert',
    });
  });
});

describe('ratePuzzle', () => {
  it('rates a singles-only puzzle as easy and returns its solution', () => {
    const rating = ratePuzzle(EASY.puzzle)!;
    expect(rating.difficulty).toBe('easy');
    expect(['hiddenSingle', 'nakedSingle']).toContain(rating.hardest);
    expect(serializeGrid(rating.solution)).toBe(EASY.solution);
  });

  it.each([
    ['pointingPair', 'medium'],
    ['nakedPair', 'medium'],
    ['hiddenPair', 'medium'],
    ['boxLineReduction', 'hard'],
    ['hiddenTriple', 'hard'],
    ['xWing', 'hard'],
    ['xyWing', 'expert'],
    ['simpleColoringWrap', 'expert'],
    ['simpleColoringTrap', 'expert'],
  ] as const)('rates the %s grid as %s', (grid, level) => {
    const rating = ratePuzzle(TECHNIQUE_GRIDS[grid])!;
    expect(rating.difficulty).toBe(level);
    expect(TECHNIQUE_LEVEL[rating.hardest]).toBe(level);
  });

  it('names the hardest technique and counts every step', () => {
    const rating = ratePuzzle(TECHNIQUE_GRIDS.xWing)!;
    expect(rating.hardest).toBe('xWing');
    const total = Object.values(rating.uses).reduce((a, b) => a + b, 0);
    expect(total).toBe(rating.steps.length);
    expect(rating.uses.xWing).toBeGreaterThan(0);
  });

  it('returns the same solution as the backtracking solver', () => {
    for (const puzzle of Object.values(TECHNIQUE_GRIDS)) {
      expect(ratePuzzle(puzzle)!.solution).toEqual(solve(puzzle));
    }
  });

  it('rejects a puzzle that needs more than these techniques', () => {
    expect(ratePuzzle(INKALA.puzzle)).toBeNull();
  });

  it('rejects puzzles with several solutions', () => {
    expect(ratePuzzle(EMPTY)).toBeNull();
    const grid = parseGrid(EASY.solution);
    for (const [r, c] of [
      [0, 1],
      [0, 6],
      [1, 1],
      [1, 6],
    ]) {
      grid[indexOf(r, c)] = 0;
    }
    expect(ratePuzzle(grid)).toBeNull();
  });

  it('rejects clashing givens and grids with nothing to solve', () => {
    const clash = parseGrid(EASY.puzzle);
    clash[0] = 3; // 3 is a given at cell 2
    expect(ratePuzzle(clash)).toBeNull();
    expect(ratePuzzle(EASY.solution)).toBeNull();
  });
});
