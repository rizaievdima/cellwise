import type { TextStyle } from 'react-native';

/**
 * Paper-style design tokens (see CLAUDE.md → Design). Components take them from `useTheme()`
 * or `makeStyles()` (src/ui/useTheme.ts), never from here, so the dark palette applies.
 */
export const lightColors = {
  /** Background (the mockups add a subtle dot grain on top). */
  paper: '#F5F1E8',
  /** Dot grain on the paper background. */
  grain: 'rgba(70, 55, 30, 0.05)',
  /** Sheets, cells, keys. */
  sheet: '#FBF8F1',
  /** Text, thick grid lines, borders. */
  ink: '#1F1D1A',
  /** Secondary text, notes. */
  graphite: '#5E5850',
  /** Thin grid lines, dividers. */
  rule: '#CBBFA8',
  /** User digits, primary buttons. */
  accent: '#2B4C8C',
  /** Finished keypad digits and disabled actions. */
  inkMuted: '#8A8274',
  /** Dotted leaders between a label and its value. */
  leader: '#A79D8C',
  /** Body text on sheets (a touch darker than graphite). */
  inkSoft: '#3B3833',
  /** Mistakes (red pencil, wavy underline). */
  error: '#A8372B',
  highlightSelected: '#E9D58C',
  highlightPeers: '#F1EAD3',
  highlightSameDigit: '#DCE3F0',
  highlightError: '#F2D9D3',
  /** Dims the screen under a bottom sheet. */
  scrim: 'rgba(31, 29, 26, 0.45)',
} as const;

export type ColorToken = keyof typeof lightColors;
export type Palette = Readonly<Record<ColorToken, string>>;

/**
 * Night paper: warm charcoal sheets, light ink. Same roles as the light palette; text and
 * digits keep at least 4.5:1 on their backgrounds (large digits on highlights at least 3:1).
 */
export const darkColors: Palette = {
  paper: '#1B1A17',
  grain: 'rgba(255, 240, 210, 0.035)',
  sheet: '#24221E',
  ink: '#ECE6D9',
  graphite: '#ABA395',
  rule: '#4A453C',
  accent: '#8FA9DC',
  inkMuted: '#7A7366',
  leader: '#6B655A',
  inkSoft: '#D2CBBE',
  error: '#E58A79',
  highlightSelected: '#4F431D',
  highlightPeers: '#2E2B25',
  highlightSameDigit: '#283246',
  highlightError: '#4A2A25',
  scrim: 'rgba(0, 0, 0, 0.55)',
};

export type Scheme = 'light' | 'dark';

export const palettes: Record<Scheme, Palette> = { light: lightColors, dark: darkColors };

/**
 * Font family names. Custom fonts on Android ignore `fontWeight`,
 * so every weight is its own family. Keys of `fontSources` match these names.
 */
export const fonts = {
  serif: 'Literata_400Regular',
  serifMedium: 'Literata_500Medium',
  serifSemiBold: 'Literata_600SemiBold',
  serifBold: 'Literata_700Bold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export const layout = {
  radius: 4,
  border: 1.5,
  gridThick: 2,
  gridThin: 1,
  touchTarget: 44,
  screenPadding: 24,
} as const;

/** Type scale taken from the mockups in docs/design, in the colours of a palette. */
export const typeScale = (colors: Palette) =>
  ({
    display: { fontFamily: fonts.serifSemiBold, fontSize: 40, lineHeight: 44, color: colors.ink },
    title: { fontFamily: fonts.serifSemiBold, fontSize: 28, lineHeight: 34, color: colors.ink },
    heading: { fontFamily: fonts.serifSemiBold, fontSize: 20, lineHeight: 26, color: colors.ink },
    item: { fontFamily: fonts.serifSemiBold, fontSize: 19, lineHeight: 24, color: colors.ink },
    body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.graphite },
    caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.graphite },
    label: {
      fontFamily: fonts.sansSemiBold,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 1.44,
      textTransform: 'uppercase',
      color: colors.graphite,
    },
    button: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 20, color: colors.ink },
  }) as const satisfies Record<string, TextStyle>;

export type TypeScale = ReturnType<typeof typeScale>;
