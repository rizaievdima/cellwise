import { fireEvent, render, screen } from '@testing-library/react-native';

import { EASY } from '@/engine/__tests__/fixtures';
import { initialGameState, useGame } from '@/store/game';
import { emptyLevelStats, useStats } from '@/store/stats';

import StatsScreen from '../../../app/stats';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

beforeEach(() => {
  jest.clearAllMocks();
  useGame.setState(initialGameState);
  useStats.getState().reset();
});

const tab = (level: string) => screen.getByTestId(`stats-tab-${level}`);

describe('stats screen', () => {
  it('shows every stat of the level', async () => {
    useStats.setState({
      levels: {
        ...useStats.getState().levels,
        easy: {
          played: 24,
          won: 19,
          bestMs: 591_000,
          totalWinMs: 19 * 860_000,
          currentStreak: 3,
          bestStreak: 7,
        },
      },
    });
    await render(<StatsScreen />);
    expect(screen.getByText('Stats')).toBeTruthy();
    expect(screen.getByLabelText('Played: 24')).toBeTruthy();
    expect(screen.getByLabelText('Won: 19, 79%')).toBeTruthy();
    expect(screen.getByLabelText('Best time: 09:51')).toBeTruthy();
    expect(screen.getByLabelText('Average time: 14:20')).toBeTruthy();
    expect(screen.getByLabelText('Current streak: 3')).toBeTruthy();
    expect(screen.getByLabelText('Best streak: 7')).toBeTruthy();
  });

  it('shows dashes and no percent before any game', async () => {
    await render(<StatsScreen />);
    expect(screen.getByLabelText('Played: 0')).toBeTruthy();
    expect(screen.getByLabelText('Won: 0')).toBeTruthy();
    expect(screen.getByLabelText('Best time: —')).toBeTruthy();
    expect(screen.getByLabelText('Average time: —')).toBeTruthy();
  });

  it('opens on Easy without a game', async () => {
    await render(<StatsScreen />);
    expect(tab('easy')).toBeSelected();
    expect(tab('medium')).not.toBeSelected();
  });

  it('opens on the level of the current game', async () => {
    useGame.getState().start('hard', { id: 'hard-0001', p: EASY.puzzle, s: EASY.solution });
    await render(<StatsScreen />);
    expect(tab('hard')).toBeSelected();
    expect(screen.getByLabelText('Played: 1')).toBeTruthy();
  });

  it('switches levels with the tabs', async () => {
    useStats.setState({
      levels: {
        ...useStats.getState().levels,
        expert: { ...emptyLevelStats, played: 5, won: 2 },
      },
    });
    await render(<StatsScreen />);
    await fireEvent.press(tab('expert'));
    expect(tab('expert')).toBeSelected();
    expect(tab('easy')).not.toBeSelected();
    expect(screen.getByLabelText('Played: 5')).toBeTruthy();
    expect(screen.getByLabelText('Won: 2, 40%')).toBeTruthy();
  });

  it('goes back, or Home when there is nothing to go back to', async () => {
    await render(<StatsScreen />);
    await fireEvent.press(screen.getByTestId('page-back'));
    expect(mockRouter.back).toHaveBeenCalled();
    mockRouter.canGoBack.mockReturnValueOnce(false);
    await fireEvent.press(screen.getByTestId('page-back'));
    expect(mockRouter.replace).toHaveBeenCalledWith('/');
  });
});
