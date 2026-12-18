import { useSyncExternalStore } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { useThemeStore } from '@/state/themeStore';
import {
  palettes,
  permanentSidebarBreakpoint,
  sidebarWidth,
  type Palette,
} from './tokens';

export type AppColorScheme = 'light' | 'dark';

const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const hasMatchMedia = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

function subscribeToWebColorScheme(onChange: () => void) {
  if (!hasMatchMedia()) return () => {};
  const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY);
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
}

function getWebColorScheme(): AppColorScheme {
  return hasMatchMedia() && window.matchMedia(COLOR_SCHEME_QUERY).matches
    ? 'dark'
    : 'light';
}

function useSystemColorScheme(): AppColorScheme {
  const nativeColorScheme = useColorScheme();
  const webColorScheme = useSyncExternalStore(
    subscribeToWebColorScheme,
    getWebColorScheme,
    () => 'light' as const,
  );
  if (hasMatchMedia()) return webColorScheme;
  return nativeColorScheme === 'dark' ? 'dark' : 'light';
}

// The user's choice in the drawer wins over the operating system setting.
export function useAppColorScheme(): AppColorScheme {
  const system = useSystemColorScheme();
  const preference = useThemeStore((state) => state.preference);
  return preference === 'system' ? system : preference;
}

export function useAppTheme(): Palette {
  return palettes[useAppColorScheme()];
}

const noopSubscribe = () => () => {};

// False while React hydrates the pre-rendered web HTML, true afterwards and on
// native. Lets the first browser render match the static HTML (built with no
// window, so width 0), then re-render with the real size.
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function useLayout() {
  const hydrated = useHydrated();
  const { width: windowWidth } = useWindowDimensions();
  const width = hydrated ? windowWidth : 0;
  const permanentSidebar = width >= permanentSidebarBreakpoint;
  const contentWidth = permanentSidebar ? width - sidebarWidth : width;
  return {
    permanentSidebar,
    // One exact pixel width: the drawer library positions the drawer from this
    // value, so a percentage clamped by maxWidth would leave it shifted off-screen.
    drawerWidth: permanentSidebar
      ? sidebarWidth
      : Math.round(Math.min(width * 0.85, sidebarWidth + 12)),
    contentWidth,
    columns: contentWidth >= 1200 ? 3 : contentWidth >= 720 ? 2 : 1,
    wide: contentWidth >= 960,
  };
}
