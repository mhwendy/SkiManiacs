import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LogIn, Star } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { todayIso } from '@/domain/dates';
import { sortByDate } from '@/domain/offers';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { OfferGrid } from '@/features/offers/OfferGrid';
import { useOffers } from '@/features/offers/useOffers';
import { useAuthStore } from '@/state/authStore';
import { useLanguageStore } from '@/state/languageStore';
import { useAppTheme } from '@/theme/useAppTheme';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const router = useRouter();
  const language = useLanguageStore((state) => state.language);
  const user = useAuthStore((state) => state.user);
  const ids = useFavoritesStore((state) => state.ids);
  const toggle = useFavoritesStore((state) => state.toggle);
  const { data, isLoading } = useOffers();
  const today = todayIso();
  const idSet = useMemo(() => new Set(ids), [ids]);

  const favorites = useMemo(
    () =>
      sortByDate(
        (data?.offers ?? []).filter((offer) => idSet.has(offer.id)),
        today,
      ),
    [data, idSet, today],
  );

  if (user === null) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <EmptyState
          icon={LogIn}
          title={t('auth.required')}
          actionLabel={t('navigation.login')}
          onAction={() => router.push('/login')}
        />
      </View>
    );
  }
  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator
          color={theme.accent}
          accessibilityLabel={t('offers.loading')}
        />
      </View>
    );
  }

  return (
    <OfferGrid
      offers={favorites}
      language={language}
      today={today}
      member
      favoriteIds={idSet}
      onToggleFavorite={(offerId) => void toggle(offerId)}
      header={
        <AppText variant="h1" accessibilityRole="header">
          {t('favorites.title')}
        </AppText>
      }
      empty={
        <EmptyState
          icon={Star}
          title={t('favorites.emptyTitle')}
          message={t('favorites.emptyMessage')}
          actionLabel={t('favorites.browse')}
          onAction={() => router.push('/')}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});
