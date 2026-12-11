import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { EASY } from '@/engine/__tests__/fixtures';
import { initialGameState, useGame } from '@/store/game';
import { defaultSettings, useSettings } from '@/store/settings';
import { useStats } from '@/store/stats';
import { useWallet } from '@/store/wallet';

import HomeScreen from '../../../app/index';

const mockRouter = { push: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

function startMedium() {
  useGame.getState().start('medium', { id: 'medium-0001', p: EASY.puzzle, s: EASY.solution });
}

/** Solve the started puzzle: every empty cell gets its digit. */
function solveAll() {
  const { select, input } = useGame.getState();
  [...EASY.puzzle].forEach((ch, i) => {
    if (ch === '0') {
      select(i);
      input(Number(EASY.solution[i]));
    }
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  useSettings.setState(defaultSettings);
  useGame.setState(initialGameState);
  useStats.getState().reset();
});

afterEach(() => jest.restoreAllMocks());

describe('home screen', () => {
  it('shows the title and the four levels', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText('Cellwise')).toBeTruthy();
    expect(screen.getByText('Every puzzle solvable by pure logic')).toBeTruthy();
    for (const [name, note] of [
      ['Easy', 'Singles only'],
      ['Medium', 'Pairs and pointing pairs'],
      ['Hard', 'Triples, X-Wing'],
      ['Expert', 'XY-Wing, Swordfish, chains'],
    ]) {
      expect(screen.getByLabelText(`New game: ${name}, ${note}`)).toBeTruthy();
    }
  });

  it('has no Continue card without a game in progress', async () => {
    await render(<HomeScreen />);
    expect(screen.queryByTestId('home-continue')).toBeNull();
  });

  it('continues the game in progress', async () => {
    startMedium();
    useGame.getState().startClock(Date.now() - 462_000);
    useGame.getState().stopClock();
    useGame.getState().select(0);
    useGame.getState().input(5);
    await render(<HomeScreen />);
    const card = screen.getByTestId('home-continue');
    expect(card).toHaveAccessibleName('Continue, Medium · 07:42 · 1 of 3 mistakes');
    await fireEvent.press(card);
    expect(mockRouter.push).toHaveBeenCalledWith('/game');
    expect(useGame.getState().session!.puzzleId).toBe('medium-0001');
  });

  it('counts second chances in the mistakes', async () => {
    startMedium();
    useGame.getState().select(0);
    for (const d of [5, 6, 7]) useGame.getState().input(d);
    useWallet.getState().earn(1);
    useGame.getState().secondChance();
    await render(<HomeScreen />);
    expect(screen.getByTestId('home-continue')).toHaveAccessibleName(
      'Continue, Medium · 00:00 · 3 of 4 mistakes',
    );
  });

  it('hides Continue once the game is solved', async () => {
    startMedium();
    solveAll();
    expect(useGame.getState().session!.result).toBeDefined();
    await render(<HomeScreen />);
    expect(screen.queryByTestId('home-continue')).toBeNull();
  });

  it('deals a game of the tapped level', async () => {
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByTestId('home-level-hard'));
    expect(useGame.getState().session!.level).toBe('hard');
    expect(mockRouter.push).toHaveBeenCalledWith('/game');
  });

  it('asks before replacing a game in progress', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    startMedium();
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByTestId('home-level-easy'));
    expect(mockRouter.push).not.toHaveBeenCalled();
    const [title, body, buttons] = alert.mock.calls[0];
    expect(title).toBe('Start a new game?');
    expect(body).toBe('Your Medium game in progress will end.');
    expect(buttons!.map((b) => b.text)).toEqual(['Cancel', 'New game']);

    buttons![1].onPress!();
    expect(useGame.getState().session!.level).toBe('easy');
    expect(mockRouter.push).toHaveBeenCalledWith('/game');
  });

  it('opens Stats and Settings', async () => {
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByTestId('home-stats'));
    expect(mockRouter.push).toHaveBeenCalledWith('/stats');
    await fireEvent.press(screen.getByTestId('home-settings'));
    expect(mockRouter.push).toHaveBeenCalledWith('/settings');
  });

  it('has a Remove ads button', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByTestId('home-remove-ads'));
    expect(alert).toHaveBeenCalledWith('Remove ads', 'Coming soon');
  });
});
