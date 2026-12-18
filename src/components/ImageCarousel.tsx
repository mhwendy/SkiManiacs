import { useRef, useState, type ReactNode } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { ChevronLeft, ChevronRight, Mountain } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { brand } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

type Props = {
  images: readonly string[];
  aspectRatio?: number;
  alt?: string;
  overlay?: ReactNode;
  style?: StyleProp<ViewStyle>;
  // Tapping a photo; the caller must also offer the same action to assistive tech.
  onPress?: () => void;
};

// Arrows help mouse users; touch users swipe.
const showArrows = Platform.OS === 'web';

export function ImageCarousel({
  images,
  aspectRatio = 4 / 3,
  alt,
  overlay,
  style,
  onPress,
}: Props) {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const list = useRef<FlatList<string>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const height = width > 0 ? width / aspectRatio : undefined;
  const label = alt ?? t('offers.imageAlt');

  const goTo = (next: number) => {
    const target = (next + images.length) % images.length;
    list.current?.scrollToOffset({ offset: target * width, animated: true });
    setIndex(target);
  };

  return (
    <View
      style={[
        styles.frame,
        { aspectRatio, backgroundColor: theme.surfaceMuted },
        style,
      ]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {images.length === 0 ? (
        <PhotoPress onPress={onPress} style={StyleSheet.absoluteFill}>
          <View
            testID="image-placeholder"
            accessible
            accessibilityRole="image"
            accessibilityLabel={label}
            style={[styles.placeholder, { backgroundColor: brand.navy }]}
          >
            <Mountain size={40} color={brand.onNavyMuted} />
          </View>
        </PhotoPress>
      ) : (
        width > 0 && (
          <FlatList
            ref={list}
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(url, i) => `${i}:${url}`}
            getItemLayout={(_, i) => ({
              length: width,
              offset: width * i,
              index: i,
            })}
            onMomentumScrollEnd={(event) =>
              setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
            }
            renderItem={({ item, index: i }) => (
              <PhotoPress onPress={onPress}>
                <Image
                  source={{ uri: item }}
                  accessibilityLabel={
                    images.length > 1
                      ? `${label} ${i + 1}/${images.length}`
                      : label
                  }
                  contentFit="cover"
                  transition={150}
                  style={{ width, height }}
                />
              </PhotoPress>
            )}
          />
        )
      )}

      <Scrim />

      {images.length > 1 && (
        <>
          {showArrows && (
            <>
              <ArrowButton
                side="left"
                label={t('carousel.previous')}
                onPress={() => goTo(index - 1)}
              />
              <ArrowButton
                side="right"
                label={t('carousel.next')}
                onPress={() => goTo(index + 1)}
              />
            </>
          )}
          <View
            style={styles.dots}
            testID="image-dots"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {images.map((url, i) => (
              <View
                key={`${i}:${url}`}
                style={[styles.dot, i === index && styles.dotActive]}
              />
            ))}
          </View>
        </>
      )}

      {overlay && <View style={styles.overlay}>{overlay}</View>}
    </View>
  );
}

// Never a button: on web the carousel's arrow buttons sit beside it, and a
// <button> must not contain another <button>.
function PhotoPress({
  onPress,
  style,
  children,
}: {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  if (!onPress) return <View style={style}>{children}</View>;
  return (
    <Pressable
      accessible={false}
      importantForAccessibility="no"
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  );
}

function Scrim() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000" stopOpacity={0.22} />
            <Stop offset="0.45" stopColor="#000" stopOpacity={0.05} />
            <Stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#scrim)" />
      </Svg>
    </View>
  );
}

function ArrowButton({
  side,
  label,
  onPress,
}: {
  side: 'left' | 'right';
  label: string;
  onPress: () => void;
}) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={(event) => {
        event.stopPropagation();
        onPress();
      }}
      style={[styles.arrow, side === 'left' ? { left: 8 } : { right: 8 }]}
    >
      <Icon size={18} color={brand.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden', position: 'relative' },
  placeholder: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  overlay: { position: 'absolute', top: 10, right: 10 },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.scrim,
  },
  dots: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  dotActive: { width: 20, backgroundColor: brand.white },
});
