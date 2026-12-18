import type { ComponentType } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Moon, Sun } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '@/state/themeStore';
import { fonts, type Palette } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

// Shared header look for the drawer and stack navigators.
export function headerOptions(theme: Palette) {
  return {
    headerStyle: { backgroundColor: theme.header },
    headerShadowVisible: false,
    headerTintColor: theme.textPrimary,
    headerTitleStyle: { fontFamily: fonts.display, fontSize: 18 },
  } as const;
}

export function HeaderIconButton({
  icon: Icon,
  label,
  onPress,
}: {
  icon: ComponentType<{ size?: number; color?: string }>;
  label: string;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && { backgroundColor: theme.surfaceMuted },
      ]}
    >
      <Icon size={22} color={theme.textPrimary} />
    </Pressable>
  );
}

// Quick light/dark switch; the drawer also offers "follow system".
export function ThemeToggle() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const setPreference = useThemeStore((state) => state.setPreference);
  const dark = theme.scheme === 'dark';
  return (
    <HeaderIconButton
      icon={dark ? Sun : Moon}
      label={t(dark ? 'drawer.switchToLight' : 'drawer.switchToDark')}
      onPress={() => setPreference(dark ? 'light' : 'dark')}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    marginHorizontal: 6,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
