import {
  StyleSheet,
  useColorScheme,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { useSettings, type ThemePreference } from '@/store/settings';

import { palettes, typeScale, type Palette, type Scheme, type TypeScale } from './theme';

export interface Theme {
  scheme: Scheme;
  colors: Palette;
  type: TypeScale;
}

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

const themes: Record<Scheme, Theme> = {
  light: { scheme: 'light', colors: palettes.light, type: typeScale(palettes.light) },
  dark: { scheme: 'dark', colors: palettes.dark, type: typeScale(palettes.dark) },
};

/** The scheme to draw: the Settings choice, or the system's for "System". */
export function resolveScheme(
  preference: ThemePreference,
  system: string | null | undefined,
): Scheme {
  if (preference === 'system') return system === 'dark' ? 'dark' : 'light';
  return preference;
}

/** Palette and type scale for the theme chosen in Settings (re-renders when it changes). */
export function useTheme(): Theme {
  const preference = useSettings((s) => s.theme);
  const system = useColorScheme();
  return themes[resolveScheme(preference, system)];
}

/**
 * Themed `StyleSheet.create`: returns a hook giving the styles for the current palette. Each
 * palette's sheet is built once and reused.
 */
export function makeStyles<T extends NamedStyles<T>>(
  build: (colors: Palette, type: TypeScale) => T & NamedStyles<unknown>,
): () => T {
  const sheets = new Map<Scheme, T>();
  return function useStyles() {
    const { scheme, colors, type } = useTheme();
    let sheet = sheets.get(scheme);
    if (!sheet) {
      // `create` only validates and freezes; the result has the shape `build` returned.
      const create = StyleSheet.create as (styles: object) => unknown;
      sheet = create(build(colors, type)) as T;
      sheets.set(scheme, sheet);
    }
    return sheet;
  };
}
