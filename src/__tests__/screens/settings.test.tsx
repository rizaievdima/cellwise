import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { defaultSettings, useSettings } from '@/store/settings';
import { getStorage } from '@/store/storage';

import SettingsScreen from '../../../app/settings';

const mockRouter = { back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

beforeEach(() => {
  jest.clearAllMocks();
  useSettings.setState(defaultSettings);
});

afterEach(() => jest.restoreAllMocks());

describe('settings screen', () => {
  it('shows the toggles with their values', async () => {
    await render(<SettingsScreen />);
    expect(screen.getByRole('switch', { name: 'Mistake limit (3)' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Highlight row, column and box' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Highlight matching digits' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Sounds' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Haptics' })).toBeChecked();
  });

  it('toggles a setting and saves it', async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByTestId('setting-mistakeLimit'));
    expect(useSettings.getState().mistakeLimit).toBe(false);
    expect(screen.getByRole('switch', { name: 'Mistake limit (3)' })).not.toBeChecked();
    const saved = JSON.parse(getStorage().getString('settings')!);
    expect(saved.state.mistakeLimit).toBe(false);
    await fireEvent.press(screen.getByTestId('setting-sounds'));
    expect(useSettings.getState().sounds).toBe(true);
  });

  it('picks a theme', async () => {
    await render(<SettingsScreen />);
    expect(screen.getByTestId('theme-light')).toBeChecked();
    await fireEvent.press(screen.getByTestId('theme-system'));
    expect(useSettings.getState().theme).toBe('system');
    expect(screen.getByTestId('theme-system')).toBeChecked();
    expect(screen.getByTestId('theme-light')).not.toBeChecked();
  });

  it('has purchase and privacy rows, not wired yet', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<SettingsScreen />);
    for (const [id, title] of [
      ['setting-remove-ads', 'Remove ads'],
      ['setting-restore', 'Restore purchases'],
      ['setting-ad-privacy', 'Ad privacy choices'],
      ['setting-privacy-policy', 'Privacy policy'],
    ]) {
      await fireEvent.press(screen.getByTestId(id));
      expect(alert).toHaveBeenLastCalledWith(title, 'Coming soon');
    }
  });

  it('goes back', async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByTestId('page-back'));
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
