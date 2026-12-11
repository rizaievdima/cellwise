import { fontSources } from '../fonts';
import { darkColors, fonts, lightColors, palettes, type Palette } from '../theme';

/** WCAG contrast ratio of two #RRGGBB colours. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, b2] = [1, 3, 5].map((k) => {
      const c = parseInt(hex.slice(k, k + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const HIGHLIGHTS = [
  'sheet',
  'highlightSelected',
  'highlightPeers',
  'highlightSameDigit',
  'highlightError',
] as const;

describe('theme', () => {
  it('uses the paper palette from CLAUDE.md', () => {
    expect(lightColors).toMatchObject({
      paper: '#F5F1E8',
      sheet: '#FBF8F1',
      ink: '#1F1D1A',
      graphite: '#5E5850',
      rule: '#CBBFA8',
      accent: '#2B4C8C',
      error: '#A8372B',
      highlightSelected: '#E9D58C',
      highlightPeers: '#F1EAD3',
      highlightSameDigit: '#DCE3F0',
      highlightError: '#F2D9D3',
    });
  });

  it('gives the dark palette the same tokens', () => {
    expect(Object.keys(darkColors).sort()).toEqual(Object.keys(lightColors).sort());
  });

  it.each(Object.entries(palettes))('keeps %s text readable', (_, c: Palette) => {
    for (const bg of ['paper', ...HIGHLIGHTS] as const) {
      expect(contrast(c.ink, c[bg])).toBeGreaterThanOrEqual(4.5);
    }
    for (const bg of ['paper', 'sheet', 'highlightPeers'] as const) {
      expect(contrast(c.graphite, c[bg])).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(c.accent, c.sheet)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.sheet, c.accent)).toBeGreaterThanOrEqual(4.5); // primary buttons
    expect(contrast(c.sheet, c.ink)).toBeGreaterThanOrEqual(4.5); // selected segment
    expect(contrast(c.inkSoft, c.sheet)).toBeGreaterThanOrEqual(4.5);
    // Entered and wrong digits are large text: 3:1 on every cell background.
    for (const bg of HIGHLIGHTS) {
      expect(contrast(c.accent, c[bg])).toBeGreaterThanOrEqual(3);
      expect(contrast(c.error, c[bg])).toBeGreaterThanOrEqual(3);
    }
  });

  it('has a font source for every font family', () => {
    expect(Object.keys(fontSources).sort()).toEqual(Object.values(fonts).sort());
  });
});
