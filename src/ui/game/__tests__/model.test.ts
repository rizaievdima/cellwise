import { newGame, setDigit, toggleNote } from '@/engine';
import { EASY } from '@/engine/__tests__/fixtures';

import { cellLabel, cellViews, formatTime, mistakesText, remainingCounts } from '../model';

const ALL = { peers: true, sameDigit: true };
const NONE = { peers: false, sameDigit: false };

// EASY row 0: . . 3 | . 2 . | 6 . .   solution 4 8 3 9 2 1 6 5 7
function sample() {
  let game = newGame(EASY.puzzle, EASY.solution);
  game = setDigit(game, 0, 4); // correct
  game = setDigit(game, 1, 9); // wrong (8)
  game = toggleNote(game, 3, 9);
  game = toggleNote(game, 3, 5);
  return game;
}

describe('cellViews', () => {
  it('tells givens, entries, mistakes, notes and empty cells apart', () => {
    const views = cellViews(sample(), null, ALL);
    expect(views[2]).toMatchObject({ kind: 'given', value: 3 });
    expect(views[0]).toMatchObject({ kind: 'entry', value: 4 });
    expect(views[1]).toMatchObject({ kind: 'error', value: 9, highlight: 'error' });
    expect(views[3]).toMatchObject({ kind: 'notes', value: 0, notes: (1 << 8) | (1 << 4) });
    expect(views[5]).toMatchObject({ kind: 'empty', value: 0, notes: 0, highlight: 'none' });
  });

  it('highlights the selection, its peers and its digit', () => {
    // Select the given 3 at (0, 2).
    const game = sample();
    const views = cellViews(game, 2, ALL);
    expect(views[2].highlight).toBe('selected');
    expect(views[20].highlight).toBe('peer'); // same box
    expect(views[8].highlight).toBe('peer'); // same row
    expect(views[74].highlight).toBe('peer'); // same column (8, 2)
    expect(views[40].highlight).toBe('none');
    const otherThree = game.board.values.findIndex((v, i) => v === 3 && i !== 2);
    expect(views[otherThree].highlight).toBe('sameDigit');
  });

  it('keeps the error colour on a peer and the selection colour above all', () => {
    const views = cellViews(sample(), 0, ALL);
    expect(views[1].highlight).toBe('error');
    expect(cellViews(sample(), 1, ALL)[1].highlight).toBe('selected');
  });

  it('can turn peer and same-digit highlights off', () => {
    const views = cellViews(sample(), 2, NONE);
    expect(views.filter((v) => v.highlight === 'peer' || v.highlight === 'sameDigit')).toEqual([]);
    expect(views[2].highlight).toBe('selected');
  });

  it('does not highlight same digits for an empty selection', () => {
    const views = cellViews(sample(), 5, ALL);
    expect(views.some((v) => v.highlight === 'sameDigit')).toBe(false);
  });
});

describe('remainingCounts', () => {
  it('counts givens and correct entries, not mistakes', () => {
    const fresh = remainingCounts(newGame(EASY.puzzle, EASY.solution));
    const after = remainingCounts(sample());
    expect(after[4]).toBe(fresh[4] - 1);
    expect(after[9]).toBe(fresh[9]);
    expect(fresh.slice(1).reduce((a, b) => a + b, 0)).toBe(
      [...EASY.puzzle].filter((ch) => ch === '0').length,
    );
  });

  it('reaches zero when a digit is complete', () => {
    expect(remainingCounts(newGame(EASY.solution, EASY.solution)).slice(1)).toEqual(
      new Array(9).fill(0),
    );
  });
});

describe('formatTime', () => {
  it.each([
    [0, '00:00'],
    [999, '00:00'],
    [7 * 60_000 + 42_000, '07:42'],
    [59 * 60_000 + 59_999, '59:59'],
    [3_600_000 + 7 * 60_000 + 5_000, '1:07:05'],
    [-5, '00:00'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatTime(ms)).toBe(text);
  });
});

describe('mistakesText', () => {
  it('counts against the limit or on its own', () => {
    expect(mistakesText(1, 3)).toBe('1 of 3 mistakes');
    expect(mistakesText(0, null)).toBe('0 mistakes');
    expect(mistakesText(1, null)).toBe('1 mistake');
    expect(mistakesText(4, null)).toBe('4 mistakes');
  });
});

describe('cellLabel', () => {
  it('reads out position and contents', () => {
    const views = cellViews(sample(), null, ALL);
    expect(cellLabel(2, views[2])).toBe('Row 1, column 3, 3');
    expect(cellLabel(1, views[1])).toBe('Row 1, column 2, 9, wrong');
    expect(cellLabel(3, views[3])).toBe('Row 1, column 4, notes 5 9');
    expect(cellLabel(80, views[80])).toBe('Row 9, column 9, empty');
  });
});
