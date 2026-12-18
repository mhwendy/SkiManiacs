import type { ComponentType } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import {
  Contact,
  ExternalLink,
  FileText,
  House,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  ShieldCheck,
  Snowflake,
  Star,
  Sun,
  UserRound,
  X,
} from 'lucide-react-native';
import { AlpineRidge, ClubLogo } from '@/components/brand/Brand';
import { AppText } from '@/components/ui/AppText';
import { Segmented } from '@/components/ui/Segmented';
import { CLUB_WEBSITE } from '@/content/contacts';
import { seasonLabel } from '@/domain/dates';
import { clearSession } from '@/features/auth/session';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { useAuthStore } from '@/state/authStore';
import { useLanguageStore } from '@/state/languageStore';
import { useThemeStore, type ThemePreference } from '@/state/themeStore';
import { brand, fonts, radius } from '@/theme/tokens';
import { useAppTheme, useLayout } from '@/theme/useAppTheme';

type Icon = ComponentType<{ size?: number; color?: string }>;
type NavItem = { route: string; labelKey: string; icon: Icon; badge?: number };

export function DrawerContent({
  state,
  navigation,
}: DrawerContentComponentProps) {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { permanentSidebar } = useLayout();
  const user = useAuthStore((s) => s.user);
  const favoritesCount = useFavoritesStore((s) => s.ids.length);
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const activeRoute = state.routeNames[state.index];
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const go = (route: string) => {
    navigation.navigate(route);
    if (!permanentSidebar) navigation.closeDrawer();
  };

  const logout = () => {
    void clearSession();
    go('index');
  };

  const primary: NavItem[] = [
    { route: 'index', labelKey: 'navigation.home', icon: House },
    ...(user
      ? [
          {
            route: 'favorites',
            labelKey: 'navigation.favorites',
            icon: Star,
            badge: favoritesCount,
          },
        ]
      : []),
    { route: 'contacts', labelKey: 'navigation.contacts', icon: Contact },
    ...(user && !user.isAdmin
      ? [{ route: 'account', labelKey: 'navigation.account', icon: UserRound }]
      : []),
  ];
  const secondary: NavItem[] = [
    { route: 'terms', labelKey: 'navigation.terms', icon: FileText },
    { route: 'privacy', labelKey: 'navigation.privacy', icon: ShieldCheck },
  ];

  const renderItem = (
    key: string,
    label: string,
    ItemIcon: Icon,
    onPress: () => void,
    active = false,
    badge?: number,
  ) => {
    const color = active ? theme.accent : theme.textSecondary;
    return (
      <Pressable
        key={key}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={onPress}
        style={({ pressed }) => [
          styles.item,
          active && { backgroundColor: theme.activeNavBackground },
          pressed && !active && { backgroundColor: theme.surfaceMuted },
        ]}
      >
        <ItemIcon size={18} color={color} />
        <AppText
          numberOfLines={1}
          style={[
            styles.itemLabel,
            { color: active ? theme.accent : theme.textPrimary },
          ]}
        >
          {label}
        </AppText>
        {badge ? (
          <AppText variant="mono" tone="muted">
            {badge}
          </AppText>
        ) : null}
      </Pressable>
    );
  };

  const themeOptions: { value: ThemePreference; label: string; icon: Icon }[] =
    [
      { value: 'system', label: t('drawer.themeSystem'), icon: Monitor },
      { value: 'light', label: t('drawer.themeLight'), icon: Sun },
      { value: 'dark', label: t('drawer.themeDark'), icon: Moon },
    ];

  return (
    <View style={[styles.container, { backgroundColor: theme.header }]}>
      <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
        <AlpineRidge height={80} />
        <View style={styles.brandRow}>
          <ClubLogo size={56} />
          <View style={styles.brandCopy}>
            <AppText variant="h3" tone="onNavy">
              {t('app.title')}
            </AppText>
            <AppText variant="caption" tone="onNavyMuted" numberOfLines={1}>
              {user
                ? t('drawer.loggedInAs', { username: user.username })
                : t('drawer.guestUser')}
            </AppText>
          </View>
          {!permanentSidebar && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('navigation.closeMenu')}
              onPress={() => navigation.closeDrawer()}
              style={styles.close}
            >
              <X size={20} color={brand.onNavyMuted} />
            </Pressable>
          )}
        </View>
        <View style={styles.headerFooter}>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(CLUB_WEBSITE.url)}
            style={styles.inline}
          >
            <AppText variant="caption" tone="onNavySky">
              {CLUB_WEBSITE.label}
            </AppText>
            <ExternalLink size={12} color={brand.onNavySky} />
          </Pressable>
          <View style={styles.inline}>
            <Snowflake size={12} color={brand.onNavySky} />
            <AppText variant="caption" tone="onNavyMuted">
              {t('hero.seasonStat', { season: seasonLabel() })}
            </AppText>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.nav}>
        {primary.map((item) =>
          renderItem(
            item.route,
            t(item.labelKey),
            item.icon,
            () => go(item.route),
            activeRoute === item.route,
            item.badge,
          ),
        )}
        {user
          ? renderItem('logout', t('navigation.logout'), LogOut, logout)
          : renderItem(
              'login',
              t('navigation.login'),
              LogIn,
              () => go('login'),
              activeRoute === 'login',
            )}
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        {secondary.map((item) =>
          renderItem(
            item.route,
            t(item.labelKey),
            item.icon,
            () => go(item.route),
            activeRoute === item.route,
          ),
        )}
      </ScrollView>

      <View
        style={[
          styles.controls,
          {
            borderTopColor: theme.border,
            backgroundColor: theme.background,
            paddingBottom: insets.bottom + 16,
          },
        ]}
      >
        <View style={styles.control}>
          <AppText variant="caption" tone="muted">
            {t('drawer.appearance')}
          </AppText>
          <Segmented
            accessibilityLabel={t('drawer.appearance')}
            options={themeOptions}
            value={preference}
            onChange={setPreference}
          />
        </View>
        <View style={styles.control}>
          <AppText variant="caption" tone="muted">
            {t('navigation.language')}
          </AppText>
          <Segmented
            accessibilityLabel={t('navigation.language')}
            options={[
              { value: 'sr', label: t('drawer.languageSerbian') },
              { value: 'en', label: t('drawer.languageEnglish') },
            ]}
            value={language}
            onChange={setLanguage}
          />
        </View>
        <AppText variant="caption" tone="muted">
          {t('drawer.version', { version })}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: brand.navy,
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 16,
    overflow: 'hidden',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  brandCopy: { flex: 1, gap: 2 },
  close: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32 },
  nav: { padding: 12, gap: 4 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  itemLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
  },
  divider: { height: 1, marginVertical: 10, marginHorizontal: 6 },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
    borderTopWidth: 1,
  },
  control: { gap: 8 },
});
