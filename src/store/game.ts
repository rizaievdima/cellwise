/**
 * The game in progress: engine state, selection, notes mode and the play clock.
 * Moves go through the pure engine functions in `@/engine`.
 */
import { create } from 'zustand';

import {
  erase,
  isLocked,
  isSolved,
  newGame,
  setDigit,
  toggleNote,
  undo,
  type Difficulty,
  type GameState,
} from '@/engine';
import type { PuzzleEntry } from '@/puzzles';

/** Mistakes that end the game while the limit is on (Settings). */
export const MISTAKE_LIMIT = 3;

export interface GameSession {
  puzzleId: string;
  level: Difficulty;
  game: GameState;
  /** Play time counted before `runningSince`. */
  elapsedMs: number;
  /** When the clock last started (epoch ms), or `null` while it is stopped. */
  runningSince: number | null;
  hintsUsed: number;
}

export interface GameStoreState {
  session: GameSession | null;
  /** Selected cell index, or `null`. */
  selected: number | null;
  /** Digit keys write pencil notes instead of digits. */
  notesMode: boolean;
}

export interface GameActions {
  start: (level: Difficulty, entry: PuzzleEntry, now?: number) => void;
  select: (i: number | null) => void;
  /** A digit key: a digit or a note in the selected cell, depending on notes mode. */
  input: (d: number, now?: number) => void;
  eraseSelected: () => void;
  undoMove: () => void;
  toggleNotesMode: () => void;
  /** Reveal the correct digit in the selected cell. */
  hint: (now?: number) => void;
  stopClock: (now?: number) => void;
  startClock: (now?: number) => void;
}

export type GameStore = GameStoreState & GameActions;

/** Play time so far, counting the running stretch up to `now`. */
export function elapsedOf(session: GameSession, now = Date.now()): number {
  const running = session.runningSince === null ? 0 : Math.max(0, now - session.runningSince);
  return session.elapsedMs + running;
}

function stopped(session: GameSession, now: number): GameSession {
  if (session.runningSince === null) return session;
  return { ...session, elapsedMs: elapsedOf(session, now), runningSince: null };
}

/** Apply a new engine state; a solved board stops the clock for good. */
function withGame(session: GameSession, game: GameState, now: number): GameSession {
  if (game === session.game) return session;
  const next = { ...session, game };
  return isSolved(game) ? stopped(next, now) : next;
}

export const initialGameState: GameStoreState = { session: null, selected: null, notesMode: false };

export const useGame = create<GameStore>()((set, get) => ({
  ...initialGameState,

  start: (level, entry, now = Date.now()) =>
    set({
      session: {
        puzzleId: entry.id,
        level,
        game: newGame(entry.p, entry.s),
        elapsedMs: 0,
        runningSince: now,
        hintsUsed: 0,
      },
      selected: null,
      notesMode: false,
    }),

  select: (selected) => set({ selected }),

  input: (d, now = Date.now()) => {
    const { session, selected, notesMode } = get();
    if (!session || selected === null || isSolved(session.game)) return;
    const game = notesMode
      ? toggleNote(session.game, selected, d)
      : setDigit(session.game, selected, d);
    set({ session: withGame(session, game, now) });
  },

  eraseSelected: () => {
    const { session, selected } = get();
    if (!session || selected === null) return;
    set({ session: { ...session, game: erase(session.game, selected) } });
  },

  undoMove: () => {
    const { session } = get();
    if (!session || isSolved(session.game)) return;
    set({ session: { ...session, game: undo(session.game) } });
  },

  toggleNotesMode: () => set((s) => ({ notesMode: !s.notesMode })),

  hint: (now = Date.now()) => {
    const { session, selected } = get();
    if (!session || selected === null || isLocked(session.game, selected)) return;
    const game = setDigit(session.game, selected, session.game.solution[selected]);
    set({ session: { ...withGame(session, game, now), hintsUsed: session.hintsUsed + 1 } });
  },

  stopClock: (now = Date.now()) => {
    const { session } = get();
    if (session) set({ session: stopped(session, now) });
  },

  startClock: (now = Date.now()) => {
    const { session } = get();
    if (!session || session.runningSince !== null || isSolved(session.game)) return;
    set({ session: { ...session, runningSince: now } });
  },
}));
