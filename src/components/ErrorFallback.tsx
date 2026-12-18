import { StyleSheet, View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';

export function reportError(error: unknown) {
  // Logging only; no crash-reporting service is configured.
  console.error('[app-error]', error);
}

type Props = { error: Error; retry: () => void };

export function ErrorFallback({ error, retry }: Props) {
  const { t } = useTranslation();
  const theme = useAppTheme();
  reportError(error);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.background }]}
      accessibilityRole="alert"
    >
      <TriangleAlert size={32} color={theme.accent} />
      <AppText variant="h2" accessibilityRole="header" style={styles.center}>
        {t('app.errorTitle')}
      </AppText>
      <AppText variant="body" tone="secondary" style={styles.center}>
        {t('app.errorBody')}
      </AppText>
      <Button variant="navy" label={t('app.retry')} onPress={retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  center: { textAlign: 'center' },
});
