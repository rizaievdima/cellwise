import { EASY } from '@/engine/__tests__/fixtures';
import { getPuzzles, type PuzzleEntry } from '@/puzzles';

import { elapsedOf, entryOf, initialGameState, useGame } from '../game';
import { getStorage } from '../storage';

const ENTRY: PuzzleEntry = { id: 'easy-0001', p: EASY.puzzle, s: EASY.solution };
const T0 = 1_000_000;

function startEasy() {
  useGame.getState().start('easy', ENTRY);
}

const session = () => useGame.getState().session!;

function stored() {
  const raw = getStorage().getString('game');
  return raw ? JSON.parse(raw) : undefined;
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

beforeEach(() => {
  useGame.setState(initialGameState);
  getStorage().remove('game');
});

describe('starting games', () => {
  it('starts a puzzle with the clock stopped', () => {
    startEasy();
    const { selected, notesMode, paused, played } = useGame.getState();
    expect(session()).toMatchObject({ puzzleId: 'easy-0001', level: 'easy', hintsUsed: 0 });
    expect(session().runningSince).toBeNull();
    expect(session().elapsedMs).toBe(0);
    expect({ selected, notesMode, paused, played }).toEqual({
      selected: null,
      notesMode: false,
      paused: false,
      played: ['easy-0001'],
    });
  });

  it('deals an unplayed puzzle of the level and remembers it', () => {
    const all = getPuzzles('hard');
    useGame.setState({ played: all.slice(1).map((e) => e.id) });
    useGame.getState().newGame('hard', () => 0);
    expect(session().puzzleId).toBe(all[0].id);
    expect(session().level).toBe('hard');
    expect(useGame.getState().played).toHaveLength(all.length);
  });

  it('does not record a puzzle twice', () => {
    startEasy();
    startEasy();
    expect(useGame.getState().played).toEqual(['easy-0001']);
  });

  it('restarts the same puzzle from scratch', () => {
    startEasy();
    const { select, input, hint, startClock } = useGame.getState();
    startClock(T0);
    select(0);
    input(5, T0);
    select(1);
    hint(T0);
    useGame.getState().pause();
    useGame.getState().restart();
    expect(session().game.board.values.join('')).toBe(EASY.puzzle);
    expect(session()).toMatchObject({ elapsedMs: 0, runningSince: null, hintsUsed: 0 });
    expect(session().game.mistakes).toBe(0);
    expect(useGame.getState().paused).toBe(false);
  });

  it('recovers the puzzle and solution a game started from', () => {
    startEasy();
    useGame.getState().select(0);
    useGame.getState().input(4);
    expect(entryOf(session())).toEqual({
      id: 'easy-0001',
      p: EASY.puzzle.replace(/0/g, '.'),
      s: EASY.solution,
    });
  });
});

describe('moves', () => {
  it('places digits in the selected cell and counts mistakes', () => {
    startEasy();
    const { select, input } = useGame.getState();
    input(4); // nothing selected
    expect(session().game.board.values[0]).toBe(0);
    select(0);
    input(5);
    expect(session().game.mistakes).toBe(1);
    input(4);
    expect(session().game.board.values[0]).toBe(4);
  });

  it('writes notes in notes mode', () => {
    startEasy();
    const { select, input, toggleNotesMode } = useGame.getState();
    select(0);
    toggleNotesMode();
    input(4);
    input(7);
    const { board } = session().game;
    expect(board.values[0]).toBe(0);
    expect(board.notes[0]).toBe((1 << 3) | (1 << 6));
  });

  it('erases and undoes', () => {
    startEasy();
    const { select, input, eraseSelected, undoMove } = useGame.getState();
    select(0);
    input(5);
    eraseSelected();
    expect(session().game.board.values[0]).toBe(0);
    undoMove();
    expect(session().game.board.values[0]).toBe(5);
    expect(session().game.mistakes).toBe(1);
  });

  it('reveals the selected cell for a hint', () => {
    startEasy();
    const { select, hint } = useGame.getState();
    hint(); // nothing selected
    select(2); // a given
    hint();
    expect(session().hintsUsed).toBe(0);
    select(0);
    hint();
    expect(session().game.board.values[0]).toBe(4);
    expect(session().hintsUsed).toBe(1);
    expect(session().game.mistakes).toBe(0);
  });
});

describe('clock', () => {
  it('counts only between start and stop', () => {
    startEasy();
    const { stopClock, startClock } = useGame.getState();
    startClock(T0);
    expect(elapsedOf(session(), T0 + 5_000)).toBe(5_000);
    stopClock(T0 + 5_000);
    expect(elapsedOf(session(), T0 + 60_000)).toBe(5_000);
    startClock(T0 + 60_000);
    startClock(T0 + 70_000); // already running: ignored
    expect(elapsedOf(session(), T0 + 62_000)).toBe(7_000);
  });

  it('never counts negative time when "now" lags behind the start', () => {
    startEasy();
    useGame.getState().startClock(T0);
    expect(elapsedOf(session(), T0 - 1_000)).toBe(0);
  });

  it('stops for good once the board is solved', () => {
    startEasy();
    useGame.getState().startClock(T0);
    fillAllBut(0);
    const { select, input, undoMove, startClock } = useGame.getState();
    select(0);
    input(4, T0 + 90_000);
    expect(session().runningSince).toBeNull();
    expect(session().elapsedMs).toBe(90_000);
    undoMove();
    startClock(T0 + 100_000);
    input(4);
    expect(session().game.board.values[0]).toBe(4);
    expect(session().runningSince).toBeNull();
  });

  it('pauses and resumes', () => {
    startEasy();
    useGame.getState().pause();
    expect(useGame.getState().paused).toBe(true);
    useGame.getState().resume();
    expect(useGame.getState().paused).toBe(false);
  });
});

describe('autosave', () => {
  it('writes the game to MMKV after every move', () => {
    startEasy();
    useGame.getState().select(0);
    useGame.getState().input(5);
    const saved = stored();
    expect(saved.version).toBe(1);
    expect(saved.state.session.game.board.values[0]).toBe(5);
    expect(saved.state.session.game.mistakes).toBe(1);
    expect(saved.state.played).toEqual(['easy-0001']);
    expect(Object.keys(saved.state).sort()).toEqual(
      ['notesMode', 'paused', 'played', 'selected', 'session'].sort(),
    );
  });

  it('saves with the clock stopped and the time so far', () => {
    jest.spyOn(Date, 'now').mockReturnValue(T0 + 42_000);
    startEasy();
    useGame.getState().startClock(T0);
    useGame.getState().select(0);
    expect(stored().state.session).toMatchObject({ runningSince: null, elapsedMs: 42_000 });
    expect(session().runningSince).toBe(T0); // the live clock keeps running
    jest.restoreAllMocks();
  });

  it('restores the game after an app restart', async () => {
    startEasy();
    useGame.getState().select(0);
    useGame.getState().input(4);
    useGame.getState().toggleNotesMode();
    const saved = getStorage().getString('game')!;

    useGame.setState(initialGameState);
    getStorage().set('game', saved);
    await useGame.persist.rehydrate();

    const { selected, notesMode } = useGame.getState();
    expect(session().game.board.values[0]).toBe(4);
    expect(session().puzzleId).toBe('easy-0001');
    expect(session().runningSince).toBeNull();
    expect({ selected, notesMode }).toEqual({ selected: 0, notesMode: true });
  });
});
