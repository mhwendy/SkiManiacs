import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import {
  ChevronUp,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { DateField } from '@/components/DateField';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Segmented } from '@/components/ui/Segmented';
import { TextField } from '@/components/ui/TextField';
import { formatDate } from '@/domain/dates';
import type { SortMode } from '@/domain/offers';
import type { OfferFilter } from '@/domain/types';
import { useLanguageStore } from '@/state/languageStore';
import { brand } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { hasPanelFilter } from './helpers';

const ALL = '__all__';

type Props = {
  member: boolean;
  filter: OfferFilter;
  sort: SortMode;
  categories: readonly string[];
  locations: readonly string[];
  resultCount: number;
  onChange: (filter: OfferFilter) => void;
  onSortChange: (sort: SortMode) => void;
  onReset: () => void;
};

// Returns null for an empty field and undefined for an unparseable one.
export function parsePrice(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  const value = Number(trimmed.replace(',', '.'));
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

function toggle(list: readonly string[] | undefined, value: string): string[] {
  const current = list ?? [];
  return current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
}

export function FilterBar({
  member,
  filter,
  sort,
  categories,
  locations,
  resultCount,
  onChange,
  onSortChange,
  onReset,
}: Props) {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const language = useLanguageStore((state) => state.language);
  const [expanded, setExpanded] = useState(false);
  const [minText, setMinText] = useState(String(filter.minPrice ?? ''));
  const [maxText, setMaxText] = useState(String(filter.maxPrice ?? ''));
  const panelActive =
    hasPanelFilter(filter, member) || (member && sort !== 'date');
  const update = (patch: Partial<OfferFilter>) =>
    onChange({ ...filter, ...patch });

  const setPrice = (key: 'minPrice' | 'maxPrice', text: string) => {
    (key === 'minPrice' ? setMinText : setMaxText)(text);
    const value = parsePrice(text);
    if (value !== undefined) update({ [key]: value });
  };

  const reset = () => {
    setMinText('');
    setMaxText('');
    onReset();
  };

  const sortOptions: { mode: SortMode; label: string }[] = [
    { mode: 'date', label: t('filters.sortDate') },
    { mode: 'low-to-high', label: t('filters.sortPriceLowHigh') },
    { mode: 'high-to-low', label: t('filters.sortPriceHighLow') },
    { mode: 'places', label: t('filters.sortPlaces') },
  ];

  // Active panel filters stay visible as removable chips while the panel is closed.
  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (!expanded) {
    if (filter.fromDate) {
      activeChips.push({
        key: 'from',
        label: t('filters.from', {
          date: formatDate(filter.fromDate, language),
        }),
        clear: () => update({ fromDate: null }),
      });
    }
    if (filter.toDate) {
      activeChips.push({
        key: 'to',
        label: t('filters.to', {
          date: formatDate(filter.toDate, language),
        }),
        clear: () => update({ toDate: null }),
      });
    }
    for (const location of filter.locations ?? []) {
      activeChips.push({
        key: `l:${location}`,
        label: location,
        clear: () => update({ locations: toggle(filter.locations, location) }),
      });
    }
    if (member && filter.availableOnly) {
      activeChips.push({
        key: 'available',
        label: t('filters.availableOnly'),
        clear: () => update({ availableOnly: false }),
      });
    }
    if (member && filter.favoritesOnly) {
      activeChips.push({
        key: 'favorites',
        label: t('filters.favoritesOnly'),
        clear: () => update({ favoritesOnly: false }),
      });
    }
  }

  return (
    <View style={styles.container}>
      <TextField
        icon={Search}
        value={filter.search ?? ''}
        onChangeText={(search) => update({ search })}
        placeholder={t('filters.searchPlaceholder')}
        accessibilityLabel={t('filters.search')}
        autoCorrect={false}
        returnKeyType="search"
        trailing={
          filter.search ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('filters.clearSearch')}
              onPress={() => update({ search: '' })}
              style={styles.iconButton}
            >
              <X size={16} color={theme.textSecondary} />
            </Pressable>
          ) : null
        }
      />

      {categories.length > 0 && (
        <Segmented
          layout="scroll"
          accessibilityLabel={t('detail.category')}
          value={filter.categories?.[0] ?? ALL}
          onChange={(value) =>
            update({ categories: value === ALL ? [] : [value] })
          }
          options={[
            { value: ALL, label: t('filters.allCategories') },
            ...categories.map((category) => ({
              value: category,
              label: category,
            })),
          ]}
        />
      )}

      <View style={styles.toolbar}>
        <AppText variant="caption" tone="muted">
          {t('filters.resultCount', { count: resultCount })}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((value) => !value)}
          style={[
            styles.toggle,
            expanded || panelActive
              ? { backgroundColor: brand.navy, borderColor: brand.navy }
              : { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <SlidersHorizontal
            size={14}
            color={expanded || panelActive ? brand.white : theme.textPrimary}
          />
          <AppText
            variant="smallStrong"
            style={{
              color: expanded || panelActive ? brand.white : theme.textPrimary,
            }}
          >
            {t('filters.title')}
          </AppText>
        </Pressable>
      </View>

      {activeChips.length > 0 && (
        <View style={styles.chips}>
          {activeChips.map((chip) => (
            <Chip
              key={chip.key}
              label={chip.label}
              removable
              removeLabel={t('filters.clear')}
              onPress={chip.clear}
            />
          ))}
        </View>
      )}

      {expanded && (
        <Card>
          {member && (
            <Section title={t('filters.sortBy')}>
              <View style={styles.chips}>
                {sortOptions.map((option) => (
                  <Chip
                    key={option.mode}
                    label={option.label}
                    selected={sort === option.mode}
                    onPress={() => onSortChange(option.mode)}
                  />
                ))}
              </View>
            </Section>
          )}

          <Section title={t('filters.dateRange')}>
            <View style={styles.row}>
              <DateField
                label={t('filters.fromDate')}
                value={filter.fromDate ?? ''}
                onChange={(value) => update({ fromDate: value || null })}
              />
              <DateField
                label={t('filters.toDate')}
                value={filter.toDate ?? ''}
                onChange={(value) => update({ toDate: value || null })}
              />
            </View>
          </Section>

          {locations.length > 0 && (
            <Section title={t('detail.location')}>
              <View style={styles.chips}>
                {locations.map((location) => (
                  <Chip
                    key={location}
                    label={location}
                    selected={filter.locations?.includes(location) ?? false}
                    onPress={() =>
                      update({ locations: toggle(filter.locations, location) })
                    }
                  />
                ))}
              </View>
            </Section>
          )}

          {member && (
            <>
              <Section title={t('filters.priceRange')}>
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <TextField
                      label={t('filters.minPrice')}
                      keyboardType="decimal-pad"
                      value={minText}
                      onChangeText={(text) => setPrice('minPrice', text)}
                      error={
                        parsePrice(minText) === undefined
                          ? t('filters.invalidPrice')
                          : null
                      }
                    />
                  </View>
                  <View style={styles.flex}>
                    <TextField
                      label={t('filters.maxPrice')}
                      keyboardType="decimal-pad"
                      value={maxText}
                      onChangeText={(text) => setPrice('maxPrice', text)}
                      error={
                        parsePrice(maxText) === undefined
                          ? t('filters.invalidPrice')
                          : null
                      }
                    />
                  </View>
                </View>
              </Section>

              <Section title={t('filters.options')}>
                <SwitchRow
                  label={t('filters.availableOnly')}
                  value={!!filter.availableOnly}
                  onChange={(availableOnly) => update({ availableOnly })}
                />
                <SwitchRow
                  label={t('filters.favoritesOnly')}
                  value={!!filter.favoritesOnly}
                  onChange={(favoritesOnly) => update({ favoritesOnly })}
                />
              </Section>
            </>
          )}

          <View style={[styles.panelFooter, { borderTopColor: theme.border }]}>
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              label={t('filters.clearAll')}
              onPress={reset}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('filters.closePanel')}
              onPress={() => setExpanded(false)}
              hitSlop={8}
              style={styles.closeLink}
            >
              <AppText variant="smallStrong" tone="sky">
                {t('filters.close')}
              </AppText>
              <ChevronUp size={16} color={theme.sky} />
            </Pressable>
          </View>
        </Card>
      )}
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <AppText variant="smallStrong">{title}</AppText>
      {children}
    </View>
  );
}

function SwitchRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <AppText variant="body">{label}</AppText>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: brand.red }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  flex: { flex: 1, minWidth: 140 },
  section: { gap: 10 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  panelFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  closeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 8,
  },
});
