import { DIFFICULTIES } from '@/engine';
import { findPuzzle, getPuzzles, levelOfId, pickPuzzle, puzzleId } from '@/puzzles';

describe('puzzle ids', () => {
  it('numbers puzzles from 0001 within a level', () => {
    expect(puzzleId('easy', 0)).toBe('easy-0001');
    expect(puzzleId('expert', 1999)).toBe('expert-2000');
  });

  it('reads the level back from an id', () => {
    for (const level of DIFFICULTIES) expect(levelOfId(puzzleId(level, 41))).toBe(level);
    for (const bad of ['', 'easy', 'easy-12', 'tricky-0001', 'EASY-0001', 'easy-0001x']) {
      expect(levelOfId(bad)).toBeNull();
    }
  });
});

describe('getPuzzles', () => {
  it.each(DIFFICULTIES)('loads %s puzzles in id order', (level) => {
    const puzzles = getPuzzles(level);
    expect(puzzles.length).toBeGreaterThan(0);
    puzzles.forEach((entry, i) => expect(entry.id).toBe(puzzleId(level, i)));
    expect(puzzles[0].p).toMatch(/^[1-9.]{81}$/);
    expect(puzzles[0].s).toMatch(/^[1-9]{81}$/);
  });

  it('loads each level once', () => {
    expect(getPuzzles('hard')).toBe(getPuzzles('hard'));
  });
});

describe('findPuzzle', () => {
  it('finds a puzzle by id', () => {
    const entry = getPuzzles('medium')[9];
    expect(findPuzzle(entry.id)).toBe(entry);
  });

  it('returns undefined for unknown ids', () => {
    const count = getPuzzles('easy').length;
    for (const id of ['easy-0000', puzzleId('easy', count), 'tricky-0001', 'nonsense']) {
      expect(findPuzzle(id)).toBeUndefined();
    }
  });
});

describe('pickPuzzle', () => {
  const all = getPuzzles('expert');

  it('picks an unplayed puzzle of the level', () => {
    const played = new Set(all.slice(0, all.length - 2).map((x) => x.id));
    for (let k = 0; k < 20; k++) {
      const entry = pickPuzzle('expert', played);
      expect(played.has(entry.id)).toBe(false);
      expect(levelOfId(entry.id)).toBe('expert');
    }
  });

  it('picks any puzzle once all are played', () => {
    const played = new Set(all.map((x) => x.id));
    expect(all).toContain(pickPuzzle('expert', played));
  });

  it('uses the given random source', () => {
    expect(pickPuzzle('expert', new Set(), () => 0)).toBe(all[0]);
    expect(pickPuzzle('expert', new Set(), () => 0.9999)).toBe(all[all.length - 1]);
    expect(pickPuzzle('expert', new Set([all[0].id]), () => 0)).toBe(all[1]);
  });
});
