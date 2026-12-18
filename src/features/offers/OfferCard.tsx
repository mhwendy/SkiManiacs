import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, MapPin, Star } from 'lucide-react-native';
import { ImageCarousel } from '@/components/ImageCarousel';
import { AppText } from '@/components/ui/AppText';
import { formatDate, formatDateRange } from '@/domain/dates';
import { localize } from '@/domain/offers';
import type { Language, Offer } from '@/domain/types';
import { brand, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { offerImages } from './helpers';
import { offerStatus, PriceText } from './OfferStatus';

type Props = {
  offer: Offer;
  language: Language;
  today: string;
  member: boolean;
  favorite: boolean;
  onToggleFavorite: (offerId: string) => void;
};

export function OfferCard({
  offer,
  language,
  today,
  member,
  favorite,
  onToggleFavorite,
}: Props) {
  const theme = useAppTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const title = localize(offer.title_sr, offer.title_en, language);
  const category = localize(offer.category_sr, offer.category_en, language);
  const location = localize(offer.location_sr, offer.location_en, language);
  const dates = formatDateRange(
    offer.startDate,
    offer.endDate,
    language,
    t('dates.to'),
  );
  const status = member ? offerStatus(offer, today) : null;
  const statusLabel = status ? t(status.labelKey) : '';
  const places =
    member && status?.kind === 'available' ? offer.availablePlaces : null;
  const open = () =>
    router.push({ pathname: '/offers/[id]', params: { id: offer.id } });

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {/* The carousel holds its own arrow buttons, so it sits beside the card's button rather than inside it. */}
      <ImageCarousel images={offerImages(offer)} alt={title} onPress={open} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[title, location, dates, statusLabel]
          .filter(Boolean)
          .join(', ')}
        onPress={open}
        style={({ pressed }) => [styles.press, pressed && styles.pressed]}
      >
        <View style={styles.body}>
          {(category !== '' || status) && (
            <View style={styles.kicker}>
              <View style={styles.kickerLeft}>
                {category !== '' && (
                  <AppText
                    variant="smallStrong"
                    tone="secondary"
                    numberOfLines={1}
                  >
                    {category}
                  </AppText>
                )}
                {category !== '' && status && (
                  <AppText variant="small" tone="muted">
                    ·
                  </AppText>
                )}
                {status && (
                  <AppText variant="smallStrong" tone={status.tone}>
                    {statusLabel}
                  </AppText>
                )}
              </View>
              {places && (
                <AppText variant="caption" tone="muted">
                  {t('offers.spotsLeft', { count: Number(places) })}
                </AppText>
              )}
            </View>
          )}

          <AppText variant="h3" numberOfLines={2}>
            {title}
          </AppText>

          <View style={styles.meta}>
            {location !== '' && (
              <View style={styles.metaRow}>
                <MapPin size={14} color={theme.sky} />
                <AppText
                  variant="small"
                  tone="secondary"
                  numberOfLines={1}
                  style={styles.flex}
                >
                  {location}
                </AppText>
              </View>
            )}
            {dates !== '' && (
              <View style={styles.metaRow}>
                <CalendarDays size={14} color={theme.textMuted} />
                <AppText variant="small" tone="secondary">
                  {dates}
                </AppText>
              </View>
            )}
          </View>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <View style={styles.flex}>
              {member ? (
                offer.applicationDeadline?.trim() ? (
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    {t('offers.applyBy', {
                      date: formatDate(offer.applicationDeadline, language),
                    })}
                  </AppText>
                ) : null
              ) : (
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {t('offers.membersSeePrices')}
                </AppText>
              )}
            </View>
            {member && (
              <PriceText offer={offer} language={language} size="card" />
            )}
            <View style={styles.viewOffer}>
              <AppText variant="smallStrong">{t('offers.viewOffer')}</AppText>
              <ArrowRight size={14} color={theme.textPrimary} />
            </View>
          </View>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          favorite ? 'offers.removeFavorite' : 'offers.addFavorite',
        )}
        accessibilityState={{ selected: favorite }}
        onPress={() => onToggleFavorite(offer.id)}
        style={[
          styles.star,
          { backgroundColor: favorite ? brand.red : brand.scrim },
        ]}
      >
        <Star
          size={18}
          color={brand.white}
          fill={favorite ? brand.white : 'transparent'}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  press: { flex: 1 },
  pressed: { opacity: 0.92 },
  body: { flex: 1, padding: 18, gap: 8 },
  kicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kickerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  meta: { gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  footer: {
    marginTop: 'auto',
    paddingTop: 14,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  viewOffer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
