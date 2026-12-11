import { EASY } from '@/engine/__tests__/fixtures';
import type { PuzzleEntry } from '@/puzzles';

import { elapsedOf, initialGameState, useGame } from '../game';

const ENTRY: PuzzleEntry = { id: 'easy-0001', p: EASY.puzzle, s: EASY.solution };
const T0 = 1_000_000;

function startEasy() {
  useGame.getState().start('easy', ENTRY, T0);
}

/** Fill every empty cell but `except` with the right digit. */
function fillAllBut(except: number) {
  const { input, select } = useGame.getState();
  [...EASY.puzzle].forEach((ch, i) => {
    if (ch !== '0' || i === except) return;
    select(i);
    input(Number(EASY.solution[i]), T0);
  });
}

beforeEach(() => useGame.setState(initialGameState));

describe('game store', () => {
  it('starts a game with the clock running', () => {
    startEasy();
    const { session, selected, notesMode } = useGame.getState();
    expect(session).toMatchObject({ puzzleId: 'easy-0001', level: 'easy', hintsUsed: 0 });
    expect(session!.runningSince).toBe(T0);
    expect(selected).toBeNull();
    expect(notesMode).toBe(false);
  });

  it('places digits in the selected cell and counts mistakes', () => {
    startEasy();
    const { select, input } = useGame.getState();
    input(4); // nothing selected
    expect(useGame.getState().session!.game.board.values[0]).toBe(0);
    select(0);
    input(5);
    expect(useGame.getState().session!.game.mistakes).toBe(1);
    input(4);
    expect(useGame.getState().session!.game.board.values[0]).toBe(4);
  });

  it('writes notes in notes mode', () => {
    startEasy();
    const { select, input, toggleNotesMode } = useGame.getState();
    select(0);
    toggleNotesMode();
    input(4);
    input(7);
    const { board } = useGame.getState().session!.game;
    expect(board.values[0]).toBe(0);
    expect(board.notes[0]).toBe((1 << 3) | (1 << 6));
  });

  it('erases and undoes', () => {
    startEasy();
    const { select, input, eraseSelected, undoMove } = useGame.getState();
    select(0);
    input(5);
    eraseSelected();
    expect(useGame.getState().session!.game.board.values[0]).toBe(0);
    undoMove();
    expect(useGame.getState().session!.game.board.values[0]).toBe(5);
    expect(useGame.getState().session!.game.mistakes).toBe(1);
  });

  it('reveals the selected cell for a hint', () => {
    startEasy();
    const { select, hint } = useGame.getState();
    hint(); // nothing selected
    select(2); // a given
    hint();
    expect(useGame.getState().session!.hintsUsed).toBe(0);
    select(0);
    hint();
    const { session } = useGame.getState();
    expect(session!.game.board.values[0]).toBe(4);
    expect(session!.hintsUsed).toBe(1);
    expect(session!.game.mistakes).toBe(0);
  });

  it('runs the clock only between start and stop', () => {
    startEasy();
    const { stopClock, startClock } = useGame.getState();
    expect(elapsedOf(useGame.getState().session!, T0 + 5_000)).toBe(5_000);
    stopClock(T0 + 5_000);
    expect(elapsedOf(useGame.getState().session!, T0 + 60_000)).toBe(5_000);
    startClock(T0 + 60_000);
    startClock(T0 + 70_000); // already running: ignored
    expect(elapsedOf(useGame.getState().session!, T0 + 62_000)).toBe(7_000);
  });

  it('never counts negative time when "now" lags behind the start', () => {
    startEasy();
    expect(elapsedOf(useGame.getState().session!, T0 - 1_000)).toBe(0);
  });

  it('stops the clock and freezes the board once solved', () => {
    startEasy();
    fillAllBut(0);
    const { select, input, undoMove, startClock } = useGame.getState();
    select(0);
    input(4, T0 + 90_000);
    let { session } = useGame.getState();
    expect(session!.runningSince).toBeNull();
    expect(session!.elapsedMs).toBe(90_000);
    undoMove();
    startClock(T0 + 100_000);
    input(4);
    session = useGame.getState().session;
    expect(session!.game.board.values[0]).toBe(4);
    expect(session!.runningSince).toBeNull();
  });
});
