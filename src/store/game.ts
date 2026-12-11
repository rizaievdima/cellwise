/**
 * The game in progress: engine state, selection, notes mode and the play clock. Saved to MMKV
 * after every change, so a game survives an app restart. Moves go through the pure engine
 * functions in `@/engine`.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  erase,
  isLocked,
  isSolved,
  newGame,
  serializeGrid,
  setDigit,
  toggleNote,
  undo,
  type Difficulty,
  type GameState,
} from '@/engine';
import { pickPuzzle, type PuzzleEntry } from '@/puzzles';

import { useStats } from './stats';
import { PRICES, useWallet } from './wallet';
import { persistStorage } from './storage';

/** Mistakes that end the game while the limit is on (Settings). */
export const MISTAKE_LIMIT = 3;

/** How a won game ended, for the win screen. */
export interface WinResult {
  timeMs: number;
  /** Best time of the level before this win, or `null` if this is the first. */
  previousBestMs: number | null;
}

/** A first win, or faster than the previous best. */
export function isNewBest(result: WinResult): boolean {
  return result.previousBestMs === null || result.timeMs < result.previousBestMs;
}

export interface GameSession {
  puzzleId: string;
  level: Difficulty;
  game: GameState;
  /** Play time counted before `runningSince`. */
  elapsedMs: number;
  /** When the clock last started (epoch ms), or `null` while it is stopped. */
  runningSince: number | null;
  hintsUsed: number;
  /** Second chances taken: each allows one more mistake. Missing in older saves = 0. */
  extraLives?: number;
  /** Set once the board is solved. */
  result?: WinResult;
}

export interface GameStoreState {
  session: GameSession | null;
  /** Selected cell index, or `null`. */
  selected: number | null;
  /** Digit keys write pencil notes instead of digits. */
  notesMode: boolean;
  /** Paused by the player (the grid is hidden until they resume). */
  paused: boolean;
  /** Puzzle ids already dealt, so a new game picks a fresh one. */
  played: string[];
}

export interface GameActions {
  /** Deal an unplayed puzzle of the level. The clock starts when the game screen shows it. */
  newGame: (level: Difficulty, random?: () => number) => void;
  /** Start this exact puzzle. */
  start: (level: Difficulty, entry: PuzzleEntry) => void;
  /** The same puzzle from the start: board, mistakes, time and hints reset. */
  restart: () => void;
  select: (i: number | null) => void;
  /** A digit key: a digit or a note in the selected cell, depending on notes mode. */
  input: (d: number, now?: number) => void;
  eraseSelected: () => void;
  undoMove: () => void;
  toggleNotesMode: () => void;
  pause: () => void;
  resume: () => void;
  /** Reveal the correct digit in the selected cell, paid from the wallet. False if not done. */
  hint: (now?: number) => boolean;
  /**
   * Once mistakes are used up: one more allowed, keeping the board as it is. Paid from the
   * wallet. False if not done.
   */
  secondChance: () => boolean;
  /** The game screen runs the clock while it is in front, the app is active and not paused. */
  stopClock: (now?: number) => void;
  startClock: (now?: number) => void;
}

export type GameStore = GameStoreState & GameActions;

/** Mistakes this game may take: the limit plus one per second chance. */
export function mistakeAllowance(session: GameSession): number {
  return MISTAKE_LIMIT + (session.extraLives ?? 0);
}

/** The mistake limit is on and used up: the game waits on the three-mistakes sheet. */
export function isOutOfMistakes(session: GameSession, limitOn: boolean): boolean {
  return limitOn && !isSolved(session.game) && session.game.mistakes >= mistakeAllowance(session);
}

/** Play time so far, counting the running stretch up to `now`. */
export function elapsedOf(session: GameSession, now = Date.now()): number {
  const running = session.runningSince === null ? 0 : Math.max(0, now - session.runningSince);
  return session.elapsedMs + running;
}

function stopped(session: GameSession, now: number): GameSession {
  if (session.runningSince === null) return session;
  return { ...session, elapsedMs: elapsedOf(session, now), runningSince: null };
}

/** Apply a new engine state. Solving the board stops the clock for good and counts the win. */
function withGame(session: GameSession, game: GameState, now: number): GameSession {
  if (game === session.game) return session;
  const next = { ...session, game };
  if (!isSolved(game)) return next;
  const done = stopped(next, now);
  const { previousBestMs } = useStats.getState().recordWin(done.level, done.elapsedMs);
  return { ...done, result: { timeMs: done.elapsedMs, previousBestMs } };
}

/** Stats for a new attempt: the game it replaces, if unfinished, ends the streak. */
function countStart(previous: GameSession | null, level: Difficulty): void {
  const stats = useStats.getState();
  if (previous && !isSolved(previous.game)) stats.recordLoss(previous.level);
  stats.recordStart(level);
}

function freshSession(level: Difficulty, entry: PuzzleEntry): GameSession {
  return {
    puzzleId: entry.id,
    level,
    game: newGame(entry.p, entry.s),
    elapsedMs: 0,
    runningSince: null,
    hintsUsed: 0,
  };
}

/** The puzzle and solution strings a game started from. */
export function entryOf(session: GameSession): PuzzleEntry {
  const { board, solution } = session.game;
  return {
    id: session.puzzleId,
    p: serializeGrid(board.values.map((v, i) => (board.givens[i] ? v : 0))),
    s: serializeGrid(solution),
  };
}

export const initialGameState: GameStoreState = {
  session: null,
  selected: null,
  notesMode: false,
  paused: false,
  played: [],
};

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialGameState,

      newGame: (level, random) => {
        get().start(level, pickPuzzle(level, new Set(get().played), random));
      },

      start: (level, entry) => {
        countStart(get().session, level);
        set((s) => ({
          session: freshSession(level, entry),
          selected: null,
          notesMode: false,
          paused: false,
          played: s.played.includes(entry.id) ? s.played : [...s.played, entry.id],
        }));
      },

      restart: () => {
        const { session } = get();
        if (!session) return;
        countStart(session, session.level);
        set({
          session: freshSession(session.level, entryOf(session)),
          selected: null,
          paused: false,
        });
      },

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

      pause: () => set({ paused: true }),

      resume: () => set({ paused: false }),

      hint: (now = Date.now()) => {
        const { session, selected } = get();
        if (!session || selected === null || isLocked(session.game, selected)) return false;
        if (!useWallet.getState().spend(PRICES.hint)) return false;
        const game = setDigit(session.game, selected, session.game.solution[selected]);
        set({ session: { ...withGame(session, game, now), hintsUsed: session.hintsUsed + 1 } });
        return true;
      },

      secondChance: () => {
        const { session } = get();
        if (!session || !isOutOfMistakes(session, true)) return false;
        if (!useWallet.getState().spend(PRICES.secondChance)) return false;
        set({ session: { ...session, extraLives: (session.extraLives ?? 0) + 1 } });
        return true;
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
    }),
    {
      name: 'game',
      version: 1,
      storage: persistStorage,
      // Saved with the clock stopped at the moment of saving: a restart then resumes from the
      // last change, and time with the app closed never counts.
      partialize: ({ session, selected, notesMode, paused, played }) => ({
        session: session && stopped(session, Date.now()),
        selected,
        notesMode,
        paused,
        played,
      }),
    },
  ),
);
