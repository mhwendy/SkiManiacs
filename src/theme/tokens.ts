// Design tokens for the Ski Manijaci redesign: alpine navy, club red, slate neutrals.

export const brand = {
  navy: '#0B1B36',
  navyRaised: '#132544',
  red: '#D1202F',
  redPressed: '#B81A27',
  white: '#FFFFFF',
  onNavy: '#FFFFFF',
  onNavyMuted: '#CBD5E1',
  onNavySky: '#7DD3FC',
  onNavySuccess: '#6EE7B7',
  scrim: 'rgba(0, 0, 0, 0.45)',
  backdrop: 'rgba(2, 6, 23, 0.6)',
} as const;

export type Palette = {
  scheme: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceMuted: string;
  input: string;
  header: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  sky: string;
  success: string;
  warning: string;
  danger: string;
  successBackground: string;
  segmentTrack: string;
  segmentActive: string;
  activeNavBackground: string;
};

export const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    scheme: 'light',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceMuted: '#F1F5F9',
    input: '#F8FAFC',
    header: '#FFFFFF',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    accent: brand.red,
    sky: '#0369A1',
    success: '#047857',
    warning: '#B45309',
    danger: '#B91C1C',
    successBackground: '#ECFDF5',
    segmentTrack: '#E2E8F0',
    segmentActive: '#FFFFFF',
    activeNavBackground: 'rgba(209, 32, 47, 0.1)',
  },
  dark: {
    scheme: 'dark',
    background: '#090F1A',
    surface: '#111B2E',
    surfaceMuted: '#1E293B',
    input: '#0B1322',
    header: '#0D1524',
    border: '#1E293B',
    borderStrong: '#334155',
    textPrimary: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    accent: '#FB7185',
    sky: '#38BDF8',
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
    successBackground: 'rgba(6, 78, 59, 0.4)',
    segmentTrack: '#1E293B',
    segmentActive: brand.navyRaised,
    activeNavBackground: 'rgba(209, 32, 47, 0.15)',
  },
};

// Font family names registered by useFonts in the root layout.
export const fonts = {
  display: 'Outfit_700Bold',
  displaySemibold: 'Outfit_600SemiBold',
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  mono: 'JetBrainsMono_600SemiBold',
} as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

// Content never grows wider than this on large web screens.
export const contentMaxWidth = 1152;
export const sidebarWidth = 288;
export const permanentSidebarBreakpoint = 1024;
