import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { CalendarDays, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { formatDate, fromIsoDate, toIsoDate } from '@/domain/dates';
import { useLanguageStore } from '@/state/languageStore';
import { fonts, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './ui/AppText';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function DateField({ label, value, onChange }: Props) {
  const { t } = useTranslation();
  const language = useLanguageStore((state) => state.language);
  const theme = useAppTheme();
  const [open, setOpen] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    // Android closes its dialog itself; iOS keeps the inline picker open.
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'set' && date) onChange(toIsoDate(date));
  };

  return (
    <View style={styles.field}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <View
        style={[
          styles.box,
          { backgroundColor: theme.input, borderColor: theme.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => setOpen((current) => !current)}
          style={styles.trigger}
        >
          <CalendarDays size={16} color={theme.textMuted} />
          <AppText style={styles.value} tone={value ? 'primary' : 'muted'}>
            {value ? formatDate(value, language) : t('filters.selectDate')}
          </AppText>
        </Pressable>
        {value !== '' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label} ${t('filters.clear')}`}
            onPress={() => onChange('')}
            style={styles.clear}
          >
            <X size={16} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>
      {open && (
        <DateTimePicker
          value={fromIsoDate(value) ?? new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={handleChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, minWidth: 150, gap: 6 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  trigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
  },
  value: { fontFamily: fonts.regular, fontSize: 15 },
  clear: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
