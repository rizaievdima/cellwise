import { DIFFICULTIES, ratePuzzle } from '../../../src/engine/rater';
import { countSolutions } from '../../../src/engine/solver';
import { LEVEL_PLANS, buildBank, buildLevel, levelSeed } from '../bank';
import { canonicalForm } from '../canonical';
import { createRandom } from '../random';
import { isSymmetric } from '../symmetry';
import { parseGrid } from '../../../src/engine/board';

describe('buildBank', () => {
  const bank = buildBank({ count: 3, seed: 1 });

  it('fills every level', () => {
    for (const level of DIFFICULTIES) expect(bank[level].puzzles).toHaveLength(3);
  });

  it('rates every puzzle at its level, with its solution', () => {
    for (const level of DIFFICULTIES) {
      for (const { p, s, hardest } of bank[level].puzzles) {
        const rating = ratePuzzle(p)!;
        expect(rating.difficulty).toBe(level);
        expect(rating.hardest).toBe(hardest);
        expect(rating.solution.join('')).toBe(s);
        expect(countSolutions(p)).toBe(1);
        expect(isSymmetric(parseGrid(p), 'rot180')).toBe(true);
      }
    }
  });

  it('keeps the clue floor of each level', () => {
    for (const level of DIFFICULTIES) {
      for (const { p, clues } of bank[level].puzzles) {
        expect(clues).toBe(p.replace(/\./g, '').length);
        expect(clues).toBeGreaterThanOrEqual(LEVEL_PLANS[level].minClues[0]);
      }
    }
  });

  it('holds no puzzle twice, in any disguise', () => {
    const all = DIFFICULTIES.flatMap((level) => bank[level].puzzles);
    expect(new Set(all.map(({ p, s }) => canonicalForm(p, s))).size).toBe(all.length);
  });

  it('is repeatable by seed', () => {
    const again = buildBank({ count: 3, seed: 1 });
    expect(again.easy.puzzles).toEqual(bank.easy.puzzles);
    expect(again.hard.puzzles).toEqual(bank.hard.puzzles);
    expect(buildBank({ count: 3, seed: 2 }).easy.puzzles).not.toEqual(bank.easy.puzzles);
  });

  it('reports progress', () => {
    const calls: string[] = [];
    buildBank({
      count: 1,
      seed: 3,
      onProgress: (level, found) => calls.push(`${level}:${found}`),
    });
    expect(calls).toEqual(['easy:1', 'medium:1', 'hard:1', 'expert:1']);
  });
});

describe('buildLevel', () => {
  it('skips puzzles already in the bank', () => {
    const seen = new Set<string>();
    const first = buildLevel('medium', { count: 4, random: createRandom(5), seen });
    const second = buildLevel('medium', { count: 4, random: createRandom(5), seen });
    expect(second.duplicates).toBeGreaterThanOrEqual(4);
    const firstSet = new Set(first.puzzles.map((x) => x.p));
    for (const x of second.puzzles) expect(firstSet.has(x.p)).toBe(false);
    expect(seen.size).toBe(8);
  });

  it('gives up after maxTried candidates', () => {
    expect(() => buildLevel('hard', { count: 5, random: createRandom(6), maxTried: 10 })).toThrow(
      /hard: found \d of 5 in 10 candidates/,
    );
  });

  it('uses the plan it is given', () => {
    const { puzzles } = buildLevel('easy', {
      count: 3,
      random: createRandom(7),
      plan: { minClues: [40, 40] },
      symmetry: 'mirror',
    });
    for (const { p, clues } of puzzles) {
      expect(clues).toBeGreaterThanOrEqual(40);
      expect(isSymmetric(parseGrid(p), 'mirror')).toBe(true);
    }
  });
});

describe('levelSeed', () => {
  it('differs per level and per seed', () => {
    const seeds = DIFFICULTIES.flatMap((level) => [levelSeed(1, level), levelSeed(2, level)]);
    expect(new Set(seeds).size).toBe(seeds.length);
    expect(levelSeed(1, 'hard')).toBe(levelSeed(1, 'hard'));
  });
});
