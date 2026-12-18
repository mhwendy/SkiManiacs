import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { ArrowDownRight, Snowflake } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { AlpineRidge } from '@/components/brand/Brand';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { brand, radius } from '@/theme/tokens';

const heroImage = require('../../../assets/images/hero-alpine.jpg');

type Props = {
  season: string;
  offerCount: number;
  locationCount: number;
  wide: boolean;
  onExplore: () => void;
};

export function HeroBanner({
  season,
  offerCount,
  locationCount,
  wide,
  onExplore,
}: Props) {
  const { t } = useTranslation();
  const stats = [
    t('hero.seasonStat', { season }),
    t('hero.offersStat', { count: offerCount }),
    t('hero.locationsStat', { count: locationCount }),
  ];

  return (
    <View style={[styles.hero, wide && styles.heroWide]}>
      <AlpineRidge height={110} />
      <View style={[styles.copy, wide && styles.copyWide]}>
        <View style={styles.copyTop}>
          <View style={styles.kicker}>
            <Snowflake size={14} color={brand.onNavySky} />
            <AppText variant="caption" tone="onNavySky">
              {t('hero.kicker', { season })}
            </AppText>
          </View>
          <AppText
            variant={wide ? 'hero' : 'h1'}
            tone="onNavy"
            accessibilityRole="header"
          >
            {t('hero.title')}
          </AppText>
          <AppText variant="body" tone="onNavyMuted">
            {t('hero.subtitle')}
          </AppText>
        </View>
        <View style={styles.actions}>
          <Button
            label={t('hero.exploreCta')}
            iconRight={ArrowDownRight}
            onPress={onExplore}
            style={styles.cta}
          />
          <AppText variant="caption" tone="onNavyMuted">
            {stats.join('  ·  ')}
          </AppText>
        </View>
      </View>
      <View style={[styles.media, wide && styles.mediaWide]}>
        <Image
          source={heroImage}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
          accessibilityIgnoresInvertColors
          accessible={false}
        />
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient
                id="heroFade"
                x1="0"
                y1="0"
                x2={wide ? '1' : '0'}
                y2={wide ? '0' : '1'}
              >
                <Stop offset="0" stopColor={brand.navy} stopOpacity={1} />
                <Stop offset="0.35" stopColor={brand.navy} stopOpacity={0.2} />
                <Stop offset="1" stopColor={brand.navy} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#heroFade)" />
          </Svg>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: brand.navy,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  heroWide: { flexDirection: 'row', minHeight: 320 },
  copy: { padding: 24, gap: 24, zIndex: 1 },
  copyWide: { flex: 7, padding: 40, justifyContent: 'space-between' },
  copyTop: { gap: 12, maxWidth: 560 },
  kicker: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: {
    gap: 14,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  cta: { alignSelf: 'flex-start' },
  media: { height: 210 },
  mediaWide: { flex: 5, height: 'auto' },
});
