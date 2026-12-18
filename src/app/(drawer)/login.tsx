import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ClubLogo } from '@/components/brand/Brand';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { authErrorKey } from '@/features/auth/errors';
import { login } from '@/features/auth/session';

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const missing = username.trim() === '' || password === '';

  const submit = async () => {
    setTouched(true);
    if (missing || busy) return;
    setBusy(true);
    setError(null);
    try {
      await login(username, password);
      router.replace('/');
    } catch (e) {
      setError(t(authErrorKey(e, 'auth.invalidCredentials')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <Screen maxWidth={440} contentContainerStyle={styles.centered}>
        <Card style={styles.card}>
          <View style={styles.brand}>
            <ClubLogo size={64} />
            <View style={styles.flex}>
              <AppText variant="h2" accessibilityRole="header">
                {t('auth.title')}
              </AppText>
              <AppText variant="small" tone="muted">
                {t('auth.subtitle')}
              </AppText>
            </View>
          </View>
          <TextField
            label={t('auth.username')}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            value={username}
            onChangeText={setUsername}
            error={
              touched && username.trim() === '' ? t('auth.requiredField') : null
            }
          />
          <TextField
            label={t('auth.password')}
            secure
            autoCapitalize="none"
            autoComplete="current-password"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={() => void submit()}
            error={touched && password === '' ? t('auth.requiredField') : null}
          />
          {error && (
            <AppText variant="small" tone="danger" accessibilityRole="alert">
              {error}
            </AppText>
          )}
          <Button
            label={t('auth.loginButton')}
            loading={busy}
            onPress={() => void submit()}
          />
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { justifyContent: 'center' },
  card: { padding: 28, gap: 18 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 14 },
});
