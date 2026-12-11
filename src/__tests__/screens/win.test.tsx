import { fireEvent, render, screen } from '@testing-library/react-native';

import { EASY } from '@/engine/__tests__/fixtures';
import { initialGameState, useGame, type WinResult } from '@/store/game';
import { useStats } from '@/store/stats';

import WinScreen from '../../../app/win';

const mockRouter = { replace: jest.fn(), dismissTo: jest.fn() };
jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  Redirect: ({ href }: { href: string }) => {
    const { Text: MockText } = jest.requireActual('react-native');
    return <MockText>redirect {href}</MockText>;
  },
}));

function wonGame(result: WinResult, mistakes = 1, hintsUsed = 0) {
  useGame.getState().start('medium', { id: 'medium-0001', p: EASY.puzzle, s: EASY.solution });
  const session = useGame.getState().session!;
  useGame.setState({
    session: { ...session, hintsUsed, result, game: { ...session.game, mistakes } },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  useGame.setState(initialGameState);
  useStats.getState().reset();
});

describe('win screen', () => {
  it('shows time, mistakes, hints and the previous best', async () => {
    wonGame({ timeMs: 728_000, previousBestMs: 810_000 });
    await render(<WinScreen />);
    expect(screen.getByText('Medium')).toBeTruthy();
    expect(screen.getByText('Solved.')).toBeTruthy();
    expect(screen.getByLabelText('Time: 12:08')).toBeTruthy();
    expect(screen.getByLabelText('Mistakes: 1')).toBeTruthy();
    expect(screen.getByLabelText('Hints: 0')).toBeTruthy();
    expect(screen.getByLabelText('Previous best: 13:30')).toBeTruthy();
    expect(screen.getByText('New best')).toBeTruthy();
  });

  it('has no stamp when slower than the best', async () => {
    wonGame({ timeMs: 900_000, previousBestMs: 810_000 });
    await render(<WinScreen />);
    expect(screen.queryByText('New best')).toBeNull();
  });

  it('shows a dash and the stamp on the first win', async () => {
    wonGame({ timeMs: 900_000, previousBestMs: null });
    await render(<WinScreen />);
    expect(screen.getByLabelText('Previous best: —')).toBeTruthy();
    expect(screen.getByText('New best')).toBeTruthy();
  });

  it('starts a new game of the same level', async () => {
    wonGame({ timeMs: 1, previousBestMs: null });
    await render(<WinScreen />);
    await fireEvent.press(screen.getByText('New game · Medium'));
    const { session } = useGame.getState();
    expect(session!.level).toBe('medium');
    expect(session!.result).toBeUndefined();
    expect(mockRouter.replace).toHaveBeenCalledWith('/game');
  });

  it('goes home', async () => {
    wonGame({ timeMs: 1, previousBestMs: null });
    await render(<WinScreen />);
    await fireEvent.press(screen.getByTestId('win-home'));
    expect(mockRouter.dismissTo).toHaveBeenCalledWith('/');
  });

  it('redirects home without a won game', async () => {
    await render(<WinScreen />);
    expect(screen.getByText('redirect /')).toBeTruthy();
  });
});
