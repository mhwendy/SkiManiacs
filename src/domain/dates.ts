import type { Language } from './types';

// Calendar dates are handled as local "YYYY-MM-DD" strings throughout the app.

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function fromIsoDate(value: string): Date | null {
  if (!isIsoDate(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// Dates follow the app language, not the device: "15.01.2027." (sr) or "15 Jan 2027" (en).
// Anything that is not an ISO date (e.g. free text) is shown unchanged.
export function formatDate(value: string | null, language: Language): string {
  if (!value) return '';
  if (!isIsoDate(value)) return value;
  const [year, month, day] = value.split('-');
  return language === 'sr'
    ? `${day}.${month}.${year}.`
    : `${Number(day)} ${EN_MONTHS[Number(month) - 1]} ${year}`;
}

// Joined with a word ("to" / "do"), never a dash, so the range reads clearly.
export function formatDateRange(
  startDate: string | null,
  endDate: string | null,
  language: Language,
  toWord: string,
): string {
  if (startDate && endDate) {
    return `${formatDate(startDate, language)} ${toWord} ${formatDate(endDate, language)}`;
  }
  return formatDate(startDate, language);
}

// The ski season runs from September to August, e.g. "2026/27".
export function seasonLabel(now: Date = new Date()): string {
  const startYear =
    now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return `${startYear}/${String((startYear + 1) % 100).padStart(2, '0')}`;
}
