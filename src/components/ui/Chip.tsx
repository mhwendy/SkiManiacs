import { Pressable, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';
import { brand, fonts, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './AppText';

type Props = {
  label: string;
  selected?: boolean;
  // Removable chips show an ✕ and announce that pressing clears them.
  removable?: boolean;
  removeLabel?: string;
  onPress: () => void;
};

export function Chip({
  label,
  selected = false,
  removable = false,
  removeLabel,
  onPress,
}: Props) {
  const theme = useAppTheme();
  const foreground = selected ? brand.white : theme.textPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={removable ? `${label}, ${removeLabel}` : label}
      onPress={onPress}
      style={[
        styles.chip,
        selected
          ? { backgroundColor: brand.navy, borderColor: brand.navy }
          : { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <AppText style={[styles.label, { color: foreground }]}>{label}</AppText>
      {removable && <X size={14} color={foreground} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
});
