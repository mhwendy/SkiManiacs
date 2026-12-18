import { StyleSheet, Text, type TextProps } from 'react-native';
import { brand, fonts } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

const variants = StyleSheet.create({
  hero: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36 },
  h1: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
  h2: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  h3: { fontFamily: fonts.displaySemibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 19 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  mono: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18 },
});

export type TextVariant = keyof typeof variants;
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'accent'
  | 'sky'
  | 'success'
  | 'warning'
  | 'danger'
  | 'onNavy'
  | 'onNavyMuted'
  | 'onNavySky';

type Props = TextProps & { variant?: TextVariant; tone?: TextTone };

export function AppText({
  variant = 'body',
  tone = 'primary',
  style,
  ...rest
}: Props) {
  const theme = useAppTheme();
  const color = {
    primary: theme.textPrimary,
    secondary: theme.textSecondary,
    muted: theme.textMuted,
    accent: theme.accent,
    sky: theme.sky,
    success: theme.success,
    warning: theme.warning,
    danger: theme.danger,
    onNavy: brand.onNavy,
    onNavyMuted: brand.onNavyMuted,
    onNavySky: brand.onNavySky,
  }[tone];

  return <Text style={[variants[variant], { color }, style]} {...rest} />;
}
