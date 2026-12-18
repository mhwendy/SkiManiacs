import { localize, toGuestOffer } from '@/domain/offers';
import type { Offer, OfferFilter, Language } from '@/domain/types';

// Guests only ever hold offers with every member-only field cleared.
export function toGuestView(offer: Offer): Offer {
  return {
    ...toGuestOffer(offer),
    price: null,
    priceAmount: null,
    currency: null,
    isPriceComingSoon: false,
    availablePlaces: null,
    applicationDeadline: null,
  };
}

export function offerImages(offer: Offer): string[] {
  return [
    offer.imageUrl,
    offer.imageUrl2,
    offer.imageUrl3,
    offer.imageUrl4,
    offer.imageUrl5,
  ].filter((url): url is string => Boolean(url));
}

function uniqueSorted(values: (string | null | undefined)[]): string[] {
  return [...new Set(values.filter((v): v is string => Boolean(v)))].sort(
    (a, b) => a.localeCompare(b),
  );
}

export function filterOptions(offers: readonly Offer[], language: Language) {
  return {
    categories: uniqueSorted(
      offers.map((o) => localize(o.category_sr, o.category_en, language)),
    ),
    locations: uniqueSorted(
      offers.map((o) => localize(o.location_sr, o.location_en, language)),
    ),
  };
}

// Filters inside the expandable panel (search and the category tabs sit outside it).
export function hasPanelFilter(filter: OfferFilter, member: boolean): boolean {
  return Boolean(
    filter.fromDate ||
    filter.toDate ||
    filter.locations?.length ||
    (member &&
      (filter.minPrice != null ||
        filter.maxPrice != null ||
        filter.availableOnly ||
        filter.favoritesOnly)),
  );
}
