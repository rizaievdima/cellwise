import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { EASY } from '@/engine/__tests__/fixtures';
import { initialGameState, useGame } from '@/store/game';
import { defaultSettings, useSettings } from '@/store/settings';
import { darkColors } from '@/ui/theme';

import GameScreen, { WIN_DELAY_MS } from '../../../app/game';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
let mockFocused = true;
jest.mock('expo-router', () => ({
  useIsFocused: () => mockFocused,
  useLocalSearchParams: () => ({}),
  useRouter: () => mockRouter,
}));

const mockHaptic = jest.fn();
jest.mock('@/ui/haptics', () => ({ haptic: (event: string) => mockHaptic(event) }));

let appStateListener: ((state: AppStateStatus) => void) | undefined;

// EASY row 0: . . 3 | . 2 . | 6 . .   solution 4 8 3 9 2 1 6 5 7
beforeEach(() => {
  mockHaptic.mockClear();
  mockFocused = true;
  Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    appStateListener = listener as (state: AppStateStatus) => void;
    return { remove: jest.fn() } as never;
  });
  useSettings.setState(defaultSettings);
  useGame.setState(initialGameState);
  useGame.getState().start('easy', { id: 'easy-0001', p: EASY.puzzle, s: EASY.solution });
});

afterEach(() => jest.restoreAllMocks());

const running = () => useGame.getState().session!.runningSince !== null;

const cell = (i: number) => screen.getByTestId(`cell-${i}`);
const label = (i: number) => cell(i).props.accessibilityLabel as string;

describe('game screen', () => {
  it('shows level, time and mistakes in the header', async () => {
    await render(<GameScreen />);
    expect(screen.getByText('Easy')).toBeTruthy();
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 0 of 3 mistakes');
  });

  it('draws the board in the dark palette', async () => {
    useSettings.setState({ theme: 'dark' });
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    expect(cell(0)).toHaveStyle({ backgroundColor: darkColors.highlightSelected });
    expect(cell(1)).toHaveStyle({ backgroundColor: darkColors.highlightPeers });
    expect(cell(40)).toHaveStyle({ backgroundColor: darkColors.sheet });
    expect(screen.getAllByText('3')[0]).toHaveStyle({ color: darkColors.ink });
  });

  it('shows givens and empty cells', async () => {
    await render(<GameScreen />);
    expect(label(2)).toBe('Row 1, column 3, 3');
    expect(label(0)).toBe('Row 1, column 1, empty');
  });

  it('places a digit in the tapped cell and updates the key count', async () => {
    await render(<GameScreen />);
    const before = screen.getByTestId('key-4').props.accessibilityLabel as string;
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('key-4'));
    expect(label(0)).toBe('Row 1, column 1, 4');
    const left = Number(/(\d+) left/.exec(before)![1]);
    expect(screen.getByTestId('key-4')).toHaveAccessibleName(`Digit 4, ${left - 1} left`);
  });

  it('counts a wrong digit as a mistake', async () => {
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('key-5'));
    expect(label(0)).toBe('Row 1, column 1, 5, wrong');
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 1 of 3 mistakes');
  });

  it('shows the mistake count alone when the limit is off', async () => {
    useSettings.setState({ mistakeLimit: false });
    await render(<GameScreen />);
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 0 mistakes');
  });

  it('writes notes in notes mode', async () => {
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('action-notes'));
    expect(screen.getByTestId('action-notes')).toBeChecked();
    await fireEvent.press(screen.getByTestId('key-4'));
    await fireEvent.press(screen.getByTestId('key-8'));
    expect(label(0)).toBe('Row 1, column 1, notes 4 8');
  });

  it('erases and undoes', async () => {
    await render(<GameScreen />);
    expect(screen.getByTestId('action-undo')).toBeDisabled();
    await fireEvent.press(cell(0));
    expect(screen.getByTestId('action-erase')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('key-5'));
    await fireEvent.press(screen.getByTestId('action-erase'));
    expect(label(0)).toBe('Row 1, column 1, empty');
    await fireEvent.press(screen.getByTestId('action-undo'));
    expect(label(0)).toBe('Row 1, column 1, 5, wrong');
  });

  it('gives a hint only for an editable cell', async () => {
    await render(<GameScreen />);
    expect(screen.getByTestId('action-hint')).toBeDisabled();
    await fireEvent.press(cell(2));
    expect(screen.getByTestId('action-hint')).toBeDisabled();
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('action-hint'));
    expect(label(0)).toBe('Row 1, column 1, 4');
  });

  it('marks the selected cell', async () => {
    await render(<GameScreen />);
    await fireEvent.press(cell(40));
    expect(cell(40)).toBeSelected();
    expect(cell(0)).not.toBeSelected();
  });

  it('disables a finished digit', async () => {
    useGame.getState().start('easy', { id: 'easy-0001', p: EASY.puzzle, s: EASY.solution });
    const { select, input } = useGame.getState();
    [...EASY.solution].forEach((ch, i) => {
      if (ch === '7' && EASY.puzzle[i] === '0') {
        select(i);
        input(7);
      }
    });
    await render(<GameScreen />);
    expect(screen.getByTestId('key-7')).toBeDisabled();
    expect(screen.getByTestId('key-7')).toHaveAccessibleName('Digit 7, all placed');
  });

  it('goes back', async () => {
    await render(<GameScreen />);
    await fireEvent.press(screen.getByTestId('header-back'));
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('deals a game when opened with none', async () => {
    useGame.setState(initialGameState);
    await render(<GameScreen />);
    expect(useGame.getState().session!.level).toBe('easy');
    expect(screen.getByText('Easy')).toBeTruthy();
  });
});

describe('game clock', () => {
  it('runs while the screen is in front and the app is active', async () => {
    await render(<GameScreen />);
    expect(running()).toBe(true);
  });

  it('stops in the background and starts again on return', async () => {
    await render(<GameScreen />);
    await act(() => appStateListener!('background'));
    expect(running()).toBe(false);
    await act(() => appStateListener!('active'));
    expect(running()).toBe(true);
    await act(() => appStateListener!('inactive'));
    expect(running()).toBe(false);
  });

  it('stops while another screen is in front', async () => {
    mockFocused = false;
    await render(<GameScreen />);
    expect(running()).toBe(false);
  });

  it('stops when the player pauses and runs again on resume', async () => {
    await render(<GameScreen />);
    await fireEvent.press(screen.getByTestId('header-pause'));
    expect(useGame.getState().paused).toBe(true);
    expect(running()).toBe(false);
    await fireEvent.press(screen.getByTestId('header-pause'));
    expect(running()).toBe(true);
  });

  it('starts again after a restart', async () => {
    await render(<GameScreen />);
    await act(() => useGame.getState().restart());
    expect(running()).toBe(true);
  });

  it('stops when the screen closes', async () => {
    const { unmount } = await render(<GameScreen />);
    expect(running()).toBe(true);
    await act(() => unmount());
    expect(running()).toBe(false);
  });
});

describe('pause', () => {
  it('hides the grid and turns the keys and actions off', async () => {
    await render(<GameScreen />);
    await fireEvent.press(screen.getByTestId('header-pause'));
    expect(screen.queryByTestId('cell-0')).toBeNull();
    expect(screen.getByText('Paused')).toBeTruthy();
    expect(screen.getByText('Easy · 00:00')).toBeTruthy();
    expect(screen.getByTestId('header-pause')).toHaveAccessibleName('Resume');
    for (let d = 1; d <= 9; d++) expect(screen.getByTestId(`key-${d}`)).toBeDisabled();
    for (const a of ['undo', 'erase', 'notes', 'hint']) {
      expect(screen.getByTestId(`action-${a}`)).toBeDisabled();
    }
  });

  it('shows the grid again on Resume', async () => {
    await render(<GameScreen />);
    await fireEvent.press(screen.getByTestId('header-pause'));
    await fireEvent.press(screen.getByTestId('resume'));
    expect(useGame.getState().paused).toBe(false);
    expect(screen.getByTestId('cell-0')).toBeTruthy();
    expect(screen.getByTestId('key-1')).toBeEnabled();
  });

  it('stays paused after an app restart', async () => {
    useGame.getState().pause();
    await render(<GameScreen />);
    expect(screen.queryByTestId('cell-0')).toBeNull();
    expect(running()).toBe(false);
  });
});

describe('solving', () => {
  it('opens the win screen shortly after the last digit', async () => {
    jest.useFakeTimers();
    const { select, input } = useGame.getState();
    [...EASY.puzzle].forEach((ch, i) => {
      if (ch === '0' && i !== 0) {
        select(i);
        input(Number(EASY.solution[i]));
      }
    });
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('key-4'));
    expect(running()).toBe(false);
    expect(mockRouter.replace).not.toHaveBeenCalledWith('/win');
    await act(() => jest.advanceTimersByTime(WIN_DELAY_MS));
    expect(mockRouter.replace).toHaveBeenCalledWith('/win');
    jest.useRealTimers();
  });
});

describe('three mistakes', () => {
  /** Three wrong digits in cell 0 (solution 4). */
  async function makeThreeMistakes() {
    await fireEvent.press(cell(0));
    for (const d of [5, 6, 7]) await fireEvent.press(screen.getByTestId(`key-${d}`));
  }

  it('slides the sheet over the board on the third mistake', async () => {
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('key-5'));
    await fireEvent.press(screen.getByTestId('key-6'));
    expect(screen.queryByTestId('lose-sheet')).toBeNull();
    await fireEvent.press(screen.getByTestId('key-7'));
    expect(screen.getByTestId('lose-sheet')).toBeTruthy();
    expect(screen.getByText('Three mistakes.')).toBeTruthy();
    expect(screen.getByText('Keep going from this exact spot with one extra life.')).toBeTruthy();
    expect(running()).toBe(false);
    // The board behind the sheet is hidden from screen readers and turned off.
    expect(screen.queryByTestId('key-1')).toBeNull();
    expect(screen.getByTestId('key-1', { includeHiddenElements: true })).toBeDisabled();
  });

  it('keeps going with one extra life after Second chance', async () => {
    await render(<GameScreen />);
    await makeThreeMistakes();
    await fireEvent.press(screen.getByTestId('lose-second-chance'));
    expect(screen.queryByTestId('lose-sheet')).toBeNull();
    expect(label(0)).toBe('Row 1, column 1, 7, wrong');
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 3 of 4 mistakes');
    expect(running()).toBe(true);
    await fireEvent.press(screen.getByTestId('key-8'));
    expect(screen.getByText('Four mistakes.')).toBeTruthy();
  });

  it('restarts the same puzzle', async () => {
    await render(<GameScreen />);
    await makeThreeMistakes();
    await fireEvent.press(screen.getByTestId('lose-restart'));
    expect(screen.queryByTestId('lose-sheet')).toBeNull();
    expect(label(0)).toBe('Row 1, column 1, empty');
    expect(useGame.getState().session!.puzzleId).toBe('easy-0001');
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 0 of 3 mistakes');
  });

  it('deals a new game of the same level', async () => {
    await render(<GameScreen />);
    await makeThreeMistakes();
    await fireEvent.press(screen.getByTestId('lose-new-game'));
    const { session } = useGame.getState();
    expect(session!.puzzleId).not.toBe('easy-0001');
    expect(session!.level).toBe('easy');
    expect(screen.queryByTestId('lose-sheet')).toBeNull();
  });

  it('never shows with the mistake limit off', async () => {
    useSettings.setState({ mistakeLimit: false });
    await render(<GameScreen />);
    await makeThreeMistakes();
    expect(screen.queryByTestId('lose-sheet')).toBeNull();
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 3 mistakes');
  });
});

describe('feedback', () => {
  it('plays a haptic for a placed digit and for a mistake', async () => {
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('key-5'));
    expect(mockHaptic).toHaveBeenLastCalledWith('mistake');
    await fireEvent.press(screen.getByTestId('key-4'));
    expect(mockHaptic).toHaveBeenLastCalledWith('place');
    expect(mockHaptic).toHaveBeenCalledTimes(2);
  });

  it('plays a firmer haptic when a row is completed', async () => {
    const { select, input } = useGame.getState();
    for (const i of [1, 3, 5, 7, 8]) {
      select(i);
      input(Number(EASY.solution[i]));
    }
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('key-4'));
    expect(mockHaptic).toHaveBeenCalledWith('unit');
    // Row 0 flashes; the rest of the board does not.
    for (let i = 0; i < 9; i++) expect(screen.getByTestId(`flash-${i}`)).toBeTruthy();
    expect(screen.queryByTestId('flash-9')).toBeNull();
  });

  it('plays nothing for selection, notes, erase or undo', async () => {
    await render(<GameScreen />);
    await fireEvent.press(cell(0));
    await fireEvent.press(screen.getByTestId('action-notes'));
    await fireEvent.press(screen.getByTestId('key-1'));
    await fireEvent.press(screen.getByTestId('action-erase'));
    await fireEvent.press(screen.getByTestId('action-undo'));
    expect(mockHaptic).not.toHaveBeenCalled();
  });
});
