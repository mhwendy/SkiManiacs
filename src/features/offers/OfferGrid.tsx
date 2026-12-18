import { forwardRef, type ReactElement } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { screenStyles } from '@/components/ui/Screen';
import type { Language, Offer } from '@/domain/types';
import { contentMaxWidth } from '@/theme/tokens';
import { useAppTheme, useLayout } from '@/theme/useAppTheme';
import { OfferCard } from './OfferCard';

type Props = {
  offers: readonly Offer[];
  language: Language;
  today: string;
  member: boolean;
  favoriteIds: ReadonlySet<string>;
  onToggleFavorite: (offerId: string) => void;
  header?: ReactElement;
  empty?: ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
};

const GAP = 20;

// One to three columns of offer cards, centered at the content width.
export const OfferGrid = forwardRef<FlatList<Offer>, Props>(function OfferGrid(
  {
    offers,
    language,
    today,
    member,
    favoriteIds,
    onToggleFavorite,
    header,
    empty,
    refreshing,
    onRefresh,
  },
  ref,
) {
  const theme = useAppTheme();
  const { columns } = useLayout();

  return (
    <FlatList
      ref={ref}
      key={`columns-${columns}`}
      data={offers}
      numColumns={columns}
      keyExtractor={(offer) => offer.id}
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[screenStyles.padding, styles.content]}
      columnWrapperStyle={columns > 1 ? styles.row : undefined}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={styles.header}
      ListEmptyComponent={empty}
      refreshing={refreshing}
      onRefresh={onRefresh}
      renderItem={({ item }) => (
        <View style={[styles.cell, { maxWidth: `${100 / columns}%` }]}>
          <OfferCard
            offer={item}
            language={language}
            today={today}
            member={member}
            favorite={favoriteIds.has(item.id)}
            onToggleFavorite={onToggleFavorite}
          />
        </View>
      )}
    />
  );
});

function Separator() {
  return <View style={{ height: GAP }} />;
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: contentMaxWidth + 32,
    alignSelf: 'center',
    flexGrow: 1,
  },
  header: { marginBottom: GAP },
  row: { gap: GAP },
  cell: { flex: 1 },
});
