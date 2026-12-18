import { describe, expect, it } from '@jest/globals';
import {
  formatDate,
  formatDateRange,
  fromIsoDate,
  isIsoDate,
  seasonLabel,
  toIsoDate,
  todayIso,
} from '@/domain/dates';

describe('date helpers', () => {
  it('round-trips local dates', () => {
    expect(toIsoDate(new Date(2027, 0, 5))).toBe('2027-01-05');
    expect(todayIso(new Date(2027, 0, 5))).toBe('2027-01-05');
    expect(toIsoDate(fromIsoDate('2027-12-31')!)).toBe('2027-12-31');
  });

  it('rejects invalid values', () => {
    expect(fromIsoDate('')).toBeNull();
    expect(fromIsoDate('2027-02-30')).toBeNull();
    expect(fromIsoDate('5/1/2027')).toBeNull();
    expect(isIsoDate('2027-02-29')).toBe(false);
    expect(isIsoDate('2028-02-29')).toBe(true);
    expect(isIsoDate('1.1.2027')).toBe(false);
    expect(isIsoDate(null)).toBe(false);
  });

  it('formats single dates by app language and leaves free text alone', () => {
    expect(formatDate('2027-01-15', 'sr')).toBe('15.01.2027.');
    expect(formatDate('2027-01-15', 'en')).toBe('15 Jan 2027');
    expect(formatDate('until sold out', 'en')).toBe('until sold out');
    expect(formatDate(null, 'sr')).toBe('');
  });

  it('formats ranges and the September-to-August season', () => {
    expect(formatDateRange('2027-01-02', '2027-01-09', 'en', 'to')).toBe(
      '2 Jan 2027 to 9 Jan 2027',
    );
    expect(formatDateRange('2027-01-02', '2027-01-09', 'sr', 'do')).toBe(
      '02.01.2027. do 09.01.2027.',
    );
    expect(formatDateRange('2027-12-31', null, 'en', 'to')).toBe('31 Dec 2027');
    expect(formatDateRange(null, null, 'sr', 'do')).toBe('');
    expect(seasonLabel(new Date(2026, 11, 18))).toBe('2026/27');
    expect(seasonLabel(new Date(2027, 7, 31))).toBe('2026/27');
    expect(seasonLabel(new Date(2099, 8, 1))).toBe('2099/00');
  });
});
