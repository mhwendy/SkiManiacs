import type { ComponentType, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { brand, fonts, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './AppText';

type IconComponent = ComponentType<{ size?: number; color?: string }>;

type Props = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'navy';
  size?: 'md' | 'sm';
  icon?: IconComponent;
  iconRight?: IconComponent;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  fullWidth = false,
  disabled,
  style,
  ...rest
}: Props) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;
  const foreground =
    variant === 'primary' || variant === 'navy'
      ? brand.white
      : theme.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        fullWidth && styles.fullWidth,
        variant === 'primary' && {
          backgroundColor: pressed ? brand.redPressed : brand.red,
        },
        variant === 'navy' && { backgroundColor: brand.navy },
        variant === 'secondary' && {
          backgroundColor: pressed ? theme.surfaceMuted : theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
        },
        variant === 'ghost' &&
          pressed && {
            backgroundColor: theme.surfaceMuted,
          },
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View style={styles.content}>
          {Icon && <Icon size={16} color={foreground} />}
          <AppText
            numberOfLines={1}
            style={[
              styles.label,
              size === 'sm' && styles.labelSm,
              { color: foreground },
            ]}
          >
            {label}
          </AppText>
          {IconRight && <IconRight size={16} color={foreground} />}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  md: { minHeight: 48 },
  sm: { minHeight: 44, paddingHorizontal: 14 },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  labelSm: { fontSize: 13, lineHeight: 18 },
  disabled: { opacity: 0.55 },
});
