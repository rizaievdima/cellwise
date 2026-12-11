/**
 * Stats per level. A game counts as played when it is dealt (or restarted); a win adds its
 * time; a game left unfinished for a new one (or restarted) ends the current streak.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { DIFFICULTIES, type Difficulty } from '@/engine';

import { persistStorage } from './storage';

export interface LevelStats {
  played: number;
  won: number;
  /** Fastest win, or `null` before the first win. */
  bestMs: number | null;
  /** Sum of winning times, for the average. */
  totalWinMs: number;
  currentStreak: number;
  bestStreak: number;
}

export interface StatsState {
  levels: Record<Difficulty, LevelStats>;
}

export interface StatsActions {
  recordStart: (level: Difficulty) => void;
  /** Count a win; returns the best time before it. */
  recordWin: (level: Difficulty, timeMs: number) => { previousBestMs: number | null };
  /** A game ended without a win: the streak starts over. */
  recordLoss: (level: Difficulty) => void;
  reset: () => void;
}

export type StatsStore = StatsState & StatsActions;

export const emptyLevelStats: LevelStats = {
  played: 0,
  won: 0,
  bestMs: null,
  totalWinMs: 0,
  currentStreak: 0,
  bestStreak: 0,
};

export function emptyStats(): StatsState {
  return {
    levels: Object.fromEntries(DIFFICULTIES.map((d) => [d, { ...emptyLevelStats }])) as Record<
      Difficulty,
      LevelStats
    >,
  };
}

/** Average winning time, or `null` before the first win. */
export function averageMs(stats: LevelStats): number | null {
  return stats.won > 0 ? Math.round(stats.totalWinMs / stats.won) : null;
}

/** Share of played games won, 0–100, or `null` before the first game. */
export function winRate(stats: LevelStats): number | null {
  return stats.played > 0 ? Math.round((100 * stats.won) / stats.played) : null;
}

export const useStats = create<StatsStore>()(
  persist(
    (set, get) => {
      const update = (level: Difficulty, change: (s: LevelStats) => Partial<LevelStats>) =>
        set((state) => {
          const current = state.levels[level];
          return { levels: { ...state.levels, [level]: { ...current, ...change(current) } } };
        });

      return {
        ...emptyStats(),

        recordStart: (level) => update(level, (s) => ({ played: s.played + 1 })),

        recordWin: (level, timeMs) => {
          const previousBestMs = get().levels[level].bestMs;
          update(level, (s) => {
            const currentStreak = s.currentStreak + 1;
            return {
              won: s.won + 1,
              bestMs: s.bestMs === null ? timeMs : Math.min(s.bestMs, timeMs),
              totalWinMs: s.totalWinMs + timeMs,
              currentStreak,
              bestStreak: Math.max(s.bestStreak, currentStreak),
            };
          });
          return { previousBestMs };
        },

        recordLoss: (level) => update(level, () => ({ currentStreak: 0 })),

        reset: () => set(emptyStats()),
      };
    },
    {
      name: 'stats',
      version: 1,
      storage: persistStorage,
      partialize: ({ levels }) => ({ levels }),
    },
  ),
);
