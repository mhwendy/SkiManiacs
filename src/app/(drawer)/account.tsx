import { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LogIn, Save, Snowflake, Trash2, UserCheck } from 'lucide-react-native';
import { AlpineRidge, ClubLogo } from '@/components/brand/Brand';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { ApiError } from '@/api/client';
import { apiClient } from '@/api';
import { seasonLabel } from '@/domain/dates';
import { validateEmail, validatePassword } from '@/domain/users';
import { deleteAccount, displayName } from '@/features/auth/account';
import { authErrorKey } from '@/features/auth/errors';
import { applyProfileResult, withAuth } from '@/features/auth/session';
import { useAuthStore } from '@/state/authStore';
import { brand, radius } from '@/theme/tokens';
import { useLayout } from '@/theme/useAppTheme';

export default function AccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { wide } = useLayout();
  const user = useAuthStore((state) => state.user);
  const [username, setUsername] = useState(user?.username ?? '');
  const [name, setName] = useState(user?.name ?? '');
  const [surname, setSurname] = useState(user?.surname ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user === null) {
    return (
      <Screen contentContainerStyle={styles.centered} maxWidth={480}>
        <EmptyState
          icon={LogIn}
          title={t('auth.required')}
          actionLabel={t('navigation.login')}
          onAction={() => router.push('/login')}
        />
      </Screen>
    );
  }

  const save = async () => {
    const next: Record<string, string> = {};
    if (username.trim() === '') next.username = t('auth.requiredField');
    if (name.trim() === '') next.name = t('auth.requiredField');
    if (surname.trim() === '') next.surname = t('auth.requiredField');
    if (!validateEmail(email.trim())) next.email = t('auth.invalidEmail');
    if (newPassword !== '') {
      if (!validatePassword(newPassword)) {
        next.newPassword = t('auth.passwordPolicy');
      }
      if (currentPassword === '') {
        next.currentPassword = t('auth.currentPasswordRequired');
      }
    }
    setErrors(next);
    setMessage(null);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const updated = await withAuth((token) =>
        apiClient.updateMe(token, {
          username: username.trim(),
          name: name.trim(),
          surname: surname.trim(),
          email: email.trim(),
          ...(newPassword !== '' && { currentPassword, newPassword }),
        }),
      );
      await applyProfileResult(updated);
      setCurrentPassword('');
      setNewPassword('');
      setMessage(t('account.saved'));
    } catch (e) {
      const key = authErrorKey(e, 'account.saveFailed');
      const field =
        key === 'auth.usernameExists'
          ? 'username'
          : key === 'auth.emailExists'
            ? 'email'
            : key === 'auth.currentPasswordIncorrect'
              ? 'currentPassword'
              : key === 'auth.passwordPolicy'
                ? 'newPassword'
                : 'form';
      setErrors({ [field]: t(key) });
    } finally {
      setBusy(false);
    }
  };

  const performDelete = async () => {
    try {
      await deleteAccount();
      router.replace('/');
    } catch (e) {
      const reason = e instanceof ApiError ? e.message : String(e);
      setErrors({ form: t('account.deleteFailed', { reason }) });
    }
  };

  const confirmDelete = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(t('account.confirmMessage'))) {
        void performDelete();
      }
      return;
    }
    Alert.alert(t('account.confirmTitle'), t('account.confirmMessage'), [
      { text: t('account.cancel'), style: 'cancel' },
      {
        text: t('account.deleteButton'),
        style: 'destructive',
        onPress: () => void performDelete(),
      },
    ]);
  };

  const pair = (a: React.ReactNode, b: React.ReactNode) => (
    <View style={[styles.pair, wide && styles.pairWide]}>
      <View style={wide && styles.pairItem}>{a}</View>
      <View style={wide && styles.pairItem}>{b}</View>
    </View>
  );

  return (
    <Screen title={t('account.title')} maxWidth={896}>
      <View style={styles.memberCard}>
        <AlpineRidge height={110} />
        <View style={[styles.memberRow, wide && styles.memberRowWide]}>
          <View style={styles.memberIdentity}>
            <ClubLogo size={60} />
            <View style={styles.flex}>
              <View style={styles.inline}>
                <Snowflake size={14} color={brand.onNavySky} />
                <AppText variant="caption" tone="onNavySky">
                  {t('account.memberCardTitle')}
                </AppText>
              </View>
              <AppText variant="h1" tone="onNavy">
                {displayName(user)}
              </AppText>
              <AppText variant="caption" tone="onNavyMuted">
                @{user.username} · {user.email}
              </AppText>
            </View>
          </View>
          <View style={[styles.memberStatus, wide && styles.memberStatusWide]}>
            <View style={styles.inline}>
              <UserCheck size={14} color={brand.onNavySuccess} />
              <AppText
                variant="smallStrong"
                style={{ color: brand.onNavySuccess }}
              >
                {t('account.activeMember')}
              </AppText>
            </View>
            <AppText variant="caption" tone="onNavyMuted">
              {t('hero.seasonStat', { season: seasonLabel() })}
            </AppText>
          </View>
        </View>
      </View>

      <Card>
        <AppText variant="h2" accessibilityRole="header">
          {t('account.details')}
        </AppText>
        {pair(
          <TextField
            label={t('account.username')}
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
            error={errors.username}
          />,
          <TextField
            label={t('account.email')}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />,
        )}
        {pair(
          <TextField
            label={t('account.name')}
            value={name}
            onChangeText={setName}
            error={errors.name}
          />,
          <TextField
            label={t('account.surname')}
            value={surname}
            onChangeText={setSurname}
            error={errors.surname}
          />,
        )}
        {pair(
          <TextField
            label={t('auth.currentPassword')}
            secure
            autoCapitalize="none"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            error={errors.currentPassword}
          />,
          <TextField
            label={t('auth.newPassword')}
            secure
            autoCapitalize="none"
            value={newPassword}
            onChangeText={setNewPassword}
            error={errors.newPassword}
          />,
        )}
        {errors.form && (
          <AppText variant="small" tone="danger" accessibilityRole="alert">
            {errors.form}
          </AppText>
        )}
        {message && (
          <AppText variant="small" tone="success" accessibilityRole="alert">
            {message}
          </AppText>
        )}
        <Button
          icon={Save}
          label={t('account.save')}
          loading={busy}
          onPress={() => void save()}
          style={styles.end}
        />
      </Card>

      <Card>
        <AppText variant="h2" accessibilityRole="header">
          {t('account.deleteTitle')}
        </AppText>
        <AppText variant="small" tone="secondary">
          {t('account.deleteDescription')}
        </AppText>
        <Button
          variant="secondary"
          icon={Trash2}
          label={t('account.deleteButton')}
          onPress={confirmDelete}
          style={styles.end}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { justifyContent: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  memberCard: {
    backgroundColor: brand.navy,
    borderRadius: radius.lg,
    padding: 24,
    overflow: 'hidden',
  },
  memberRow: { gap: 20 },
  memberRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  memberIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flexShrink: 1,
  },
  memberStatus: {
    gap: 4,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  memberStatusWide: {
    alignItems: 'flex-end',
    paddingTop: 0,
    borderTopWidth: 0,
  },
  pair: { gap: 16 },
  pairWide: { flexDirection: 'row' },
  pairItem: { flex: 1 },
  end: { alignSelf: 'flex-end' },
});
