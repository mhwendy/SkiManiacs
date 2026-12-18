import type { ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { brand, fonts, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './AppText';

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: ComponentType<{ size?: number; color?: string }>;
};

type Props<T extends string> = {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
  // Equal-width segments (drawer) or a horizontally scrolling strip (category tabs).
  layout?: 'fill' | 'scroll';
};

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  layout = 'fill',
}: Props<T>) {
  const theme = useAppTheme();

  const items = options.map((option) => {
    const active = option.value === value;
    const color = active ? theme.textPrimary : theme.textSecondary;
    const Icon = option.icon;
    return (
      <Pressable
        key={option.value}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        onPress={() => onChange(option.value)}
        style={[
          styles.segment,
          layout === 'fill' && styles.fill,
          active && [styles.active, { backgroundColor: theme.segmentActive }],
        ]}
      >
        {Icon && <Icon size={14} color={color} />}
        <AppText numberOfLines={1} style={[styles.label, { color }]}>
          {option.label}
        </AppText>
      </Pressable>
    );
  });

  const track = (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: theme.segmentTrack }]}
    >
      {items}
    </View>
  );

  if (layout === 'scroll') {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {track}
      </ScrollView>
    );
  }
  return track;
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: radius.md,
  },
  scrollContent: { flexGrow: 0 },
  segment: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  fill: { flex: 1, paddingHorizontal: 6 },
  active: {
    shadowColor: brand.navy,
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
});
