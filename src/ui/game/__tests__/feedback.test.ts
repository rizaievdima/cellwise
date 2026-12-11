import { BOXES, COLS, ROWS, erase, newGame, setDigit, undo, type GameState } from '@/engine';
import { EASY } from '@/engine/__tests__/fixtures';

import { WAVE_STEP_MS, moveFeedback, waveDelays } from '../feedback';

const start = () => newGame(EASY.puzzle, EASY.solution);
const right = (i: number) => Number(EASY.solution[i]);
const empty = (cells: readonly number[]) => cells.filter((i) => EASY.puzzle[i] === '0');

/** Fill the given cells with their right digits. */
function fill(game: GameState, cells: readonly number[]): GameState {
  return cells.reduce((g, i) => setDigit(g, i, right(i)), game);
}

// EASY row 0: . . 3 | . 2 . | 6 . .   solution 4 8 3 9 2 1 6 5 7
describe('moveFeedback', () => {
  it('reports a placed digit', () => {
    const before = start();
    expect(moveFeedback(before, setDigit(before, 0, 4))).toEqual({
      placed: 0,
      mistake: false,
      completed: [],
      solved: false,
    });
  });

  it('reports a mistake', () => {
    const before = start();
    expect(moveFeedback(before, setDigit(before, 0, 5))).toEqual({
      placed: null,
      mistake: true,
      completed: [],
      solved: false,
    });
  });

  it('lists the cells of a completed row', () => {
    const before = fill(start(), empty(ROWS[0]).slice(1));
    const last = empty(ROWS[0])[0];
    const feedback = moveFeedback(before, setDigit(before, last, right(last)))!;
    expect(feedback.placed).toBe(last);
    expect(feedback.completed).toEqual([...ROWS[0]]);
  });

  it('lists a row, column and box completed at once, each cell once', () => {
    const units = [ROWS[0], COLS[0], BOXES[0]];
    const cells = [...new Set(units.flatMap((u) => empty(u)))].filter((i) => i !== 0);
    const before = fill(start(), cells);
    const feedback = moveFeedback(before, setDigit(before, 0, 4))!;
    expect(new Set(feedback.completed)).toEqual(new Set(units.flat()));
    expect(feedback.completed).toHaveLength(new Set(units.flat()).size);
  });

  it('reports the solving move', () => {
    const cells = empty([...Array(81).keys()]);
    const before = fill(start(), cells.slice(1));
    const feedback = moveFeedback(before, setDigit(before, cells[0], right(cells[0])))!;
    expect(feedback.solved).toBe(true);
    expect(feedback.completed.length).toBeGreaterThan(0);
  });

  it('ignores no change, erase, undo, notes and another puzzle', () => {
    const game = setDigit(start(), 0, 5);
    expect(moveFeedback(game, game)).toBeNull();
    expect(moveFeedback(game, erase(game, 0))).toBeNull();
    expect(moveFeedback(game, undo(game))).toBeNull();
    expect(moveFeedback(undefined, game)).toBeNull();
    expect(moveFeedback(game, newGame(EASY.puzzle, EASY.solution))).toBeNull();
  });
});

describe('waveDelays', () => {
  it('spreads out from the placed cell, one step per cell away', () => {
    const delays = waveDelays(4, ROWS[0]);
    expect(delays.get(4)).toBe(0);
    expect(delays.get(3)).toBe(WAVE_STEP_MS);
    expect(delays.get(0)).toBe(4 * WAVE_STEP_MS);
    expect(delays.get(8)).toBe(4 * WAVE_STEP_MS);
    expect(waveDelays(0, BOXES[0]).get(20)).toBe(2 * WAVE_STEP_MS);
  });
});
