import { act, render, renderHook, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import * as RN from 'react-native';

import { defaultSettings, useSettings } from '@/store/settings';

import { darkColors, lightColors, type Palette } from '../theme';
import { makeStyles, resolveScheme, useTheme } from '../useTheme';

let mockSystem: 'light' | 'dark' | null = 'light';
jest.spyOn(RN, 'useColorScheme').mockImplementation(() => mockSystem);

beforeEach(() => {
  mockSystem = 'light';
  useSettings.setState(defaultSettings);
});

describe('resolveScheme', () => {
  it('follows the Settings choice, or the system for System', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
    expect(resolveScheme('system', null)).toBe('light');
  });
});

describe('useTheme', () => {
  it('gives the palette for the chosen theme', async () => {
    const { result } = await renderHook(() => useTheme());
    expect(result.current.scheme).toBe('light');
    expect(result.current.colors).toBe(lightColors);
    await act(() => useSettings.setState({ theme: 'dark' }));
    expect(result.current.colors).toBe(darkColors);
    expect(result.current.type.body.color).toBe(darkColors.graphite);
  });

  it('switches live when the setting changes', async () => {
    const useStyles = makeStyles((colors, type) => ({
      box: { backgroundColor: colors.paper },
      text: { ...type.body },
    }));
    function Probe() {
      const styles = useStyles();
      return (
        <View testID="box" style={styles.box}>
          <Text style={styles.text}>probe</Text>
        </View>
      );
    }
    await render(<Probe />);
    expect(screen.getByTestId('box')).toHaveStyle({ backgroundColor: lightColors.paper });
    expect(screen.getByText('probe')).toHaveStyle({ color: lightColors.graphite });

    await act(() => useSettings.setState({ theme: 'dark' }));
    expect(screen.getByTestId('box')).toHaveStyle({ backgroundColor: darkColors.paper });
    expect(screen.getByText('probe')).toHaveStyle({ color: darkColors.graphite });
  });

  it('follows the system appearance for System', async () => {
    mockSystem = 'dark';
    useSettings.setState({ theme: 'system' });
    const { result } = await renderHook(() => useTheme());
    expect(result.current.scheme).toBe('dark');
    expect(result.current.colors).toBe(darkColors);
  });

  it('builds each palette once', async () => {
    const build = jest.fn((colors: Palette) => ({
      box: { backgroundColor: colors.ink },
    }));
    const useStyles = makeStyles(build);
    const first = await renderHook(() => useStyles());
    const second = await renderHook(() => useStyles());
    expect(second.result.current).toBe(first.result.current);
    expect(build).toHaveBeenCalledTimes(1);
  });
});
