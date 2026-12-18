import { StyleSheet, View, type ViewProps } from 'react-native';
import { radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

type Props = ViewProps & { padded?: boolean };

export function Card({ padded = true, style, ...rest }: Props) {
  const theme = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        padded && styles.padded,
        { backgroundColor: theme.surface, borderColor: theme.border },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden' },
  padded: { padding: 20, gap: 16 },
});
