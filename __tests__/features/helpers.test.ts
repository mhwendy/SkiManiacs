import { describe, expect, it } from '@jest/globals';
import { mockOffers } from '@/api/mockOffers';
import {
  filterOptions,
  hasPanelFilter,
  offerImages,
  toGuestView,
} from '@/features/offers/helpers';

describe('offer helpers', () => {
  it('clears every member-only field for guests', () => {
    const guest = toGuestView(mockOffers[0]);
    expect(guest.price).toBeNull();
    expect(guest.priceAmount).toBeNull();
    expect(guest.currency).toBeNull();
    expect(guest.isPriceComingSoon).toBe(false);
    expect(guest.availablePlaces).toBeNull();
    expect(guest.applicationDeadline).toBeNull();
    expect(guest.title_sr).toBe(mockOffers[0].title_sr);
  });

  it('lists only the present images in order', () => {
    expect(offerImages(mockOffers[0])).toHaveLength(2);
    expect(offerImages(mockOffers[2])).toEqual([]);
  });

  it('derives sorted unique category and location chips per language', () => {
    const en = filterOptions(mockOffers, 'en');
    expect(en.categories).toEqual(['Camp', 'Skiing', 'Weekend']);
    const sr = filterOptions(mockOffers, 'sr');
    expect(sr.categories).toContain('Skijanje');
    expect(sr.locations).toContain('Kopaonik - Srbija');
  });

  it('detects active panel filters, counting member-only ones only for members', () => {
    expect(hasPanelFilter({}, true)).toBe(false);
    expect(hasPanelFilter({ locations: [] }, true)).toBe(false);
    expect(hasPanelFilter({ fromDate: '2027-01-01' }, false)).toBe(true);
    expect(hasPanelFilter({ search: 'alps', categories: ['Camp'] }, true)).toBe(
      false,
    );
    expect(hasPanelFilter({ availableOnly: true }, false)).toBe(false);
    expect(hasPanelFilter({ availableOnly: true }, true)).toBe(true);
    expect(hasPanelFilter({ minPrice: 0 }, true)).toBe(true);
  });
});
