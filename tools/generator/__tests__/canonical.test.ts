import { CELLS, parseGrid, serializeGrid } from '../../../src/engine/board';
import { countSolutions, solve } from '../../../src/engine/solver';
import { EASY, INKALA } from '../../../src/engine/__tests__/fixtures';
import { canonicalForm } from '../canonical';
import { generatePuzzle } from '../generate';
import { createRandom, shuffle, type Random } from '../random';

/** A random validity-preserving move, applied the same way to every grid passed to it. */
function randomMove(random: Random) {
  const order = () =>
    shuffle([0, 1, 2], random).flatMap((band) =>
      shuffle([0, 1, 2], random).map((k) => band * 3 + k),
    );
  const rows = order();
  const cols = order();
  const labels = [0, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], random)];
  const transpose = random() < 0.5;
  return (text: string): string => {
    const g = parseGrid(text);
    const out = Array.from({ length: CELLS }, (_, i) => {
      const r = rows[Math.floor(i / 9)];
      const c = cols[i % 9];
      return labels[transpose ? g[c * 9 + r] : g[r * 9 + c]];
    });
    return serializeGrid(out);
  };
}

/** Rows shifted by 3 within a band and by 1 between bands: many symmetries. */
const PATTERN = serializeGrid(
  Array.from({ length: CELLS }, (_, i) => {
    const r = Math.floor(i / 9);
    return (((r % 3) * 3 + Math.floor(r / 3) + (i % 9)) % 9) + 1;
  }),
);

describe('canonicalForm', () => {
  it('is the same for every disguise of a puzzle', () => {
    const random = createRandom(31);
    for (const { puzzle, solution } of [EASY, INKALA, generatePuzzle(createRandom(32))]) {
      const form = canonicalForm(puzzle, solution);
      for (let k = 0; k < 8; k++) {
        const move = randomMove(random);
        expect(canonicalForm(move(puzzle), move(solution))).toBe(form);
      }
    }
  });

  it('handles a solution with many symmetries', () => {
    const random = createRandom(33);
    const puzzle = [...PATTERN].map((ch) => (random() < 0.6 ? '.' : ch)).join('');
    const form = canonicalForm(puzzle, PATTERN);
    for (let k = 0; k < 8; k++) {
      const move = randomMove(random);
      expect(canonicalForm(move(puzzle), move(PATTERN))).toBe(form);
    }
  });

  it('returns an equivalent puzzle with the same clue count and a unique solution', () => {
    const form = canonicalForm(EASY.puzzle, EASY.solution);
    expect(form).toMatch(/^[1-9.]{81}$/);
    expect(form.replace(/\./g, '').length).toBe(EASY.puzzle.replace(/0/g, '').length);
    expect(countSolutions(form)).toBe(1);
    // Already canonical: stays as it is.
    expect(canonicalForm(form, solve(form)!)).toBe(form);
  });

  it('tells different puzzles apart', () => {
    const random = createRandom(34);
    const forms = new Set<string>();
    for (let k = 0; k < 30; k++) {
      const { puzzle, solution } = generatePuzzle(random);
      forms.add(canonicalForm(puzzle, solution));
    }
    expect(forms.size).toBe(30);
  });

  it('tells apart two puzzles that share a solution', () => {
    const solution = EASY.solution;
    const a = EASY.puzzle;
    const b = a.slice(0, 2) + '0' + a.slice(3, 80) + solution[80];
    expect(canonicalForm(a, solution)).not.toBe(canonicalForm(b, solution));
  });
});
