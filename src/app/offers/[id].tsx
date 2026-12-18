import { useState, type ComponentType } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays,
  CloudOff,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Tag,
} from 'lucide-react-native';
import { ImageCarousel } from '@/components/ImageCarousel';
import { AppText, type TextTone } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { MEMBERSHIP_PHONE, telUrl } from '@/content/contacts';
import { formatDate, formatDateRange, todayIso } from '@/domain/dates';
import { localize } from '@/domain/offers';
import type { Offer } from '@/domain/types';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { offerImages } from '@/features/offers/helpers';
import { offerStatus, PriceText } from '@/features/offers/OfferStatus';
import { useOffer } from '@/features/offers/useOffers';
import { useAuthStore } from '@/state/authStore';
import { useLanguageStore } from '@/state/languageStore';
import { brand, radius } from '@/theme/tokens';
import { useAppTheme, useLayout } from '@/theme/useAppTheme';

type Icon = ComponentType<{ size?: number; color?: string }>;

export default function OfferDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const theme = useAppTheme();
  const router = useRouter();
  const { wide } = useLayout();
  const language = useLanguageStore((state) => state.language);
  const user = useAuthStore((state) => state.user);
  const member = user !== null && user.isActive;
  const favorite = useFavoritesStore((state) => state.ids.includes(id));
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const [joinDialogVisible, setJoinDialogVisible] = useState(false);
  const [favoritePromptVisible, setFavoritePromptVisible] = useState(false);
  const { data, isLoading, isError, refetch } = useOffer(id);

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
  if (isError || !data) {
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

  const offer = data as Offer;
  const title = localize(offer.title_sr, offer.title_en, language);
  const category = localize(offer.category_sr, offer.category_en, language);
  const location = localize(offer.location_sr, offer.location_en, language);
  const description = localize(
    offer.description_sr,
    offer.description_en,
    language,
  );
  const dates = formatDateRange(
    offer.startDate,
    offer.endDate,
    language,
    t('dates.to'),
  );
  const status = member ? offerStatus(offer, todayIso()) : null;

  const onFavoritePress = () => {
    if (!member) {
      setFavoritePromptVisible(true);
      return;
    }
    void toggleFavorite(offer.id);
  };

  const gallery = (
    <ImageCarousel
      images={offerImages(offer)}
      alt={title}
      aspectRatio={16 / 10}
      style={[styles.gallery, { borderColor: theme.border }]}
    />
  );

  const descriptionSection = description !== '' && (
    <View style={styles.description}>
      <AppText variant="h2" accessibilityRole="header">
        {t('detail.description')}
      </AppText>
      <AppText variant="body" tone="secondary" style={styles.descriptionText}>
        {description}
      </AppText>
    </View>
  );

  const specs = (
    <Card>
      <View style={styles.titleBlock}>
        <AppText variant="h1" accessibilityRole="header">
          {title}
        </AppText>
        {location !== '' && (
          <AppText variant="small" tone="muted">
            {location}
          </AppText>
        )}
      </View>

      <View>
        {category !== '' && (
          <SpecRow icon={Tag} label={t('detail.category')} value={category} />
        )}
        {location !== '' && (
          <SpecRow
            icon={MapPin}
            label={t('detail.location')}
            value={location}
          />
        )}
        {dates !== '' && (
          <SpecRow
            icon={CalendarDays}
            label={t('detail.dates')}
            value={dates}
          />
        )}
        {status && (
          <SpecRow
            label={t('availability.label')}
            value={t(status.labelKey)}
            tone={status.tone}
          />
        )}
        {member && offer.availablePlaces?.trim() ? (
          <SpecRow
            label={t('availability.places')}
            value={offer.availablePlaces}
          />
        ) : null}
        {member && offer.applicationDeadline?.trim() ? (
          <SpecRow
            label={t('availability.deadline')}
            value={formatDate(offer.applicationDeadline, language)}
          />
        ) : null}
      </View>

      {member ? (
        <>
          <View
            style={[
              styles.priceBox,
              { backgroundColor: theme.input, borderColor: theme.border },
            ]}
          >
            <AppText variant="caption" tone="muted">
              {t('detail.price')}
            </AppText>
            <PriceText offer={offer} language={language} size="detail" />
          </View>
          <Button
            variant="secondary"
            icon={MessageCircle}
            label={t('detail.contactClub')}
            onPress={() => router.push('/contacts')}
          />
        </>
      ) : (
        <View
          style={[
            styles.membership,
            { backgroundColor: theme.input, borderColor: theme.border },
          ]}
        >
          <View style={styles.membershipTitle}>
            <Lock size={16} color={theme.sky} />
            <AppText variant="bodyStrong">
              {t('detail.membershipTitle')}
            </AppText>
          </View>
          <AppText variant="small" tone="secondary">
            {t('detail.membershipMessage')}
          </AppText>
          <Button
            label={t('detail.callToJoin')}
            onPress={() => setJoinDialogVisible(true)}
          />
        </View>
      )}
    </Card>
  );

  return (
    <>
      <Screen>
        <View style={styles.actions}>
          <Button
            variant={favorite ? 'primary' : 'secondary'}
            size="sm"
            icon={favorite ? FilledStar : Star}
            label={t(favorite ? 'offers.removeFavorite' : 'offers.addFavorite')}
            accessibilityState={{ selected: favorite }}
            onPress={onFavoritePress}
          />
        </View>
        {wide ? (
          <View style={styles.columns}>
            <View style={styles.main}>
              {gallery}
              {descriptionSection}
            </View>
            <View style={styles.aside}>{specs}</View>
          </View>
        ) : (
          <>
            {gallery}
            {specs}
            {descriptionSection}
          </>
        )}
      </Screen>

      <Dialog
        visible={joinDialogVisible}
        title={t('detail.callToJoin')}
        onClose={() => setJoinDialogVisible(false)}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              label={t('detail.close')}
              onPress={() => setJoinDialogVisible(false)}
            />
            <Button
              size="sm"
              icon={Phone}
              label={t('detail.callNow')}
              onPress={() => {
                setJoinDialogVisible(false);
                void Linking.openURL(telUrl(MEMBERSHIP_PHONE));
              }}
            />
          </>
        }
      >
        <AppText variant="body" tone="secondary">
          {t('detail.membershipContact')}
        </AppText>
        <View style={[styles.phone, { borderLeftColor: brand.red }]}>
          <AppText variant="h2">{MEMBERSHIP_PHONE}</AppText>
        </View>
      </Dialog>

      <Dialog
        visible={favoritePromptVisible}
        title={t('navigation.favorites')}
        onClose={() => setFavoritePromptVisible(false)}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              label={t('detail.close')}
              onPress={() => setFavoritePromptVisible(false)}
            />
            <Button
              size="sm"
              label={t('navigation.login')}
              onPress={() => {
                setFavoritePromptVisible(false);
                router.push('/login');
              }}
            />
          </>
        }
      >
        <AppText variant="body" tone="secondary">
          {t('favorites.loginOrJoinRequired')}
        </AppText>
      </Dialog>
    </>
  );
}

function FilledStar({ size, color }: { size?: number; color?: string }) {
  return <Star size={size} color={color} fill={color} />;
}

function SpecRow({
  icon: RowIcon,
  label,
  value,
  tone = 'primary',
}: {
  icon?: Icon;
  label: string;
  value: string;
  tone?: TextTone;
}) {
  const theme = useAppTheme();
  return (
    <View style={[styles.specRow, { borderBottomColor: theme.border }]}>
      <View style={styles.specLabel}>
        {RowIcon && <RowIcon size={16} color={theme.sky} />}
        <AppText variant="small" tone="muted">
          {label}
        </AppText>
      </View>
      <AppText variant="smallStrong" tone={tone} style={styles.specValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 32 },
  main: { flex: 7, gap: 32 },
  aside: { flex: 5 },
  gallery: { borderRadius: radius.lg, borderWidth: 1 },
  titleBlock: { gap: 4 },
  description: { gap: 12 },
  descriptionText: { fontSize: 16, lineHeight: 27 },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  specLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  specValue: { flexShrink: 1, textAlign: 'right' },
  priceBox: { padding: 16, borderRadius: radius.md, borderWidth: 1, gap: 2 },
  membership: {
    padding: 16,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 10,
  },
  membershipTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phone: { paddingVertical: 8, paddingLeft: 12, borderLeftWidth: 3 },
});
