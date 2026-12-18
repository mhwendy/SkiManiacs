import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

const logoSource = require('../../../assets/skimanijaci-logo.png');

// The club's own badge artwork; never redrawn.
export function ClubLogo({ size = 56 }: { size?: number }) {
  const { t } = useTranslation();
  return (
    <Image
      source={logoSource}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessibilityLabel={t('drawer.logoAlt')}
    />
  );
}

const RIDGE =
  'M0 125 L110 84 L210 118 L345 48 L470 105 L610 34 L735 96 L875 56 L995 104 L1110 62 L1200 94';

// Faint mountain-ridge silhouette used behind navy brand surfaces.
export function AlpineRidge({
  height = 96,
  style,
}: {
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.ridge, { height }, style]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
      >
        <Path
          d={`${RIDGE} L1200 180 L0 180 Z`}
          fill="#BAE6FD"
          fillOpacity={0.06}
        />
        <Path
          d={RIDGE}
          stroke="#BAE6FD"
          strokeOpacity={0.16}
          strokeWidth={1.5}
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  ridge: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
