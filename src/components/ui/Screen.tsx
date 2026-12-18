import type { ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
} from 'react-native';
import { contentMaxWidth } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './AppText';

type Props = ScrollViewProps & {
  title?: string;
  subtitle?: string;
  kicker?: string;
  maxWidth?: number;
  children: ReactNode;
};

// Scrollable page with a centered, width-capped column and an optional heading.
export function Screen({
  title,
  subtitle,
  kicker,
  maxWidth = contentMaxWidth,
  children,
  contentContainerStyle,
  ...rest
}: Props) {
  const theme = useAppTheme();
  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.scroll, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      {...rest}
    >
      <View style={[styles.column, { maxWidth }]}>
        {(title || kicker) && (
          <View style={styles.heading}>
            {kicker && (
              <AppText variant="caption" tone="sky">
                {kicker}
              </AppText>
            )}
            {title && (
              <AppText variant="h1" accessibilityRole="header">
                {title}
              </AppText>
            )}
            {subtitle && (
              <AppText variant="body" tone="secondary">
                {subtitle}
              </AppText>
            )}
          </View>
        )}
        {children}
      </View>
    </ScrollView>
  );
}

export const screenStyles = StyleSheet.create({
  column: { width: '100%', alignSelf: 'center', gap: 24 },
  padding: { paddingHorizontal: 16, paddingVertical: 24 },
});

const styles = StyleSheet.create({
  scroll: { ...screenStyles.padding, flexGrow: 1 },
  column: screenStyles.column,
  heading: { gap: 6 },
});
