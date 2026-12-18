import '@/i18n';
import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { router, Stack, type ErrorBoundaryProps } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react-native';
import { JetBrainsMono_600SemiBold } from '@expo-google-fonts/jetbrains-mono/600SemiBold';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { queryClient } from '@/api/queryClient';
import { ErrorFallback } from '@/components/ErrorFallback';
import {
  HeaderIconButton,
  ThemeToggle,
  headerOptions,
} from '@/components/Header';
import { useSessionBootstrap } from '@/features/auth/useSessionBootstrap';
import { useLanguageStore } from '@/state/languageStore';
import { useThemeStore } from '@/state/themeStore';
import { useAppTheme } from '@/theme/useAppTheme';

void SplashScreen.preventAutoHideAsync();

export function ErrorBoundary(props: ErrorBoundaryProps) {
  return <ErrorFallback error={props.error} retry={props.retry} />;
}

export default function RootLayout() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const hydrateLanguage = useLanguageStore((state) => state.hydrate);
  const hydrateTheme = useThemeStore((state) => state.hydrate);
  const [fontsLoaded, fontError] = useFonts({
    Outfit_600SemiBold,
    Outfit_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    JetBrainsMono_600SemiBold,
  });
  const ready = fontsLoaded || fontError !== null;
  useSessionBootstrap();

  useEffect(() => {
    void hydrateLanguage();
    void hydrateTheme();
  }, [hydrateLanguage, hydrateTheme]);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    // Keeps the web page background and native form controls in step with the theme.
    document.documentElement.style.backgroundColor = theme.background;
    document.documentElement.style.colorScheme = theme.scheme;
    document.body.style.backgroundColor = theme.background;
  }, [theme]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              ...headerOptions(theme),
              contentStyle: { backgroundColor: theme.background },
            }}
          >
            <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
            <Stack.Screen
              name="offers/[id]"
              options={{
                title: t('offers.detailTitle'),
                headerLeft: ({ canGoBack }) => (
                  <HeaderIconButton
                    icon={ArrowLeft}
                    label={t('navigation.back')}
                    onPress={() =>
                      canGoBack ? router.back() : router.replace('/')
                    }
                  />
                ),
                headerRight: () => <ThemeToggle />,
              }}
            />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
