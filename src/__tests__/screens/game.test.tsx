import { fireEvent, render, screen } from '@testing-library/react-native';

import { EASY } from '@/engine/__tests__/fixtures';
import { initialGameState, useGame } from '@/store/game';
import { defaultSettings, useSettings } from '@/store/settings';

import GameScreen from '../../../app/game';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({}),
  useRouter: () => mockRouter,
}));

// EASY row 0: . . 3 | . 2 . | 6 . .   solution 4 8 3 9 2 1 6 5 7
beforeEach(() => {
  useSettings.setState(defaultSettings);
  useGame.setState(initialGameState);
  useGame.getState().start('easy', { id: 'easy-0001', p: EASY.puzzle, s: EASY.solution });
});

const cell = (i: number) => screen.getByTestId(`cell-${i}`);
const label = (i: number) => cell(i).props.accessibilityLabel as string;

describe('game screen', () => {
  it('shows level, time and mistakes in the header', async () => {
    await render(<GameScreen />);
    expect(screen.getByText('Easy')).toBeTruthy();
    expect(screen.getByTestId('header-subtitle')).toHaveTextContent('00:00 · 0 of 3 mistakes');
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
});
