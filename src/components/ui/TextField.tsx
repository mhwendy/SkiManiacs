import { useState, type ComponentType, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { fonts, radius } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { AppText } from './AppText';

type Props = TextInputProps & {
  label?: string;
  error?: string | null;
  icon?: ComponentType<{ size?: number; color?: string }>;
  // Masks the value and adds a show/hide toggle.
  secure?: boolean;
  trailing?: ReactNode;
};

export function TextField({
  label,
  error,
  icon: Icon,
  secure = false,
  trailing,
  style,
  ...rest
}: Props) {
  const { t } = useTranslation();
  const theme = useAppTheme();
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      {label && (
        <AppText variant="caption" tone="secondary">
          {label}
        </AppText>
      )}
      <View
        style={[
          styles.box,
          {
            backgroundColor: theme.input,
            borderColor: error ? theme.danger : theme.border,
          },
        ]}
      >
        {Icon && <Icon size={16} color={theme.textMuted} />}
        <TextInput
          accessibilityLabel={rest.accessibilityLabel ?? label}
          placeholderTextColor={theme.textMuted}
          secureTextEntry={secure && !visible}
          style={[styles.input, { color: theme.textPrimary }, style]}
          {...rest}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              visible ? 'auth.hidePassword' : 'auth.showPassword',
            )}
            accessibilityState={{ selected: visible }}
            onPress={() => setVisible((value) => !value)}
            style={styles.trailingButton}
          >
            {visible ? (
              <EyeOff size={18} color={theme.textSecondary} />
            ) : (
              <Eye size={18} color={theme.textSecondary} />
            )}
          </Pressable>
        )}
        {trailing}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingLeft: 14,
    paddingRight: 4,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  trailingButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
