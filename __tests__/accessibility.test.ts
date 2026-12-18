import { describe, expect, it } from '@jest/globals';
import { brand, palettes } from '@/theme/tokens';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('WCAG AA text contrast (4.5:1)', () => {
  it.each(['light', 'dark'] as const)(
    '%s theme text on its surfaces',
    (mode) => {
      const theme = palettes[mode];
      for (const background of [
        theme.background,
        theme.surface,
        theme.input,
        theme.header,
      ]) {
        for (const text of [
          theme.textPrimary,
          theme.textSecondary,
          theme.textMuted,
          theme.accent,
          theme.sky,
          theme.success,
          theme.warning,
          theme.danger,
        ]) {
          expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
        }
      }
    },
  );

  it('text on the navy brand surfaces', () => {
    for (const text of [
      brand.onNavy,
      brand.onNavyMuted,
      brand.onNavySky,
      brand.onNavySuccess,
    ]) {
      expect(contrast(text, brand.navy)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('white text on red and navy buttons', () => {
    for (const background of [brand.red, brand.redPressed, brand.navy]) {
      expect(contrast(brand.white, background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
