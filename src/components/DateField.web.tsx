import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { fonts, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './ui/AppText';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

// Web uses the browser's native date input.
export function DateField({ label, value, onChange }: Props) {
  const theme = useAppTheme();
  return (
    <View style={styles.field}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      {createElement('input', {
        type: 'date',
        'aria-label': label,
        value,
        onChange: (event: { target: { value: string } }) =>
          onChange(event.target.value),
        style: {
          minHeight: 46,
          border: `1px solid ${theme.border}`,
          borderRadius: radius.md,
          padding: '0 14px',
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: theme.input,
          color: theme.textPrimary,
          colorScheme: theme.scheme,
          fontFamily: fonts.regular,
          fontSize: 15,
        },
      })}
    </View>
  );
}

const styles = StyleSheet.create({ field: { flex: 1, minWidth: 150, gap: 6 } });
