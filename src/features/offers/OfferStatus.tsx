import { useTranslation } from 'react-i18next';
import { AppText, type TextTone } from '@/components/ui/AppText';
import { formatPrice, isAvailable, isPastOffer } from '@/domain/offers';
import type { Language, Offer } from '@/domain/types';

export type OfferStatus = {
  kind: 'past' | 'available' | 'soldOut';
  labelKey: string;
  tone: TextTone;
};

// Member-only status shown on cards and the detail page.
export function offerStatus(offer: Offer, today: string): OfferStatus {
  if (isPastOffer(offer.startDate, today)) {
    return { kind: 'past', labelKey: 'price.past', tone: 'muted' };
  }
  if (isAvailable(offer.availablePlaces)) {
    return {
      kind: 'available',
      labelKey: 'availability.available',
      tone: 'success',
    };
  }
  return { kind: 'soldOut', labelKey: 'availability.soldOut', tone: 'danger' };
}

export function PriceText({
  offer,
  language,
  size,
}: {
  offer: Offer;
  language: Language;
  size: 'card' | 'detail';
}) {
  const { t } = useTranslation();
  const comingSoon = offer.isPriceComingSoon;
  const text = comingSoon
    ? t('price.comingSoon')
    : formatPrice(offer, language);
  if (text === '') return null;
  return (
    <AppText
      variant={size === 'card' ? 'h3' : 'hero'}
      tone={comingSoon ? 'sky' : 'accent'}
      style={size === 'card' && comingSoon ? { fontSize: 14 } : undefined}
    >
      {text}
    </AppText>
  );
}
