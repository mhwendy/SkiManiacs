import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CloudOff, LogIn, Snowflake } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { seasonLabel, todayIso } from '@/domain/dates';
import { applyFilters, sortOffers, type SortMode } from '@/domain/offers';
import type { Offer, OfferFilter } from '@/domain/types';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { FilterBar } from '@/features/offers/FilterBar';
import { HeroBanner } from '@/features/offers/HeroBanner';
import { OfferGrid } from '@/features/offers/OfferGrid';
import { filterOptions } from '@/features/offers/helpers';
import { useOffers } from '@/features/offers/useOffers';
import { useAuthStore } from '@/state/authStore';
import { useLanguageStore } from '@/state/languageStore';
import { brand, radius } from '@/theme/tokens';
import { useAppTheme, useLayout } from '@/theme/useAppTheme';

export default function OffersScreen() {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const { wide } = useLayout();
  const router = useRouter();
  const language = useLanguageStore((state) => state.language);
  const user = useAuthStore((state) => state.user);
  const member = user !== null && user.isActive;
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const { data, isLoading, isError, refetch, isRefetching } = useOffers();
  const [filter, setFilter] = useState<OfferFilter>({});
  const [sort, setSort] = useState<SortMode>('date');
  const [notice, setNotice] = useState<string | null>(null);
  const [offersY, setOffersY] = useState(0);
  const list = useRef<FlatList<Offer>>(null);
  const today = todayIso();

  const offers = data?.offers;
  const options = useMemo(
    () => filterOptions(offers ?? [], language),
    [offers, language],
  );
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const visible = useMemo(
    () =>
      sortOffers(
        applyFilters(offers ?? [], filter, language, user, favoriteSet),
        sort,
        member,
        today,
      ),
    [offers, filter, language, user, favoriteSet, sort, member, today],
  );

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

  if (isError) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <EmptyState
          icon={CloudOff}
          title={t('offers.loadError')}
          actionLabel={t('offers.retry')}
          onAction={() => void refetch()}
        />
      </View>
    );
  }

  const onToggleFavorite = (offerId: string) => {
    if (!member) {
      setNotice(t('favorites.loginRequired'));
      return;
    }
    setNotice(null);
    void toggleFavorite(offerId);
  };

  const resetFilters = () => {
    setFilter({});
    setSort('date');
  };

  const header = (
    <View style={styles.header}>
      {data?.stale && (
        <View style={[styles.banner, { backgroundColor: brand.red }]}>
          <AppText variant="small" style={styles.bannerText}>
            {t('offers.syncFailed', { reason: data.reason })}
          </AppText>
        </View>
      )}
      {notice && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/login')}
          style={[styles.banner, styles.noticeBanner]}
        >
          <LogIn size={16} color={brand.white} />
          <AppText variant="small" style={styles.bannerText}>
            {notice} {t('navigation.login')}
          </AppText>
        </Pressable>
      )}
      <HeroBanner
        season={seasonLabel()}
        offerCount={offers?.length ?? 0}
        locationCount={options.locations.length}
        wide={wide}
        onExplore={() =>
          list.current?.scrollToOffset({ offset: offersY, animated: true })
        }
      />
      <View
        style={styles.section}
        onLayout={(event) => setOffersY(event.nativeEvent.layout.y)}
      >
        <View style={styles.sectionTitle}>
          <AppText variant="h1" accessibilityRole="header">
            {t('offers.title')}
          </AppText>
          <AppText variant="caption" tone="muted">
            {t('hero.seasonStat', { season: seasonLabel() })}
          </AppText>
        </View>
        <FilterBar
          member={member}
          filter={filter}
          sort={sort}
          categories={options.categories}
          locations={options.locations}
          resultCount={visible.length}
          onChange={setFilter}
          onSortChange={setSort}
          onReset={resetFilters}
        />
      </View>
    </View>
  );

  const filtered = (offers?.length ?? 0) > 0;

  return (
    <OfferGrid
      ref={list}
      offers={visible}
      language={language}
      today={today}
      member={member}
      favoriteIds={favoriteSet}
      onToggleFavorite={onToggleFavorite}
      refreshing={isRefetching}
      onRefresh={() => void refetch()}
      header={header}
      empty={
        <EmptyState
          icon={Snowflake}
          title={filtered ? t('offers.noResultsTitle') : t('offers.empty')}
          message={
            filtered ? t('offers.noResultsMessage') : t('offers.emptyMessage')
          }
          actionLabel={filtered ? t('filters.clearAll') : undefined}
          onAction={filtered ? resetFilters : undefined}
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
  header: { gap: 32 },
  section: { gap: 16 },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radius.md,
  },
  noticeBanner: { backgroundColor: brand.navy, minHeight: 44 },
  bannerText: { color: brand.white, flexShrink: 1 },
});
