import { getStorage } from '../storage';
import { averageMs, emptyLevelStats, useStats, winRate } from '../stats';

const level = () => useStats.getState().levels.medium;

beforeEach(() => useStats.getState().reset());

describe('stats store', () => {
  it('starts empty for every level', () => {
    for (const stats of Object.values(useStats.getState().levels)) {
      expect(stats).toEqual(emptyLevelStats);
    }
  });

  it('counts played games', () => {
    useStats.getState().recordStart('medium');
    useStats.getState().recordStart('medium');
    expect(level().played).toBe(2);
    expect(useStats.getState().levels.easy.played).toBe(0);
  });

  it('records wins: best and total time, streaks', () => {
    const { recordStart, recordWin } = useStats.getState();
    recordStart('medium');
    expect(recordWin('medium', 600_000)).toEqual({ previousBestMs: null });
    recordStart('medium');
    expect(recordWin('medium', 500_000)).toEqual({ previousBestMs: 600_000 });
    recordStart('medium');
    expect(recordWin('medium', 700_000)).toEqual({ previousBestMs: 500_000 });
    expect(level()).toEqual({
      played: 3,
      won: 3,
      bestMs: 500_000,
      totalWinMs: 1_800_000,
      currentStreak: 3,
      bestStreak: 3,
    });
  });

  it('ends the streak on a loss and keeps the best streak', () => {
    const { recordWin, recordLoss } = useStats.getState();
    recordWin('hard', 1);
    recordWin('hard', 1);
    recordLoss('hard');
    recordWin('hard', 1);
    const hard = useStats.getState().levels.hard;
    expect(hard.currentStreak).toBe(1);
    expect(hard.bestStreak).toBe(2);
  });

  it('computes average time and win rate', () => {
    expect(averageMs(emptyLevelStats)).toBeNull();
    expect(winRate(emptyLevelStats)).toBeNull();
    const stats = { ...emptyLevelStats, played: 24, won: 19, totalWinMs: 19 * 860_000 };
    expect(averageMs(stats)).toBe(860_000);
    expect(winRate(stats)).toBe(79);
  });

  it('saves to MMKV', () => {
    useStats.getState().recordStart('expert');
    const saved = JSON.parse(getStorage().getString('stats')!);
    expect(saved.state.levels.expert.played).toBe(1);
    expect(Object.keys(saved.state)).toEqual(['levels']);
  });
});
