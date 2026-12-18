import type { ComponentType } from 'react';
import { StyleSheet } from 'react-native';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

type Props = {
  icon: ComponentType<{ size?: number; color?: string }>;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
}: Props) {
  const theme = useAppTheme();
  return (
    <Card style={styles.card}>
      <Icon size={32} color={theme.sky} />
      <AppText variant="h3" style={styles.center}>
        {title}
      </AppText>
      {message && (
        <AppText variant="small" tone="secondary" style={styles.center}>
          {message}
        </AppText>
      )}
      {actionLabel && onAction && (
        <Button label={actionLabel} size="sm" onPress={onAction} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  center: { textAlign: 'center', maxWidth: 420 },
});
